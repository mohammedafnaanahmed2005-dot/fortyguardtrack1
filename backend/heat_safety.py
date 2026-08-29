"""Explainable, data-aware personalized heat risk and advice service."""

from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

from risk_config import AGE_PROFILES, RISK_COLORS, RISK_THRESHOLDS, UPDATE_INTERVAL_SECONDS, WORK_INTENSITY_MULTIPLIERS

_CACHE_LOADED_AT = datetime.now(timezone.utc)


def classify_age(age: int) -> str:
    for key, profile in AGE_PROFILES.items():
        if profile["min_age"] <= age <= profile["max_age"]:
            return key
    raise ValueError("Age must be between 0 and 100.")


def risk_level(score: float) -> str:
    if score <= RISK_THRESHOLDS["safe"]:
        return "SAFE"
    if score <= RISK_THRESHOLDS["moderate"]:
        return "MODERATE"
    if score <= RISK_THRESHOLDS["high"]:
        return "HIGH"
    return "EXTREME"


def precautions(age_group: str, worker_mode: bool, level: str) -> list[str]:
    profile_advice = {
        "infant": ["Keep infants in a cool, shaded environment.", "Never leave an infant in a parked vehicle.", "Follow caregiver or medical guidance for feeding and fluids."],
        "child": ["Carry water and choose shaded routes.", "Reduce strenuous outdoor activity during extreme heat.", "Schedule outdoor activity during cooler periods."],
        "young_adult": ["Hydrate regularly and take cooling breaks.", "Reduce intense outdoor exercise during extreme heat."],
        "adult": ["Carry water, take cooling breaks, and prefer lower-heat routes."],
        "older_adult": ["Stay in a cool environment during extreme heat.", "Avoid prolonged direct heat exposure and check on vulnerable adults."],
    }[age_group]
    if worker_mode:
        profile_advice += ["This is an app recommendation, not an official work/rest schedule.", "Take a cooling break and hydrate before continuing outdoor work."]
    if level == "EXTREME":
        profile_advice.insert(0, "Avoid unnecessary outdoor exposure and move to a cool or shaded location.")
    return profile_advice


def calculate_personalized_risk(
    heat_data: Dict[str, Any], age: int, exposure_minutes: int = 30,
    worker_mode: bool = False, work_intensity: str = "moderate", route: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Risk is environmental heat + vulnerability + duration + occupational load.
    Only values supplied by the existing FortyGuard-derived heat payload are used.
    """
    age_group = classify_age(age)
    profile = AGE_PROFILES[age_group]
    heat_index_c = heat_data.get("heat_index_c", heat_data.get("temperature_c"))
    # 24C begins measurable burden; at 42C environmental burden reaches 50 points.
    environmental = max(0.0, min(50.0, (float(heat_index_c) - 24.0) * 2.78))
    duration_points = max(0.0, min(18.0, (exposure_minutes - 15) * 0.20))
    worker_points = WORK_INTENSITY_MULTIPLIERS.get(work_intensity, WORK_INTENSITY_MULTIPLIERS["moderate"]) if worker_mode else 0
    route_shade_credit = min(10.0, float(route.get("avg_shade_pct", 0)) / 10) if route else 0
    route_duration = float(route.get("duration_minutes", 0)) if route else 0
    route_duration_points = min(10.0, route_duration / 12) if route else 0
    score = max(0, min(100, round(environmental + profile["vulnerability"] + duration_points + worker_points + route_duration_points - route_shade_credit)))
    level = risk_level(score)
    action = {
        "SAFE": "Normal precautions are appropriate; carry water for longer trips.",
        "MODERATE": "Heat is increasing. Carry water and prefer shaded routes.",
        "HIGH": "High heat risk detected. Consider delaying outdoor travel or use the cooling path.",
        "EXTREME": "Avoid unnecessary outdoor exposure and move to a cool or shaded location.",
    }[level]
    if worker_mode and level in {"HIGH", "EXTREME"}:
        action = "High occupational heat exposure detected. Take a cooling break and hydrate."
    return {
        "risk_score": score, "risk_level": level, "risk_color": RISK_COLORS[level],
        "age_group": age_group, "age_profile": profile["label"], "worker_mode": worker_mode,
        "recommended_action": action, "hydration_reminder": level != "SAFE",
        "cooling_path_recommended": level in {"HIGH", "EXTREME"},
        "precautions": precautions(age_group, worker_mode, level),
        "explanation": {"environmental_heat": round(environmental, 1), "age_vulnerability": profile["vulnerability"], "exposure_duration": round(duration_points, 1), "worker_exposure": worker_points, "route_duration": round(route_duration_points, 1), "route_shade_credit": round(route_shade_credit, 1)},
        "data_availability": {"temperature": "available", "heat_index": "available", "humidity": "not provided by FortyGuard payload", "uv": "not provided by FortyGuard payload"},
    }


def update_status() -> Dict[str, Any]:
    next_update = _CACHE_LOADED_AT + timedelta(seconds=UPDATE_INTERVAL_SECONDS)
    return {"update_interval_seconds": UPDATE_INTERVAL_SECONDS, "last_updated": _CACHE_LOADED_AT.isoformat(), "next_update": next_update.isoformat(), "data_source": "FortyGuard report-derived cache", "using_last_available_data": True}
