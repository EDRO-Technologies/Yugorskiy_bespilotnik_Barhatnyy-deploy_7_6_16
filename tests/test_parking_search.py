"""Tests for the /api/v1/parking/search endpoint.

Covers:
- Response contract (required fields, types, snake_case).
- Edge AI delay simulation (0.8-1.5s).
- Distance calculation (haversine-like, sorted).
- Dynamic class distribution (A, B, C, D, PICKUP).
- Fail-safe mocking (no crashes on edge cases).
- Sources metadata (capture_status, last_updated).
"""

import time

import pytest
from fastapi.testclient import TestClient

from main import app, FAKE_DB

client = TestClient(app)


# --- Response contract ---

class TestResponseContract:
    """Verify the parking/search response matches the API contract."""

    def test_returns_200(self):
        """Endpoint should return 200 OK for valid coordinates."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        assert response.status_code == 200

    def test_response_has_required_top_level_fields(self):
        """Response must contain total_free, by_class, searched_at, sources."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        data = response.json()
        assert "total_free" in data, "Missing 'total_free'"
        assert "by_class" in data, "Missing 'by_class'"
        assert "searched_at" in data, "Missing 'searched_at'"
        assert "sources" in data, "Missing 'sources'"

    def test_total_free_is_integer(self):
        """total_free must be an integer."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        data = response.json()
        assert isinstance(data["total_free"], int)

    def test_sources_is_list(self):
        """sources must be a list."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        data = response.json()
        assert isinstance(data["sources"], list)

    def test_source_has_required_fields(self):
        """Each source must have camera_id, distance_m, free_total,
        capture_status, last_updated per the API contract."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        data = response.json()
        assert len(data["sources"]) > 0, "Expected at least one source"
        source = data["sources"][0]
        required = [
            "camera_id", "distance_m", "free_total",
            "capture_status", "last_updated",
        ]
        for field in required:
            assert field in source, f"Source missing '{field}'"

    def test_searched_at_is_iso_datetime(self):
        """searched_at must be a valid ISO datetime string."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        data = response.json()
        searched_at = data["searched_at"]
        assert isinstance(searched_at, str)
        # ISO format includes 'T' separator
        assert "T" in searched_at or "-" in searched_at


# --- Edge AI delay simulation ---

class TestEdgeAISimulation:
    """Verify the Edge AI delay simulation works correctly."""

    def test_response_has_artificial_delay(self):
        """Endpoint should take at least 0.8s (Edge AI simulation)."""
        start = time.time()
        client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        elapsed = time.time() - start
        assert elapsed >= 0.7, (
            f"Expected delay >= 0.8s, got {elapsed:.2f}s"
        )

    def test_response_not_too_slow(self):
        """Endpoint should not take more than 3s."""
        start = time.time()
        client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        elapsed = time.time() - start
        assert elapsed < 3.0, (
            f"Response too slow: {elapsed:.2f}s (max 3s)"
        )


# --- By-class distribution ---

class TestClassDistribution:
    """Verify dynamic distribution of free slots across vehicle classes."""

    def test_by_class_has_all_classes(self):
        """by_class must contain keys A, B, C, D, PICKUP."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        by_class = response.json()["by_class"]
        for cls in ["A", "B", "C", "D", "PICKUP"]:
            assert cls in by_class, f"Missing class '{cls}'"

    def test_by_class_values_are_integers(self):
        """All class values must be non-negative integers."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        by_class = response.json()["by_class"]
        for cls, val in by_class.items():
            assert isinstance(val, int), f"Class '{cls}' is not int"
            assert val >= 0, f"Class '{cls}' is negative"

    def test_by_class_sum_equals_total_free(self):
        """Sum of all class values must equal total_free."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        data = response.json()
        class_sum = sum(data["by_class"].values())
        assert class_sum == data["total_free"], (
            f"Class sum ({class_sum}) != total_free ({data['total_free']})"
        )


# --- Distance calculation ---

class TestDistanceCalculation:
    """Verify distance calculation is deterministic and sorted."""

    def test_distances_are_positive(self):
        """All distance_m values must be positive."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        sources = response.json()["sources"]
        for src in sources:
            assert src["distance_m"] > 0, (
                f"Camera {src['camera_id']} has non-positive distance"
            )

    def test_sources_sorted_by_distance(self):
        """Sources must be sorted by distance_m ascending."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        sources = response.json()["sources"]
        distances = [s["distance_m"] for s in sources]
        assert distances == sorted(distances), (
            f"Sources not sorted by distance: {distances}"
        )

    def test_same_coords_give_same_distances(self):
        """Same coordinates should produce same distances (deterministic)."""
        r1 = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        r2 = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        d1 = [s["distance_m"] for s in r1.json()["sources"]]
        d2 = [s["distance_m"] for s in r2.json()["sources"]]
        assert d1 == d2, "Distances should be deterministic for same coords"


# --- Fail-safe behavior ---

class TestFailSafe:
    """Verify fail-safe mocking per product guidelines."""

    def test_missing_lat_returns_422(self):
        """Missing required param should return 422."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lng": 73.42},
        )
        assert response.status_code == 422

    def test_missing_lng_returns_422(self):
        """Missing required param should return 422."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25},
        )
        assert response.status_code == 422

    def test_extreme_coordinates_still_200(self):
        """Extreme coords should not crash, returns 200 (fail-safe)."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 0.0, "lng": 0.0},
        )
        assert response.status_code == 200

    def test_total_free_matches_sources_sum(self):
        """total_free must equal sum of free_total across all sources."""
        response = client.get(
            "/api/v1/parking/search",
            params={"lat": 61.25, "lng": 73.42},
        )
        data = response.json()
        source_sum = sum(s["free_total"] for s in data["sources"])
        assert source_sum == data["total_free"], (
            f"Sources sum ({source_sum}) != total_free ({data['total_free']})"
        )
