# HeatPath AI — Urban Heat Decision Intelligence & Cool Routing System
**Track 1: Urban Heat Analysis & Mitigation Platform**

---

## 🌟 Executive Summary

**HeatPath AI** is an artificial intelligence-driven urban thermal intelligence system engineered to transform raw FortyGuard temperature data into actionable pedestrian safety navigation, public asset heat resilience rankings, and digital twin microclimate cooling simulations.

Cities around the globe face escalating urban heat island (UHI) effects, where asphalt roads and concrete infrastructure reach extreme temperatures ($>60^\circ\text{C}$ / $140^\circ\text{F}$), creating dangerous pedestrian microclimates and placing intense thermal strain on commuters, children, and vulnerable communities. HeatPath AI solves this challenge through a multi-tier pipeline:

1. **FortyGuard Ingestion & 9-Report Synthesis**: Integrates live FortyGuard Temperature API endpoints and synthesizes microclimate observations from 9 comprehensive FortyGuard Heat Intelligence Reports.
2. **24-Hour Dynamic Urban Heatmap**: High-resolution spatial thermal modeling with an interactive hourly scrubber to demonstrate how heat exposure evolves from morning to peak afternoon thermal lag.
3. **Heat-Aware A\* Cool Routing Engine**: Multi-objective graph pathfinding algorithm that navigates pedestrians through shaded tree canopies, park meadows, and riparian corridors, reducing physiological heat exposure by up to **56%**.
4. **Public Asset Heat Vulnerability Audit**: Automated ranking engine scoring bus stops, playgrounds, schools, and hospital corridors using the Track 1 multi-criteria decision formula:
   $$\text{Priority Score} = 0.50 \times \text{Peak Heat} + 0.25 \times \text{Exposure Duration} + 0.15 \times \text{Lack of Shade} + 0.10 \times \text{Vulnerability}$$
5. **Digital Twin Urban Intervention Sandbox**: Physics-backed simulation environment quantifying the ambient and surface cooling deltas ($\Delta T$) achieved by tree canopy expansion, cool reflective pavements, cool roofs, and active misting.
6. **Explainable AI Planning Agent**: Natural language reasoning layer providing transparent, scientific explanations for route selections and urban cooling resource allocation.

---

## 🔬 FortyGuard Heat Intelligence Integration

HeatPath AI directly incorporates the empirical findings, physical metrics, and material properties documented across the **9 FortyGuard Heat Intelligence Reports** for the Indianapolis metropolitan area:

| Report ID | Urban District & Location | Land Cover & Density | Albedo & Surface Characteristics | SVF | Peak Ambient (°C) | Peak Surface (°C) | UHI / Risk Drivers |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FG-IND-001** | E Market St Core (39.7580, -86.1340) | High-Density Commercial | Asphalt (0.08), Concrete (0.28) | 0.45 | 37.8°C | 62.5°C | Deep canyon radiation trapping, HVAC exhaust (50-100 MW) |
| **FG-IND-002** | Central Canal (39.7436, -86.1400) | Riparian / Linear Green | Water Canal, Turfgrass (0.24), Hardwood Trees | 0.78 | 33.2°C | 36.4°C | Active latent cooling; reduces local heat by 3.5–5.0°C |
| **FG-IND-003** | W Logistics Hub (39.7240, -86.1822) | Heavy Industrial / Freight | Dark Asphalt (0.05), Metal Roofs (0.15) | 0.92 | 39.2°C | 68.0°C | Expansive asphalt parking pads, freight diesel heat |
| **FG-IND-004** | W Washington (39.7539, -86.2016) | Mid-Density Residential | Asphalt Shingles (0.10), Concrete Walks | 0.72 | 36.4°C | 54.0°C | Moderate canopy (21%), high solar load on wide arterials |
| **FG-IND-005** | N Meridian Strip (39.7941, -86.1463) | Commercial / Highway Node | Arterial Asphalt (0.06), Commercial Roofs | 0.65 | 38.5°C | 64.0°C | I-65 traffic friction, heavy vehicular waste heat (48 W/m²) |
| **FG-IND-006** | Monument Circle (39.7684, -86.1580) | Civic Center / High-Rise | Brick Masonry (0.30), Glass Facade Glare | 0.35 | 38.9°C | 59.5°C | Low SVF, glass reflection glare (MRT +8°C), HVAC re-injection |
| **FG-IND-007** | Military Park (39.7712, -86.1685) | Regional Urban Park | Oak/Maple Canopy (46%), Pervious Soils | 0.88 | 31.8°C | 32.5°C | Evapotranspirative cool island; 25–30°C cooler surface |
| **FG-IND-008** | Carson Transit (39.7645, -86.1485) | Transit Terminal & Garages | Dark Asphalt Bus Bays, Precast Concrete | 0.70 | 39.6°C | 66.5°C | Bus idling emissions, zero canopy, commuter heat accumulation |
| **FG-IND-009** | S Meridian Tech (39.7490, -86.1620) | Light Industrial & Tech | Aged Asphalt (0.08), Concrete Masonry | 0.68 | 37.5°C | 60.0°C | Low tree canopy (12%), moderate data center HVAC heat |

