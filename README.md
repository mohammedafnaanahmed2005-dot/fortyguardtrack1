# HeatPath AI — Urban Heat Decision Intelligence

An AI-powered urban heat-mitigation and cool-routing platform for Track 1, powered by FortyGuard Heat Intelligence data.

## Prerequisites

- Python 3.11 or newer
- Node.js 18 or newer

## Run locally

Open two terminals from the project root.

### Backend

```powershell
cd backend
py -m pip install -r requirements.txt
py main.py
```

The API runs at `http://127.0.0.1:8000`; interactive API documentation is at `http://127.0.0.1:8000/docs`.

### Frontend

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173` in your browser. The frontend expects the backend to be running on port 8000.

> On Windows PowerShell systems that block `npm.ps1`, use `npm.cmd` as shown above.

## Configuration

Copy `.env.example` to `.env` and set `GEMINI_API_KEY` to enable live Gemini answers. Without a key, the AI advisor uses its built-in FortyGuard knowledge base. Never commit `.env`; it is excluded by `.gitignore`.

## Verify

```powershell
py -m pytest -p no:cacheprovider
cd frontend
npm.cmd run build
```

## Features

1. Dynamic FortyGuard heatmap and 24-hour forecast for Indianapolis.
2. Heat-aware A* route comparison for fastest, balanced, and coolest walking routes.
3. Heat audit and ranking of vulnerable public assets.
4. Digital-twin simulations for canopy, reflective pavement, cool roofs, and misting.
5. AI Heat Planning Advisor grounded in FortyGuard microclimate parameters.
6. Viewer for the nine FortyGuard Heat Intelligence reports.

## Personalized Heat Safety

The **Heat Safety** tab adds age-aware safety guidance, worker-mode exposure controls, personalized cooling paths, and a daily heat planner.

- Age bands: 0–3, 4–15, 16–22, 23–50, and 51–100 (non-overlapping).
- Outdoor Worker Mode supports light, moderate, and heavy physical work.
- Cooling paths extend the existing A* router with time-of-day heat, shade, distance, and vulnerability costs.
- The dashboard refreshes its heat status on a two-hour (`7200` second) cadence and labels the report-derived source/cache state.

Key API endpoints: `POST /api/risk/calculate`, `POST /api/route/cooling`, `GET /api/recommendations`, `GET /api/worker-risk`, `GET /api/heat/current`, and `GET /api/heat/status`.

### Hackathon demo

Open **Heat Safety**, choose **Child 4–15**, set 2 PM, and generate a cooling path. Then enable **Worker** mode and choose an intensity to see occupational heat guidance. Finally choose **51–100** to show stronger vulnerability-aware alerts and expand the Daily Heat Planner.

For technical details, see [HEATPATH_AI_SYSTEM_REPORT.md](./HEATPATH_AI_SYSTEM_REPORT.md).
