"""
HeatPath AI — FastAPI Backend Application.
AI-Powered Urban Heat Decision Intelligence Platform for Track 1.
All imports are FLAT (no subfolders) — every module lives in backend/.
"""

import os
import sys
from dotenv import load_dotenv
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Dict, List, Any, Optional

load_dotenv()

# Flat imports — no services/, algorithms/, data/ subfolders
from fortyguard_service import fortyguard_service
from routing import routing_service
from asset_audit import asset_audit_service
from simulation import simulation_service
from ai_agent import ai_heat_agent
from heat_engine import (
    get_diurnal_hourly_multiplier,
    get_solar_irradiance_factor,
    calculate_noaa_heat_index,
    calculate_wbgt,
    classify_heat_risk
)
from heat_safety import calculate_personalized_risk, classify_age, update_status
from risk_config import AGE_PROFILES

app = FastAPI(
    title="HeatPath AI API",
    description="AI-Powered Urban Heat Decision Intelligence Platform — Track 1: Resilient Cities & Infrastructure",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Request Models ───────────────────────────────────────────────
class RouteRequest(BaseModel):
    origin_id: str = Field(..., json_schema_extra={"example": "N_CARSON_TRANSIT"})
    destination_id: str = Field(..., json_schema_extra={"example": "N_ESKENAZI_HEALTH"})
    time: str = Field(default="14:00", json_schema_extra={"example": "14:00"})


class SimulationRequest(BaseModel):
    target_lat: float = Field(default=39.7684)
    target_lng: float = Field(default=-86.1580)
    time: str = Field(default="14:00")
    tree_canopy: bool = Field(default=True)
    tree_canopy_coverage_pct: int = Field(default=35, ge=5, le=80)
    reflective_pavement: bool = Field(default=True)
    pavement_albedo: float = Field(default=0.40, ge=0.10, le=0.70)
    cool_roofs: bool = Field(default=False)
    misting_stations: bool = Field(default=False)


class AIAgentQueryRequest(BaseModel):
    query: str = Field(
        ...,
        json_schema_extra={"example": "Why is the Coolest Route recommended over the fastest route at 2 PM?"},
    )
    context: Optional[Dict[str, Any]] = None


class PersonalizedRiskRequest(BaseModel):
    age: int = Field(..., ge=0, le=100)
    exposure_minutes: int = Field(default=30, ge=0, le=720)
    worker_mode: bool = False
    work_intensity: str = Field(default="moderate", pattern="^(light|moderate|heavy)$")
    departure_time: str = "14:00"


class CoolingRouteRequest(PersonalizedRiskRequest):
    origin_id: str = "N_CARSON_TRANSIT"
    destination_id: str = "N_ESKENAZI_HEALTH"
    max_acceptable_risk: int = Field(default=75, ge=0, le=100)


# ─── Core Endpoints ───────────────────────────────────────────────
@app.get("/")
async def root():
    return {
        "name": "HeatPath AI Backend",
        "version": "2.0.0",
        "status": "online",
        "track": "Track 1: Urban Heat & FortyGuard Intelligence",
        "city": "Indianapolis, IN",
        "features": [
            "Cool Route Planner",
            "Satellite & Infrared View",
            "Heat Simulation Video",
            "Thermal Graphs & Analysis",
            "Public Asset Heat Audit",
            "Digital Twin Sandbox",
            "AI Heat Advisor"
        ],
        "documentation": "/docs"
    }


@app.get("/api/reports")
async def get_fortyguard_reports():
    """Returns the comprehensive dataset synthesized from all 9 FortyGuard Heat Intelligence Reports."""
    return fortyguard_service.get_all_reports()


@app.get("/api/heatmap")
async def get_heatmap(
    time: str = Query("14:00", description="Time of day, e.g. '10:00', '14:00', '18:00'"),
    grid_resolution: int = Query(18, ge=8, le=35, description="Thermal spatial resolution")
):
    """Generates the 24-hour urban heat grid, sensor station pins, and temperature statistics."""
    return await fortyguard_service.get_heatmap(time_query=time, grid_resolution=grid_resolution)


@app.get("/api/location")
async def get_location_heat(
    lat: float = Query(..., description="Latitude"),
    lng: float = Query(..., description="Longitude"),
    time: str = Query("14:00", description="Time of day")
):
    """Fetches high-resolution microclimate readings for any coordinate."""
    hour_float = fortyguard_service.parse_hour(time)
    return fortyguard_service.calculate_location_temperature(lat=lat, lng=lng, hour_float=hour_float)


@app.get("/api/network")
async def get_road_network(time: str = Query("14:00")):
    """Returns the thermal-annotated road network graph with nodes and edges."""
    return routing_service.get_annotated_graph(time_query=time)


@app.get("/api/network/nodes")
async def get_network_nodes():
    """Returns all available network waypoints for the route planner dropdown."""
    return routing_service.get_network_nodes()


@app.post("/api/route")
async def calculate_routes(req: RouteRequest):
    """Executes Heat-Aware A* pathfinding. Compares Fastest, Balanced, and Coolest routes."""
    res = routing_service.plan_route_comparison(
        origin_id=req.origin_id,
        destination_id=req.destination_id,
        time_query=req.time
    )
    if "error" in res:
        raise HTTPException(status_code=400, detail=res["error"])
    return res


@app.get("/api/assets/audit")
async def audit_public_assets(time: str = Query("14:00")):
    """Ranks public assets using Track 1 multi-criteria Priority Score formula."""
    return asset_audit_service.audit_assets(time_query=time)


@app.post("/api/simulate")
async def simulate_interventions(req: SimulationRequest):
    """Digital Twin Simulator: Tests urban interventions and computes thermal reductions."""
    interventions_dict = {
        "tree_canopy": req.tree_canopy,
        "tree_canopy_coverage_pct": req.tree_canopy_coverage_pct,
        "reflective_pavement": req.reflective_pavement,
        "pavement_albedo": req.pavement_albedo,
        "cool_roofs": req.cool_roofs,
        "misting_stations": req.misting_stations
    }
    return simulation_service.simulate_interventions(
        target_lat=req.target_lat,
        target_lng=req.target_lng,
        time_query=req.time,
        interventions=interventions_dict
    )


# ─── NEW: Satellite & Infrared Metadata ──────────────────────────
@app.get("/api/satellite-infrared")
async def get_satellite_infrared_info():
    """Returns metadata for satellite and infrared thermal view layers."""
    return {
        "satellite_tile_url": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        "dark_tile_url": "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        "street_tile_url": "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "infrared_palettes": {
            "ironbow": ["#00002a", "#1a0046", "#4b0082", "#8b0000", "#cd3700", "#ff6500", "#ffaa00", "#ffff00", "#ffffff"],
            "inferno": ["#000004", "#1b0c41", "#4a0c6b", "#781c6d", "#a52c60", "#cf4446", "#ed6925", "#fb9b06", "#f7d03c", "#fcffa4"],
            "turbo": ["#30123b", "#4662d7", "#36aaf9", "#1ae4b6", "#72fe5e", "#c8ef34", "#faba39", "#f66b19", "#ca2a04", "#7a0403"],
            "classic": ["#0000ff", "#00ccff", "#00ff00", "#ffff00", "#ff8800", "#ff0000", "#cc0000"]
        },
        "thermal_range_c": {"min": 20.0, "max": 45.0},
        "thermal_range_f": {"min": 68.0, "max": 113.0}
    }


# ─── NEW: Simulation Video Frames ────────────────────────────────
@app.get("/api/simulation-video/frames")
async def get_simulation_video_frames(
    grid_resolution: int = Query(12, ge=6, le=20),
    origin_id: str = Query("N_CARSON_TRANSIT"),
    destination_id: str = Query("N_ESKENAZI_HEALTH")
):
    """
    Generates 24 hourly thermal grid frames for animated heat timelapse video
    plus pedestrian route trajectory points for transit simulation overlay.
    """
    frames = []
    for hour in range(24):
        time_str = f"{hour:02d}:00"
        hour_float = float(hour)

        # Get compact heatmap grid for this hour
        heatmap = await fortyguard_service.get_heatmap(
            time_query=time_str, grid_resolution=grid_resolution
        )

        frames.append({
            "hour": hour,
            "time_label": fortyguard_service._format_hour_label(hour_float),
            "statistics": heatmap["statistics"],
            "grid_cells": [
                {
                    "lat": c["lat"], "lng": c["lng"],
                    "temperature": c["temperature"],
                    "surface_temp": c["surface_temp"],
                    "risk": c["risk"],
                    "color": c["color"]
                }
                for c in heatmap["grid_cells"]
            ],
            "solar_irradiance": get_solar_irradiance_factor(hour_float),
            "diurnal_multiplier": get_diurnal_hourly_multiplier(hour_float)
        })

    # Generate route path for pedestrian transit simulation
    route_data = routing_service.plan_route_comparison(
        origin_id=origin_id,
        destination_id=destination_id,
        time_query="14:00"
    )

    coolest_coords = []
    fastest_coords = []
    if "routes" in route_data:
        if "coolest" in route_data["routes"]:
            coolest_coords = route_data["routes"]["coolest"].get("coordinates", [])
        if "fastest" in route_data["routes"]:
            fastest_coords = route_data["routes"]["fastest"].get("coordinates", [])

    return {
        "total_frames": 24,
        "fps_suggested": 2,
        "frames": frames,
        "pedestrian_simulation": {
            "coolest_route_coords": coolest_coords,
            "fastest_route_coords": fastest_coords,
            "walking_speed_mps": 1.25,
            "comparison_summary": route_data.get("comparison_summary", {})
        }
    }


# ─── NEW: Analysis Charts Data ───────────────────────────────────
@app.get("/api/analysis/charts")
async def get_analysis_charts(time: str = Query("14:00")):
    """
    Precomputed analytical datasets for:
    - 24h Diurnal temperature curve + Heat Index + WBGT
    - Solar irradiance (GHI) vs thermal lag
    - Surface temp by material/albedo
    - Station comparison radar
    """
    # 1) 24-Hour Diurnal Curves
    diurnal_data = []
    for h in range(24):
        hf = float(h)
        mult = get_diurnal_hourly_multiplier(hf)
        solar = get_solar_irradiance_factor(hf)
        # Use Monument Circle as reference point
        ref = fortyguard_service.calculate_location_temperature(
            lat=39.7684, lng=-86.1580, hour_float=hf
        )
        hi_c, hi_f, hi_cat = calculate_noaa_heat_index(ref["temperature_c"], 79.0)
        wbgt = calculate_wbgt(ref["temperature_c"], 79.0, solar)

        diurnal_data.append({
            "hour": h,
            "label": fortyguard_service._format_hour_label(hf),
            "ambient_c": ref["temperature_c"],
            "ambient_f": ref["temperature_f"],
            "surface_c": ref["surface_temp_c"],
            "heat_index_c": hi_c,
            "wbgt_c": wbgt,
            "solar_ghi": round(solar, 3),
            "diurnal_mult": round(mult, 3),
            "risk_level": ref["risk"]["level"]
        })

    # 2) Material Albedo Surface Temperature Comparison
    hour_float = fortyguard_service.parse_hour(time)
    solar = get_solar_irradiance_factor(hour_float)
    base_ambient = 37.5  # Peak-hour ambient baseline

    materials = [
        {"name": "Dark Asphalt", "albedo": 0.05, "color": "#1f2937"},
        {"name": "Aged Asphalt", "albedo": 0.08, "color": "#374151"},
        {"name": "Concrete", "albedo": 0.28, "color": "#9ca3af"},
        {"name": "Brick Pavers", "albedo": 0.30, "color": "#b45309"},
        {"name": "Cool Pavement", "albedo": 0.40, "color": "#60a5fa"},
        {"name": "Turfgrass", "albedo": 0.24, "color": "#22c55e"},
        {"name": "White Roof Coating", "albedo": 0.70, "color": "#f3f4f6"}
    ]

    from heat_engine import estimate_surface_temperature
    for m in materials:
        surf = estimate_surface_temperature(
            ambient_temp_c=base_ambient, albedo=m["albedo"],
            sky_view_factor=0.65, canopy_shade_pct=0.0, solar_factor=solar
        )
        m["surface_temp_c"] = round(surf, 1)
        m["surface_temp_f"] = round((surf * 9 / 5) + 32, 1)
        m["solar_absorption_pct"] = round((1.0 - m["albedo"]) * 100, 0)

    # 3) Station Comparison (9 FortyGuard Reports)
    station_comparison = []
    for rep in fortyguard_service.reports_cache:
        tdata = fortyguard_service.calculate_location_temperature(
            lat=rep["location"]["lat"], lng=rep["location"]["lng"],
            hour_float=hour_float
        )
        station_comparison.append({
            "id": rep["id"],
            "name": rep["name"],
            "ambient_c": tdata["temperature_c"],
            "surface_c": tdata["surface_temp_c"],
            "heat_index_c": tdata["heat_index_c"],
            "canopy_pct": rep["canopy_cover_pct"],
            "svf": rep["sky_view_factor"],
            "uhi_intensity_c": rep.get("uhi_intensity_c", 0.0),
            "risk": tdata["risk"]["level"]
        })

    # 4) Route comparison metrics (at current time)
    route_data = routing_service.plan_route_comparison(
        origin_id="N_CARSON_TRANSIT",
        destination_id="N_ESKENAZI_HEALTH",
        time_query=time
    )
    route_comparison = {}
    if "routes" in route_data:
        for rk, rv in route_data["routes"].items():
            route_comparison[rk] = {
                "label": rv.get("label", rk),
                "distance_m": rv.get("distance_meters", 0),
                "duration_min": rv.get("duration_minutes", 0),
                "avg_temp_c": rv.get("avg_temperature_c", 0),
                "avg_shade_pct": rv.get("avg_shade_pct", 0),
                "heat_exposure": rv.get("heat_exposure_score", 0),
                "color": rv.get("color", "#666")
            }

    return {
        "time": time,
        "diurnal_24h": diurnal_data,
        "material_albedo": materials,
        "station_comparison": station_comparison,
        "route_comparison": route_comparison,
        "summary_stats": route_data.get("comparison_summary", {})
    }


@app.get("/api/heat/status")
async def get_heat_status():
    """Refresh metadata for the two-hour client refresh cadence."""
    return update_status()


@app.get("/api/heat/current")
async def get_current_heat(time: str = Query("14:00")):
    return fortyguard_service.calculate_location_temperature(39.7684, -86.1580, fortyguard_service.parse_hour(time))


@app.post("/api/risk/calculate")
async def calculate_risk(req: PersonalizedRiskRequest):
    heat = fortyguard_service.calculate_location_temperature(39.7684, -86.1580, fortyguard_service.parse_hour(req.departure_time))
    return calculate_personalized_risk(heat, req.age, req.exposure_minutes, req.worker_mode, req.work_intensity)


@app.post("/api/route/cooling")
async def calculate_cooling_path(req: CoolingRouteRequest):
    age_group = classify_age(req.age)
    vulnerability = 1.0 + (AGE_PROFILES[age_group]["vulnerability"] / 100.0)
    result = routing_service.plan_cooling_route(req.origin_id, req.destination_id, req.departure_time, vulnerability, req.max_acceptable_risk)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    heat = fortyguard_service.calculate_location_temperature(39.7684, -86.1580, fortyguard_service.parse_hour(req.departure_time))
    result["personalized_risk"] = calculate_personalized_risk(heat, req.age, req.exposure_minutes, req.worker_mode, req.work_intensity, result["route"])
    return result


@app.get("/api/recommendations")
async def get_daily_recommendations(age: int = Query(35, ge=0, le=100), worker_mode: bool = False, work_intensity: str = "moderate"):
    periods = [("6 AM – 9 AM", "07:30"), ("9 AM – 12 PM", "10:30"), ("12 PM – 3 PM", "13:30"), ("3 PM – 6 PM", "16:30"), ("6 PM – 9 PM", "19:30"), ("9 PM – 6 AM", "23:00")]
    entries = []
    for label, time in periods:
        heat = fortyguard_service.calculate_location_temperature(39.7684, -86.1580, fortyguard_service.parse_hour(time))
        risk = calculate_personalized_risk(heat, age, 30, worker_mode, work_intensity)
        entries.append({"period": label, "time": time, "expected_risk": risk["risk_level"], "recommended_activity": risk["recommended_action"], "cooling_areas": "Shaded route segments and mapped high-canopy areas", "hydration_reminder": risk["hydration_reminder"], "precautions": risk["precautions"]})
    return {"profile": AGE_PROFILES[classify_age(age)]["label"], "data_note": "Recommendations use the platform's time-dependent FortyGuard report-derived heat model, not a live forecast.", "periods": entries}


@app.get("/api/worker-risk")
async def get_worker_risk(age: int = Query(30, ge=0, le=100), exposure_minutes: int = Query(60, ge=0, le=720), work_intensity: str = "moderate", time: str = "14:00"):
    heat = fortyguard_service.calculate_location_temperature(39.7684, -86.1580, fortyguard_service.parse_hour(time))
    return calculate_personalized_risk(heat, age, exposure_minutes, True, work_intensity)


@app.post("/api/ai/ask")
async def ask_ai_heat_agent(req: AIAgentQueryRequest):
    """AI Heat Planning Agent answering questions regarding routes, asset triage, and urban cooling."""
    return ai_heat_agent.answer_query(query=req.query, context=req.context)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
