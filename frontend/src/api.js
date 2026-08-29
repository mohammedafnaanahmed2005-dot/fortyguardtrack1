/**
 * HeatPath AI — API Client Service
 * Flat structure: src/api.js
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

async function fetchJson(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP Error ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    console.error(`API Fetch Error [${endpoint}]:`, err);
    throw err;
  }
}

export const api = {
  // System Health
  getRoot: () => fetchJson('/'),

  // FortyGuard Reports
  getReports: () => fetchJson('/api/reports'),

  // 24h Heatmap Grid
  getHeatmap: (time = '14:00', gridResolution = 18) =>
    fetchJson(`/api/heatmap?time=${encodeURIComponent(time)}&grid_resolution=${gridResolution}`),

  // Location Query
  getLocationHeat: (lat, lng, time = '14:00') =>
    fetchJson(`/api/location?lat=${lat}&lng=${lng}&time=${encodeURIComponent(time)}`),

  // Road Network
  getNetwork: (time = '14:00') => fetchJson(`/api/network?time=${encodeURIComponent(time)}`),
  getNetworkNodes: () => fetchJson('/api/network/nodes'),

  // Route Planning (Fastest vs Balanced vs Coolest)
  calculateRoute: (originId, destinationId, time = '14:00') =>
    fetchJson('/api/route', {
      method: 'POST',
      body: JSON.stringify({
        origin_id: originId,
        destination_id: destinationId,
        time,
      }),
    }),

  // Public Asset Heat Audit
  auditAssets: (time = '14:00') =>
    fetchJson(`/api/assets/audit?time=${encodeURIComponent(time)}`),

  // Digital Twin Simulator
  simulateInterventions: (params) =>
    fetchJson('/api/simulate', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  // Satellite & Infrared Metadata
  getSatelliteInfraredMeta: () => fetchJson('/api/satellite-infrared'),

  // Simulation Video Frames & Pedestrian Trajectory
  getSimulationVideoFrames: (gridResolution = 12, originId = 'N_CARSON_TRANSIT', destinationId = 'N_ESKENAZI_HEALTH') =>
    fetchJson(
      `/api/simulation-video/frames?grid_resolution=${gridResolution}&origin_id=${originId}&destination_id=${destinationId}`
    ),

  // Thermal Analysis Charts
  getAnalysisCharts: (time = '14:00') =>
    fetchJson(`/api/analysis/charts?time=${encodeURIComponent(time)}`),

  getHeatStatus: () => fetchJson('/api/heat/status'),
  calculatePersonalizedRisk: (params) => fetchJson('/api/risk/calculate', { method: 'POST', body: JSON.stringify(params) }),
  calculateCoolingPath: (params) => fetchJson('/api/route/cooling', { method: 'POST', body: JSON.stringify(params) }),
  getRecommendations: (age, workerMode, workIntensity) => fetchJson(`/api/recommendations?age=${age}&worker_mode=${workerMode}&work_intensity=${workIntensity}`),

  // AI Heat Agent
  askAIAgent: (query, context = null) =>
    fetchJson('/api/ai/ask', {
      method: 'POST',
      body: JSON.stringify({ query, context }),
    }),
};

// Direct named exports
export const fetchReports = api.getReports;
export const fetchHeatmap = api.getHeatmap;
export const fetchLocationHeat = api.getLocationHeat;
export const fetchNetwork = api.getNetwork;
export const fetchNetworkNodes = api.getNetworkNodes;
export const calculateRoutes = api.calculateRoute;
export const calculateRoute = api.calculateRoute;
export const auditAssets = api.auditAssets;
export const simulateInterventions = api.simulateInterventions;
export const askAIAgent = api.askAIAgent;

export default api;
//Added aliases here
export const fetchAssetAudit = api.auditAssets;
export const simulateDigitalTwin = api.simulateInterventions;
export const fetchSimulationVideoFrames = api.getSimulationVideoFrames;
export const fetchFortyGuardReports = api.getReports;
export const fetchHeatStatus = api.getHeatStatus;
export const calculatePersonalizedRisk = api.calculatePersonalizedRisk;
export const calculateCoolingPath = api.calculateCoolingPath;
export const fetchRecommendations = api.getRecommendations;
