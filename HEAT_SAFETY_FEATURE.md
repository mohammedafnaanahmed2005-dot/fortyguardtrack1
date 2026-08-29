# Personalized Heat Safety

HeatPath AI now applies the existing FortyGuard report-derived thermal model to an individual safety profile without changing the underlying environmental temperature.

## Risk methodology

The configurable score is 0–100:

`environmental heat + age vulnerability + exposure duration + worker load + route duration − route shade credit`

Risk thresholds and colours are centralized in `backend/risk_config.py`: Safe (0–25), Moderate (26–50), High (51–75), and Extreme (76–100). Age bands are mutually exclusive: infant (0–3), child (4–15), young adult (16–22), adult (23–50), and older adult (51–100).

The service uses the existing temperature and heat-index fields. Humidity and UV are not supplied by the current payload, so they are explicitly reported as unavailable rather than estimated.

## Cooling paths

The existing heat-aware A* implementation is extended, not replaced. For a personalized cooling path it combines distance, time-dependent edge temperature, shade relief, and a profile vulnerability multiplier. Lower maximum acceptable risk increases the heat-cost weighting, favoring shaded lower-heat segments over simply selecting the shortest path.

## Updates and fallback

The client reads `GET /api/heat/status`, which exposes the 7,200-second refresh interval and last/next update timestamps. The platform currently uses its FortyGuard report-derived cache; the UI labels it as last-available data. If an API request fails, the dashboard shows a live-data-unavailable message rather than fabricating live values.

## Worker mode

Worker mode adds configurable light, moderate, or heavy physical-work exposure. Guidance is clearly labeled as an app recommendation, not an official occupational work/rest regulation.

## Safety disclaimer

This feature offers general heat-safety information only. It is not medical diagnosis, treatment, or emergency advice. In an emergency, contact local emergency services.