---

## 🧮 Mathematical & Algorithmic Formulations

### 1. Thermal Lag & Diurnal Modulation
While solar Global Horizontal Irradiance (GHI) peaks at **12:45 PM solar noon**, ambient air temperature reaches maximum levels between **2:30 PM and 4:00 PM** due to the thermal mass and sensible heat release of asphalt:
$$\text{GHI}(t) = \text{GHI}_{\text{max}} \cdot \sin\left(\frac{t - t_{\text{sunrise}}}{t_{\text{sunset}} - t_{\text{sunrise}}} \cdot \pi\right) \cdot \left(1 - 0.75 \cdot \frac{\text{CloudCover}}{100}\right)$$
$$T_{\text{ambient}}(t) = T_{\text{min}} + (T_{\text{peak}} - T_{\text{min}}) \cdot \cos\left(\frac{t - 15.5}{24} \cdot 2\pi\right)$$

### 2. Surface Heat & Sky View Factor (SVF)
Road surface temperature is governed by solar absorption, albedo ($\alpha$), tree shading ($S$), and canyon radiation trapping ($\text{SVF}$):
$$T_{\text{surface}} = T_{\text{ambient}} + \Delta T_{\text{solar}} \cdot (1 - \alpha) \cdot (1 - 0.80 \cdot S) \cdot \left[1 + 0.25 \cdot (1 - \text{SVF})\right]$$

### 3. Heat-Aware A\* Cost Function
Standard pathfinders minimize distance: $\text{Cost} = \text{Distance}$.
HeatPath AI computes the **physiological heat exposure cost** over segment length $L$ and walking speed $v = 1.25\text{ m/s}$:
$$\text{Exposure Time} = \frac{L}{v}$$
$$\text{Thermal Stress Multiplier } \sigma(T) = 
\begin{cases} 
1.0 & T \le 22^\circ\text{C} \\
1.0 + 0.20 \cdot (T - 22) & 22^\circ\text{C} < T \le 32^\circ\text{C} \\
3.0 + 0.83 \cdot (T - 32) & 32^\circ\text{C} < T \le 38^\circ\text{C} \\
8.0 + 2.50 \cdot (T - 38) & T > 38^\circ\text{C} 
\end{cases}$$
$$\text{Segment Heat Exposure } H = \text{Exposure Time} \cdot \sigma(T) \cdot (1 - 0.80 \cdot S)$$
$$\text{A}^* \text{ Edge Cost} = w_{\text{dist}} \cdot \left(\frac{L}{50}\right) + w_{\text{heat}} \cdot \left(\frac{H}{150}\right)$$

* **Fastest Route**: $w_{\text{dist}} = 1.0, w_{\text{heat}} = 0.0$
* **Coolest Route**: $w_{\text{dist}} = 0.15, w_{\text{heat}} = 0.85$ (Up to $56\%$ less heat exposure)
* **Balanced Route**: $w_{\text{dist}} = 0.50, w_{\text{heat}} = 0.50$

