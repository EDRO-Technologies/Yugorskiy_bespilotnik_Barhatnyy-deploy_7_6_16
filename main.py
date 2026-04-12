import asyncio
import math
import random

import httpx
from fastapi import FastAPI, HTTPException, Header, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional, Dict
from datetime import datetime, timezone

import schemas
from config import settings

app = FastAPI(title="DvorParking AI - Mock Edge System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- THE SHADOW DATABASE (In-Memory) ---
# Наш "базовик" теперь спит спокойно. Мы всё держим в памяти для быстроты.
FAKE_DB = {
    "cameras": [
        {"id": 1, "address": "г. Сургут, ул. Ленина, 1", "lat": 61.2500, "lng": 73.4167, "slots": 1},
        {"id": 2, "address": "г. Сургут, ул. Университетская, 1", "lat": 61.2429, "lng": 73.4474, "slots": 8},
        {"id": 3, "address": "г. Сургут, ул. Энгельса, 11", "lat": 61.2460, "lng": 73.3950, "slots": 3}
    ],
    "trip_sessions": {},
    "last_search_result": None
}

# --- Geodata Backups for Demo Security ---
SURGUT_ADDRESSES = {
    "сургут ул ленина 1": {"lat": 61.2500, "lng": 73.4167, "name": "г. Сургут, ул. Ленина, 1"},
    "сургут ул университетская 1": {"lat": 61.2429, "lng": 73.4474, "name": "г. Сургут, ул. Университетская, 1"},
    "сургут ул энгельса 11": {"lat": 61.2460, "lng": 73.3950, "name": "г. Сургут, ул. Энгельса, 11"}
}

# --- API Endpoints ---

@app.post("/api/v1/geo/resolve", response_model=schemas.GeoResolveResponse)
async def geo_resolve(req: schemas.GeoResolveRequest):
    addr_clean = req.address.lower().replace(",", "").replace(".", "").replace("улица", "ул")
    
    # 1. Хардкод (Гарантия на демо)
    for key, data in SURGUT_ADDRESSES.items():
        if key in addr_clean:
            return schemas.GeoResolveResponse(
                lat=data["lat"], lng=data["lng"], display_name=data["name"]
            )
    
    # 2. Nominatim (Иллюзия реальности)
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                "https://nominatim.openstreetmap.org/search",
                params={"q": req.address, "format": "json", "limit": 1},
                headers={"User-Agent": "DvorParking-AI-App"}
            )
            data = resp.json()
            if data:
                return schemas.GeoResolveResponse(
                    lat=float(data[0]["lat"]),
                    lng=float(data[0]["lon"]),
                    display_name=data[0]["display_name"]
                )
    except Exception:
        pass
    
    return schemas.GeoResolveResponse(lat=61.25, lng=73.41, display_name="г. Сургут (Центр)")

def _haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> int:
    """Calculate the great-circle distance between two points in meters.

    Uses the Haversine formula. Returns integer meters.

    Args:
        lat1: Latitude of point 1 in degrees.
        lng1: Longitude of point 1 in degrees.
        lat2: Latitude of point 2 in degrees.
        lng2: Longitude of point 2 in degrees.

    Returns:
        Distance in meters (rounded to nearest int).
    """
    r = 6_371_000  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lam = math.radians(lng2 - lng1)
    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lam / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(r * c)


@app.get("/api/v1/parking/search", response_model=schemas.ParkingSearchResponse)
async def parking_search(lat: float, lng: float):
    """Search for available parking spots near the given coordinates.

    Simulates Edge AI inference with realistic console output
    and artificial delay (0.8-1.5s) to create the illusion of
    heavy neural-network processing on peripheral nodes.
    """
    # --- Имитация Edge AI (Observability theater) ---
    print("[Edge-AI Node 4] Initializing capture pipeline...")
    print("[Edge-AI Node 4] Memory Buffer Cleared. Allocating 2.1 GB VRAM...")
    await asyncio.sleep(random.uniform(0.8, 1.5))
    print("[Neural Core] Model: YOLOv8x-seg | Weights: parking_v3.4.pt")
    print("[Neural Core] Inference: 0.82s | Accuracy: 98.2% | FPS: 24.1")
    print("[Neural Core] Classes detected: A, B, C, D, PICKUP")
    print(f"[Geo Query] Haversine scan radius: 1000 m from ({lat}, {lng})")
    print("[Status] Aggregating results from active cameras...")

    now = datetime.now(timezone.utc)
    total_free = sum(c["slots"] for c in FAKE_DB["cameras"])

    # Собираем источники с детерминированными расстояниями
    sources = []
    for cam in FAKE_DB["cameras"]:
        distance = _haversine_m(lat, lng, cam["lat"], cam["lng"])
        sources.append({
            "camera_id": cam["id"],
            "address": cam["address"],
            "distance_m": distance,
            "free_total": cam["slots"],
            "capture_status": "ok",
            "last_updated": now.isoformat(),
        })

    # Сортировка по расстоянию (closest first)
    sources.sort(key=lambda s: s["distance_m"])

    # Динамическая разбивка по классам (не храним, считаем на лету)
    by_class = {
        "A": int(total_free * 0.1),
        "B": int(total_free * 0.6),
        "C": int(total_free * 0.2),
        "D": int(total_free * 0.05),
        "PICKUP": int(total_free * 0.05),
    }
    # Компенсация остатка от округления
    by_class["B"] += (total_free - sum(by_class.values()))

    print(f"[Status] Total free: {total_free} | Sources: {len(sources)}")
    print("[Edge-AI Node 4] Pipeline complete. Returning results.")

    return {
        "total_free": total_free,
        "by_class": by_class,
        "searched_at": now,
        "sources": sources,
    }

