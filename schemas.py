from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime

# Geo Resolve
class GeoResolveRequest(BaseModel):
    address: str

class GeoResolveResponse(BaseModel):
    lat: float
    lng: float
    display_name: str

# Parking Search
class ParkingSearchResponse(BaseModel):
    total_free: int
    by_class: Dict[str, int]
    searched_at: datetime
    sources: List[Dict]

# Trip Monitoring
class TripSessionCreate(BaseModel):
    destination_address: str
    eta_minutes: int

class TripSessionResponse(BaseModel):
    session_id: int
    status: str

# Admin Override
class AdminOverrideRequest(BaseModel):
    manual_free_slots: int