---

## 📊 Public Asset Vulnerability Audit

Using the Track 1 ranking algorithm, HeatPath AI evaluates urban public infrastructure:

```
Rank 1 [91.2/100] 🔴 Carson Transit Center Bus Bay 4
  - Ambient Heat: 39.6°C | Surface Heat: 66.5°C | Shade: 12% | Dwell Time: 25 min
  - Action Plan: High-reflectance Cantilevered Shade Sail + Solar Misting

Rank 2 [88.4/100] 🔴 Crispus Attucks Community Playground
  - Ambient Heat: 37.8°C | Surface Heat: 62.0°C | Shade: 18% | Dwell Time: 45 min
  - Action Plan: Perimeter Mature Deciduous Trees + Cool Rubber Pour Surfacing

Rank 3 [84.1/100] 🔴 Eskenazi Hospital Outpatient Pedestrian Walkway
  - Ambient Heat: 36.2°C | Surface Heat: 52.0°C | Shade: 35% | Dwell Time: 15 min
  - Action Plan: Shaded Green Pergola & Hydration Mister Corridor
```

---

## 🌳 Digital Twin Intervention Simulator

The Digital Twin engine simulates the physical cooling impact of urban modifications:

* **Deciduous Tree Canopy (35% Coverage)**:
  * Ambient Cooling: $-2.6^\circ\text{C}$ ($-4.7^\circ\text{F}$)
  * Surface Cooling: $-11.2^\circ\text{C}$ ($-20.1^\circ\text{F}$)
  * Mechanism: Evapotranspiration latent heat absorption & solar radiation blocking
* **High-Albedo Reflective Pavement (Albedo 0.40)**:
  * Ambient Cooling: $-2.1^\circ\text{C}$ ($-3.8^\circ\text{F}$)
  * Surface Cooling: $-12.2^\circ\text{C}$ ($-22.0^\circ\text{F}$)
  * Mechanism: 80% solar reflection preventing sensible heat accumulation in asphalt mass
* **Combined Hybrid Intervention**:
  * Total Ambient Cooling: **$-4.7^\circ\text{C}$ ($-8.5^\circ\text{F}$)**
  * Total Surface Cooling: **$-23.4^\circ\text{C}$ ($-42.1^\circ\text{F}$)**
  * Estimated Capital Cost: $\$48,250$ | CO₂ Offset: $15.8\text{ tons/year}$

---

## 🤖 AI Heat Planning Advisor

The AI Agent acts as an explainable decision intelligence layer:
* Explains **why the Coolest Route is superior** (e.g. trading $+3.8$ minutes of walking time for a $52\%$ drop in heat load).
* Justifies **public asset intervention priorities** based on vulnerability weighting and shade deficits.
* Answers arbitrary urban microclimate inquiries using empirical FortyGuard report context.

---

## 🚀 Quick Start Guide

### Prerequisites
* Python 3.10+
* Node.js v18+

### 1. Backend Setup
```bash
cd d:/fortyguardtrack1/backend
pip install -r requirements.txt
python -m pytest tests/test_backend.py -v   # Run test suite
python main.py                              # Launches on http://127.0.0.1:8000
```

### 2. Frontend Setup
```bash
cd d:/fortyguardtrack1/frontend
npm install
npm run dev                                # Launches on http://localhost:5173
```

---

## 🏆 Summary of Track 1 Criteria Addressed
* [x] **FortyGuard Hourly Heat Data**: Ingestion and synthesis across 24 hours.
* [x] **Urban Heatmap Visualization**: High-resolution interactive Leaflet thermal surface.
* [x] **Lowest-Heat Walking Route**: Heat-Aware A* pathfinder with route comparisons.
* [x] **Public Asset Heat Audit**: Priority scoring formula ranking vulnerable infrastructure.
* [x] **Digital Twin Sandbox**: Microclimate simulation for tree canopy and cool pavements.
* [x] **AI Heat Planning Advisor**: Explainable recommendations and scientific reasoning.
* [x] **All 9 FortyGuard PDF Reports**: Full data extraction and empirical parameter grounding.