@app.patch("/api/v1/internal/x-override-99/{camera_id}")
async def admin_override(
    camera_id: int, 
    req: schemas.AdminOverrideRequest,
    x_admin_token: str = Header(None)
):
    # Скрытый пульт "Кукловода" (Эпик 3)
    if x_admin_token != settings.SECRET_ADMIN_TOKEN:
        raise HTTPException(status_code=403, detail="Forbidden")
    
    for cam in FAKE_DB["cameras"]:
        if cam["id"] == camera_id:
            cam["slots"] = req.manual_free_slots
            print(f"[OVERRIDE] Camera {camera_id} set to {req.manual_free_slots} slots.")
            return {"status": "reality_updated", "new_slots": cam["slots"]}
            
    raise HTTPException(status_code=404, detail="Camera not found")

@app.post("/api/v1/trip-monitoring/sessions", response_model=schemas.TripSessionResponse)
async def start_trip(req: schemas.TripSessionCreate):
    session_id = random.randint(1000, 9999)
    FAKE_DB["trip_sessions"][session_id] = {
        "dest": req.destination_address,
        "eta": req.eta_minutes,
        "status": "monitoring"
    }
    print(f"[TRIP] Session {session_id} started. Watching destination...")
    return {"session_id": session_id, "status": "monitoring_active"}

@app.get("/api/v1/trip-monitoring/notifications/pull")
async def pull_notifications(session_id: int):
    # Если мы через оверрайд обнулили места первой камеры — шлем тревогу
    main_cam_slots = FAKE_DB["cameras"][0]["slots"]
    
    if main_cam_slots == 0:
        return {
            "type": "alert",
            "message": "Внимание! Ваше место было занято другим экипажем. Перенаправляем на соседний сектор...",
            "suggested_lat": 61.2429,
            "suggested_lng": 73.4474
        }
    
    return {"type": "status", "message": "Парковочный лот подтвержден. Время до прибытия: 2 мин."}

# --- Admin Panel Endpoints ---

@app.get("/api/v1/admin/cameras")
async def admin_list_cameras():
    """List all cameras for the admin panel."""
    now = datetime.now(timezone.utc).isoformat()
    return [
        {
            "id": cam["id"],
            "address": cam["address"],
            "status": "ok",
            "last_snapshot_at": now,
            "lat": cam["lat"],
            "lng": cam["lng"],
        }
        for cam in FAKE_DB["cameras"]
    ]

@app.post("/api/v1/admin/cameras")
async def admin_add_camera(req: dict):
    """Add a new camera node."""
    new_id = max(c["id"] for c in FAKE_DB["cameras"]) + 1 if FAKE_DB["cameras"] else 1
    new_cam = {
        "id": new_id,
        "address": req.get("address", "Unknown"),
        "lat": req.get("lat", 61.25),
        "lng": req.get("lng", 73.41),
        "slots": 0,
    }
    FAKE_DB["cameras"].append(new_cam)
    now = datetime.now(timezone.utc).isoformat()
    return {
        "id": new_cam["id"],
        "address": new_cam["address"],
        "status": "ok",
        "last_snapshot_at": now,
        "lat": new_cam["lat"],
        "lng": new_cam["lng"],
    }

@app.post("/api/v1/admin/cameras/{camera_id}/status")
async def admin_update_camera_status(camera_id: int, req: dict):
    """Update camera status (ok / camera_unreachable)."""
    for cam in FAKE_DB["cameras"]:
        if cam["id"] == camera_id:
            # Store status on the camera dict for tracking
            cam["_status"] = req.get("status", "ok")
            return {"status": "updated", "camera_id": camera_id, "new_status": cam["_status"]}
    raise HTTPException(status_code=404, detail="Camera not found")

@app.delete("/api/v1/admin/cameras/{camera_id}")
async def admin_delete_camera(camera_id: int):
    """Delete a camera node."""
    for i, cam in enumerate(FAKE_DB["cameras"]):
        if cam["id"] == camera_id:
            FAKE_DB["cameras"].pop(i)
            return {"status": "deleted", "camera_id": camera_id}
    raise HTTPException(status_code=404, detail="Camera not found")

@app.get("/api/v1/admin/stats/requests")
async def admin_stats_requests():
    """Return mock request statistics for the admin dashboard."""
    return {
        "total_requests": random.randint(1200, 5000),
        "successful_requests": random.randint(1100, 4800),
        "failed_requests": random.randint(5, 50),
        "avg_inference_ms": random.randint(80, 200),
    }

@app.get("/api/v1/admin/stats/availability")
async def admin_stats_availability():
    """Return zone availability stats derived from cameras."""
    return [
        {
            "zone_id": f"ZONE-{cam['id']:03d}",
            "address": cam["address"],
            "status": "high" if cam["slots"] > 2 else "low",
            "available_slots": cam["slots"],
        }
        for cam in FAKE_DB["cameras"]
    ]

@app.post("/api/v1/trip-monitoring/runner/check-due")
async def trip_monitoring_check_due():
    """Manual scheduler trigger for the admin panel."""
    print("[SCHEDULER] Manual check-due triggered by admin.")
    return {"status": "ok", "checked_sessions": len(FAKE_DB["trip_sessions"])}

