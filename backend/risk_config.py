"""Central configuration for personalized heat-safety calculations."""

UPDATE_INTERVAL_SECONDS = 7200

RISK_THRESHOLDS = {
    "safe": 25,
    "moderate": 50,
    "high": 75,
}

RISK_COLORS = {
    "SAFE": "#10b981",
    "MODERATE": "#f59e0b",
    "HIGH": "#f97316",
    "EXTREME": "#ef4444",
}

AGE_PROFILES = {
    "infant": {"label": "Newborn / Infant (0–3)", "min_age": 0, "max_age": 3, "vulnerability": 28},
    "child": {"label": "Child (4–15)", "min_age": 4, "max_age": 15, "vulnerability": 18},
    "young_adult": {"label": "Teenager / Young Adult (16–22)", "min_age": 16, "max_age": 22, "vulnerability": 10},
    "adult": {"label": "Adult (23–50)", "min_age": 23, "max_age": 50, "vulnerability": 4},
    "older_adult": {"label": "Older Adult (51–100)", "min_age": 51, "max_age": 100, "vulnerability": 28},
}

WORK_INTENSITY_MULTIPLIERS = {"light": 6, "moderate": 13, "heavy": 22}
