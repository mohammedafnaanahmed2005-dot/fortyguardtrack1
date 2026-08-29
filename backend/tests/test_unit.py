"""
Unit tests for HeatPath AI physics, routing, audits, and the AI advisor.
Imports are flat (modules live in backend/, not services/).
"""

from heat_engine import calculate_noaa_heat_index, classify_heat_risk
from routing import routing_service
from asset_audit import asset_audit_service
from simulation import simulation_service
from fortyguard_service import fortyguard_service
from ai_agent import ai_heat_agent


def test_fortyguard_reports_loaded():
    reports = fortyguard_service.get_all_reports()
    assert len(reports["reports"]) >= 9
    assert reports["reports"][0]["id"] == "FG-IND-001"


def test_heat_index_calculation():
    hi_c, hi_f, cat = calculate_noaa_heat_index(35.0, relative_humidity=75.0)
    assert hi_c > 35.0  # High humidity raises heat index
    assert cat.split(" (")[0] in ["Extreme Caution", "Danger", "Extreme Danger", "Caution"]


def test_heat_risk_classification():
    low = classify_heat_risk(28.0)
    assert low["level"] == "low"
    ext = classify_heat_risk(42.0)
    assert ext["level"] == "extreme"


def test_routing_comparison():
    res = routing_service.plan_route_comparison(
        origin_id="N_CARSON_TRANSIT",
        destination_id="N_ESKENAZI_HEALTH",
        time_query="14:00",
    )
    assert "routes" in res
    assert "fastest" in res["routes"]
    assert "coolest" in res["routes"]
    assert "balanced" in res["routes"]

    cool_heat = res["routes"]["coolest"]["heat_exposure_score"]
    fast_heat = res["routes"]["fastest"]["heat_exposure_score"]
    assert cool_heat <= fast_heat


def test_asset_audit_ranking():
    audit = asset_audit_service.audit_assets(time_query="14:00")
    assert len(audit["assets"]) > 0
    scores = [a["priority_score"] for a in audit["assets"]]
    assert scores == sorted(scores, reverse=True)


def test_simulation_cooling_impact():
    sim = simulation_service.simulate_interventions(
        target_lat=39.7684,
        target_lng=-86.1580,
        time_query="14:00",
        interventions={
            "tree_canopy": True,
            "reflective_pavement": True,
            "tree_canopy_coverage_pct": 40,
            "pavement_albedo": 0.45,
        },
    )
    assert sim["impact_metrics"]["ambient_reduction_c"] > 0
    assert sim["impact_metrics"]["surface_reduction_c"] > 0
    assert sim["after"]["ambient_temp_c"] < sim["before"]["ambient_temp_c"]


def test_ai_agent_reasoning():
    resp = ai_heat_agent.answer_query("Which route should I take to avoid heat?")
    assert "answer" in resp
    assert len(resp["answer"]) > 0
