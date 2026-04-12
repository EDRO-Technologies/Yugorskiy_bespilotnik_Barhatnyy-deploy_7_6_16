import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_geo_resolve_fallback_surgut():
    """Проверка работы хардкод-заглушки для Сургута."""
    response = client.post(
        "/api/v1/geo/resolve",
        json={"address": "Сургут, ул. Ленина, 1"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["lat"] == 61.2500
    assert data["lng"] == 73.4167
    assert "Ленина, 1" in data["display_name"]

def test_geo_resolve_external_api():
    """Проверка (имитация) работы внешнего API (Nominatim)."""
    # Мы не можем гарантировать работу внешнего API в тестах, 
    # но можем проверить, что формат ответа корректен.
    response = client.post(
        "/api/v1/geo/resolve",
        json={"address": "Москва, Красная площадь"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "lat" in data
    assert "lng" in data
    assert "display_name" in data

def test_geo_resolve_fallback_default():
    """Проверка фоллбека на центр Сургута при неизвестном адресе."""
    response = client.post(
        "/api/v1/geo/resolve",
        json={"address": "неизвестный адрес 12345"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["lat"] == 61.25
    assert data["lng"] == 73.41
    assert "Сургут (Центр)" in data["display_name"]
