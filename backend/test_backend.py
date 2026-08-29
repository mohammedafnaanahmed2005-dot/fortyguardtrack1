"""
Backend Test Suite for HeatPath AI.
Validates all endpoints, thermodynamic physics, Heat-Aware A*, and data synthesis.
All imports are flat.
"""

import pytest
from fastapi.testclient import TestClient
from main import app
from heat_engine import (
    get_diurnal_hourly_multiplier,
    get_solar_irradiance_factor,
    estimate_surface_temperature,
    calculate_noaa_heat_index,
    calculate_wbgt,
    classify_heat_risk
)
from routing import routing_service
from asset_audit import asset_audit_service
from simulation import simulation_service
from fortyguard_service import fortyguard_service

client = TestClient(app)


def test_root_endpoint():
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "online"
    assert "Indianapolis, IN" in data["city"]


def test_fortyguard_reports_endpoint():
    res = client.get("/api/reports")
    assert res.status_code == 200
    data = res.json()
    assert len(data["reports"]) == 9
    assert data["reports"][0]["id"] == "FG-IND-001"


def test_heatmap_endpoint():
    res = client.get("/api/heatmap?time=14:00&grid_resolution=10")
    assert res.status_code == 200
    data = res.json()
    assert len(data["grid_cells"]) == 100
    assert len(data["stations"]) == 9
    assert data["statistics"]["max_temp_c"] > data["statistics"]["min_temp_c"]


def test_location_heat_endpoint():
    res = client.get("/api/location?lat=39.7684&lng=-86.1580&time=14:00")
    assert res.status_code == 200
    data = res.json()
    assert "temperature_c" in data
    assert "surface_temp_c" in data
    assert "heat_index_c" in data
    assert data["surface_temp_c"] >= data["temperature_c"]


def test_route_calculation_endpoint():
    payload = {
        "origin_id": "N_CARSON_TRANSIT",
        "destination_id": "N_ESKENAZI_HEALTH",
        "time": "14:00"
    }
    res = client.post("/api/route", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "routes" in data
    assert "coolest" in data["routes"]
    assert "fastest" in data["routes"]
    assert "balanced" in data["routes"]
    assert data["comparison_summary"]["heat_reduction_pct"] > 0


def test_asset_audit_endpoint():
    res = client.get("/api/assets/audit?time=14:00")
    assert res.status_code == 200
    data = res.json()
    assert data["total_assets"] >= 8
    assert data["assets"][0]["priority_score"] >= data["assets"][-1]["priority_score"]


def test_digital_twin_simulate_endpoint():
    payload = {
        "target_lat": 39.7684,
        "target_lng": -86.1580,
        "time": "14:00",
        "tree_canopy": True,
        "tree_canopy_coverage_pct": 35,
        "reflective_pavement": True,
        "pavement_albedo": 0.40
    }
    res = client.post("/api/simulate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["after"]["ambient_temp_c"] < data["before"]["ambient_temp_c"]
    assert data["impact_metrics"]["ambient_reduction_c"] > 0


def test_simulation_video_frames_endpoint():
    res = client.get("/api/simulation-video/frames?grid_resolution=8")
    assert res.status_code == 200
    data = res.json()
    assert data["total_frames"] == 24
    assert len(data["frames"]) == 24
    assert len(data["pedestrian_simulation"]["coolest_route_coords"]) > 0


def test_analysis_charts_endpoint():
    res = client.get("/api/analysis/charts?time=14:00")
    assert res.status_code == 200
    data = res.json()
    assert len(data["diurnal_24h"]) == 24
    assert len(data["material_albedo"]) >= 5
    assert len(data["station_comparison"]) == 9


def test_satellite_infrared_info():
    res = client.get("/api/satellite-infrared")
    assert res.status_code == 200
    data = res.json()
    assert "infrared_palettes" in data
    assert "ironbow" in data["infrared_palettes"]


def test_ai_ask_endpoint():
    payload = {
        "query": "Why is the coolest route recommended?",
        "context": None
    }
    res = client.post("/api/ai/ask", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "answer" in data
    assert len(data["answer"]) > 20
