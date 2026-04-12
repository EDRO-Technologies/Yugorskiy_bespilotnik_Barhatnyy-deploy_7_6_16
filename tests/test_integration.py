"""Integration tests for the DvorParking AI API.

Covers:
- E2E flow: geo/resolve → parking/search (address to parking results).
- snake_case enforcement across all endpoints.
- Fail-safe mocking: no 500 errors on any valid input.
- Admin override → parking/search reflects change.
- Trip monitoring session creation.
"""

import pytest
from fastapi.testclient import TestClient

from main import app, FAKE_DB

client = TestClient(app)


# --- E2E Flow: Address → Coordinates → Parking ---

class TestE2ESearchFlow:
    """Test the complete user journey: resolve address then search."""

    def test_resolve_then_search_surgut(self):
        """Full chain: resolve Surgut address → search near those coords."""
        # Step 1: Resolve address
        geo_resp = client.post(
            "/api/v1/geo/resolve",
            json={"address": "Сургут, ул. Ленина, 1"},
        )
        assert geo_resp.status_code == 200
        coords = geo_resp.json()

        # Step 2: Search parking at resolved coordinates
        search_resp = client.get(
            "/api/v1/parking/search",
            params={"lat": coords["lat"], "lng": coords["lng"]},
        )
        assert search_resp.status_code == 200
        data = search_resp.json()

        # Step 3: Verify meaningful result
        assert data["total_free"] > 0, "Expected free spots near Surgut"
        assert len(data["sources"]) > 0, "Expected camera sources"
        assert data["sources"][0]["distance_m"] >= 0

    def test_resolve_then_search_different_address(self):
        """Different address produces valid parking response."""
        geo_resp = client.post(
            "/api/v1/geo/resolve",
            json={"address": "Сургут, ул. Университетская, 1"},
        )
        coords = geo_resp.json()

        search_resp = client.get(
            "/api/v1/parking/search",
            params={"lat": coords["lat"], "lng": coords["lng"]},
        )
        data = search_resp.json()
        assert data["total_free"] >= 0
        assert isinstance(data["sources"], list)

    def test_closest_camera_changes_with_location(self):
        """Searching near different cameras yields different closest."""
        # Search near camera 1 (Ленина)
        r1 = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.2500, "lng": 73.4167},
        )
        # Search near camera 2 (Университетская)
        r2 = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.2429, "lng": 73.4474},
        )
        closest_1 = r1.json()["sources"][0]["camera_id"]
        closest_2 = r2.json()["sources"][0]["camera_id"]
        assert closest_1 != closest_2, (
            "Different locations should have different closest cameras"
        )


# --- snake_case enforcement ---

class TestSnakeCaseEnforcement:
    """Verify all JSON keys use snake_case convention."""

    def _check_snake_case(self, obj, path="root"):
        """Recursively check that all dict keys are snake_case."""
        if isinstance(obj, dict):
            for key in obj:
                assert key == key.lower(), (
                    f"Key '{key}' at {path} is not lowercase"
                )
                assert " " not in key, (
                    f"Key '{key}' at {path} contains space"
                )
                # Allow single-letter uppercase keys (A, B, C, D)
                if len(key) > 1:
                    assert "-" not in key, (
                        f"Key '{key}' at {path} uses kebab-case"
                    )
                self._check_snake_case(obj[key], f"{path}.{key}")
        elif isinstance(obj, list):
            for i, item in enumerate(obj):
                self._check_snake_case(item, f"{path}[{i}]")

    def test_geo_resolve_snake_case(self):
        """GET /geo/resolve response uses snake_case keys."""
        resp = client.post(
            "/api/v1/geo/resolve",
            json={"address": "Сургут, ул. Ленина, 1"},
        )
        self._check_snake_case(resp.json())

    def test_parking_search_snake_case(self):
        """GET /parking/search response uses snake_case keys."""
        resp = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        self._check_snake_case(resp.json())

    def test_trip_session_snake_case(self):
        """POST /trip-monitoring/sessions response uses snake_case keys."""
        resp = client.post(
            "/api/v1/trip-monitoring/sessions",
            json={
                "destination_address": "Сургут, ул. Ленина, 1",
                "eta_minutes": 15,
            },
        )
        self._check_snake_case(resp.json())

    def test_notifications_pull_snake_case(self):
        """GET /trip-monitoring/notifications/pull uses snake_case keys."""
        resp = client.get(
            "/api/v1/trip-monitoring/notifications/pull",
            params={"session_id": 1234},
        )
        self._check_snake_case(resp.json())


