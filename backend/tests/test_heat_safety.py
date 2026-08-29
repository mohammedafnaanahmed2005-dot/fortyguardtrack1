from fastapi.testclient import TestClient

from heat_safety import calculate_personalized_risk, classify_age, update_status
from main import app

client = TestClient(app)


def test_non_overlapping_age_classification():
    assert [classify_age(age) for age in (2, 10, 18, 35, 65)] == ["infant", "child", "young_adult", "adult", "older_adult"]


def test_worker_mode_increases_risk():
    heat = {"temperature_c": 35, "heat_index_c": 40}
    regular = calculate_personalized_risk(heat, 30, 60)
    worker = calculate_personalized_risk(heat, 30, 60, True, "heavy")
    assert worker["risk_score"] > regular["risk_score"]
    assert worker["worker_mode"] is True


def test_extreme_heat_is_detected():
    result = calculate_personalized_risk({"temperature_c": 42, "heat_index_c": 47}, 65, 90)
    assert result["risk_level"] == "EXTREME"


def test_two_hour_update_status():
    assert update_status()["update_interval_seconds"] == 7200


def test_risk_and_cooling_path_endpoints():
    payload = {"age": 10, "exposure_minutes": 30, "worker_mode": False, "departure_time": "14:00"}
    risk = client.post("/api/risk/calculate", json=payload)
    assert risk.status_code == 200
    assert risk.json()["data_availability"]["uv"] == "not provided by FortyGuard payload"
    cooling = client.post("/api/route/cooling", json={**payload, "origin_id": "N_CARSON_TRANSIT", "destination_id": "N_ESKENAZI_HEALTH", "max_acceptable_risk": 50})
    assert cooling.status_code == 200
    assert cooling.json()["route"]["avg_shade_pct"] >= 0


def test_worker_api_and_daily_recommendations():
    worker = client.get("/api/worker-risk?age=30&work_intensity=heavy")
    planner = client.get("/api/recommendations?age=65")
    assert worker.status_code == 200 and worker.json()["worker_mode"]
    assert planner.status_code == 200 and len(planner.json()["periods"]) == 6