# --- Fail-safe mocking ---

class TestFailSafeMocking:
    """No endpoint should return 500. All must degrade gracefully."""

    def test_geo_resolve_never_500(self):
        """Geo resolve never crashes, even with garbage input."""
        inputs = [
            {"address": ""},
            {"address": "💩🔥🚗"},
            {"address": "x" * 10000},
            {"address": "12345"},
            {"address": "   "},
        ]
        for body in inputs:
            resp = client.post("/api/v1/geo/resolve", json=body)
            assert resp.status_code != 500, (
                f"500 error for input: {body}"
            )

    def test_parking_search_never_500(self):
        """Parking search never crashes with any valid float coords."""
        coords = [
            (0.0, 0.0),
            (-90.0, -180.0),
            (90.0, 180.0),
            (61.25, 73.42),
            (55.7558, 37.6176),
        ]
        for lat, lng in coords:
            resp = client.get(
                "/api/v1/parking/search",
                params={"lat": lat, "lng": lng},
            )
            assert resp.status_code == 200, (
                f"Non-200 for coords ({lat}, {lng}): {resp.status_code}"
            )

    def test_notifications_pull_never_500(self):
        """Pull notifications never crashes for any session_id."""
        for sid in [0, -1, 9999, 1]:
            resp = client.get(
                "/api/v1/trip-monitoring/notifications/pull",
                params={"session_id": sid},
            )
            assert resp.status_code != 500, (
                f"500 error for session_id: {sid}"
            )


# --- Admin override → parking/search integration ---

class TestAdminOverrideIntegration:
    """Test that admin slot override is reflected in search results."""

    def setup_method(self):
        """Save original slots before each test."""
        self._original_slots = [
            cam["slots"] for cam in FAKE_DB["cameras"]
        ]

    def teardown_method(self):
        """Restore original slots after each test."""
        for i, cam in enumerate(FAKE_DB["cameras"]):
            cam["slots"] = self._original_slots[i]

    def test_override_changes_search_total(self):
        """Overriding a camera's slots updates parking search total."""
        from config import settings

        # Get baseline
        r1 = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        original_total = r1.json()["total_free"]

        # Override camera 1 to 0 slots
        client.patch(
            "/api/v1/internal/x-override-99/1",
            json={"manual_free_slots": 0},
            headers={"x-admin-token": settings.SECRET_ADMIN_TOKEN},
        )

        # Search again
        r2 = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        new_total = r2.json()["total_free"]

        assert new_total < original_total, (
            f"Expected total to decrease after override: "
            f"{original_total} -> {new_total}"
        )

    def test_override_triggers_trip_alert(self):
        """Zeroing camera 1 slots triggers alert in notifications."""
        from config import settings

        # Override camera 1 to 0
        client.patch(
            "/api/v1/internal/x-override-99/1",
            json={"manual_free_slots": 0},
            headers={"x-admin-token": settings.SECRET_ADMIN_TOKEN},
        )

        # Pull notifications
        resp = client.get(
            "/api/v1/trip-monitoring/notifications/pull",
            params={"session_id": 1234},
        )
        data = resp.json()
        assert data["type"] == "alert"
        assert "занято" in data["message"].lower() or \
               "занят" in data["message"].lower()
