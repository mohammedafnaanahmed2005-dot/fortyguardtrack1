import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import HourlySlider from './HourlySlider';
import HeatMap from './HeatMap';
import RoutePlanner from './RoutePlanner';
import SimulationVideo from './SimulationVideo';
import ThermalAnalysisGraphs from './ThermalAnalysisGraphs';
import AssetHeatAudit from './AssetHeatAudit';
import DigitalTwinSandbox from './DigitalTwinSandbox';
import ReportsIntelligence from './ReportsIntelligence';
import AIAgentAdvisor from './AIAgentAdvisor';
import HeatSafetyDashboard from './HeatSafetyDashboard';
import { fetchHeatmap, fetchAssetAudit, simulateDigitalTwin, calculateRoutes } from './api';
import { THERMAL_PALETTES } from './heatConstants';
import { Satellite, Flame } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('routes'); // 'routes', 'map_view', 'simulation_video', 'analytics', 'assets', 'digital_twin', 'reports', 'ai_advisor'
  const [currentTime, setCurrentTime] = useState('14:00');

  // Data States
  const [heatmapData, setHeatmapData] = useState(null);
  const [routeResult, setRouteResult] = useState(null);
  const [activeRouteKey, setActiveRouteKey] = useState('coolest');
  const [assetsData, setAssetsData] = useState(null);
  const [digitalTwinResult, setDigitalTwinResult] = useState(null);
  const [simPedestrianPos, setSimPedestrianPos] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Map Layer & Mode Controls
  const [mapMode, setMapMode] = useState('dark'); // 'dark', 'satellite', 'infrared'
  const [infraredPalette, setInfraredPalette] = useState('ironbow');
  const [infraredOpacity, setInfraredOpacity] = useState(0.70);
  const [showGrid, setShowGrid] = useState(true);
  const [showStations, setShowStations] = useState(true);
  const [showAssets, setShowAssets] = useState(true);

  // Load initial data
  useEffect(() => {
    async function init() {
      setLoading(true);
      try {
        const [hm, assets, defaultRoute, defaultSim] = await Promise.all([
          fetchHeatmap(currentTime),
          fetchAssetAudit(currentTime),
          calculateRoutes('N_CARSON_TRANSIT', 'N_ESKENAZI_HEALTH', currentTime),
          simulateDigitalTwin({
            target_lat: 39.7684,
            target_lng: -86.1580,
            time: currentTime,
            tree_canopy: true,
            tree_canopy_coverage_pct: 35,
            reflective_pavement: true,
            pavement_albedo: 0.40
          })
        ]);
        setHeatmapData(hm);
        setAssetsData(assets);
        setRouteResult(defaultRoute);
        setDigitalTwinResult(defaultSim);
      } catch (err) {
        console.error('Initialization error:', err);
        setError('Failed to connect to HeatPath AI backend.');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  // Update heatmap and audits when user scrubs time
  const handleTimeChange = async (newTime) => {
    setCurrentTime(newTime);
    try {
      const [hm, assets] = await Promise.all([
        fetchHeatmap(newTime),
        fetchAssetAudit(newTime)
      ]);
      setHeatmapData(hm);
      setAssetsData(assets);

      if (routeResult && routeResult.origin && routeResult.destination) {
        const origId = "N_CARSON_TRANSIT";
        const destId = "N_ESKENAZI_HEALTH";
        const updatedRoute = await calculateRoutes(origId, destId, newTime);
        setRouteResult(updatedRoute);
      }
    } catch (err) {
      console.error('Time update error:', err);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0b0f19', color: '#9ca3af', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f3f4f6' }}>HeatPath AI</div>
        <div>Connecting to FortyGuard thermal intelligence backend...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0b0f19', color: '#fca5a5', flexDirection: 'column', gap: '0.75rem', padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f87171' }}>Backend unavailable</div>
        <div>{error}</div>
        <div style={{ color: '#9ca3af', fontSize: '0.85rem' }}>
          Start the API with <code style={{ color: '#38bdf8' }}>python backend/main.py</code> then refresh this page.
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#0b0f19' }}>
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        stats={heatmapData?.statistics}
      />

      {/* Main Content Layout */}
      <main style={{
        flex: '1',
        maxWidth: '1800px',
        width: '100%',
        margin: '0 auto',
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem'
      }}>
        {/* Hourly Forecast Timeline Scrubber */}
        <HourlySlider
          currentTime={currentTime}
          onTimeChange={handleTimeChange}
          stats={heatmapData?.statistics}
        />

        {/* Core Workspace: Map + Active Interactive Panel */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(500px, 1.25fr) minmax(440px, 1fr)',
          gap: '1.25rem',
          alignItems: 'start'
        }}>
          {/* Left Column: Interactive Map with Layer Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Map Layer & View Mode Toolbar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(17, 24, 39, 0.8)',
              padding: '0.55rem 0.85rem',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '0.78rem',
              flexWrap: 'wrap',
              gap: '0.5rem'
            }}>
              {/* Base Map Mode Switcher */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <span style={{ color: '#9ca3af', fontWeight: 600, fontSize: '0.72rem' }}>Mode:</span>
                <button
                  onClick={() => setMapMode('dark')}
                  style={{
                    background: mapMode === 'dark' ? '#38bdf8' : 'rgba(31, 41, 55, 0.6)',
                    color: mapMode === 'dark' ? '#0f172a' : '#9ca3af',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.2rem 0.5rem',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Dark Matter
                </button>
                <button
                  onClick={() => setMapMode('satellite')}
                  style={{
                    background: mapMode === 'satellite' ? '#38bdf8' : 'rgba(31, 41, 55, 0.6)',
                    color: mapMode === 'satellite' ? '#0f172a' : '#9ca3af',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.2rem 0.5rem',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                >
                  <Satellite size={12} /> Satellite
                </button>
                <button
                  onClick={() => setMapMode('infrared')}
                  style={{
                    background: mapMode === 'infrared' ? '#f97316' : 'rgba(31, 41, 55, 0.6)',
                    color: mapMode === 'infrared' ? '#0f172a' : '#9ca3af',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.2rem 0.5rem',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                >
                  <Flame size={12} /> Infrared FLIR
                </button>
              </div>

              {/* Infrared Palette Selector (Visible in Infrared Mode) */}
              {mapMode === 'infrared' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ color: '#9ca3af', fontSize: '0.7rem' }}>Palette:</span>
                  <select
                    value={infraredPalette}
                    onChange={(e) => setInfraredPalette(e.target.value)}
                    style={{
                      background: 'rgba(31, 41, 55, 0.9)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#f3f4f6',
                      borderRadius: '5px',
                      padding: '0.15rem 0.4rem',
                      fontSize: '0.7rem'
                    }}
                  >
                    <option value="ironbow">Ironbow</option>
                    <option value="inferno">Inferno</option>
                    <option value="turbo">Turbo</option>
                    <option value="classic">Classic</option>
                  </select>
                </div>
              )}

              {/* Overlay Toggles */}
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  onClick={() => setShowGrid(!showGrid)}
                  style={{
                    background: showGrid ? 'rgba(56, 189, 248, 0.2)' : 'rgba(31, 41, 55, 0.6)',
                    border: showGrid ? '1px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.1)',
                    color: showGrid ? '#38bdf8' : '#9ca3af',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.72rem'
                  }}
                >
                  {showGrid ? '✓ Heat Grid' : 'Heat Grid'}
                </button>
                <button
                  onClick={() => setShowStations(!showStations)}
                  style={{
                    background: showStations ? 'rgba(245, 158, 11, 0.2)' : 'rgba(31, 41, 55, 0.6)',
                    border: showStations ? '1px solid #f59e0b' : '1px solid rgba(255, 255, 255, 0.1)',
                    color: showStations ? '#f59e0b' : '#9ca3af',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.72rem'
                  }}
                >
                  {showStations ? '✓ Sensors' : 'Sensors'}
                </button>
                <button
                  onClick={() => setShowAssets(!showAssets)}
                  style={{
                    background: showAssets ? 'rgba(239, 68, 68, 0.2)' : 'rgba(31, 41, 55, 0.6)',
                    border: showAssets ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.1)',
                    color: showAssets ? '#f87171' : '#9ca3af',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.72rem'
                  }}
                >
                  {showAssets ? '✓ Public Assets' : 'Assets'}
                </button>
              </div>
            </div>

            {/* Interactive Leaflet Map */}
            <HeatMap
              heatmapData={heatmapData}
              selectedRouteData={routeResult}
              activeRouteKey={activeRouteKey}
              assetsData={assetsData}
              digitalTwinResult={digitalTwinResult}
              showGrid={showGrid}
              showStations={showStations}
              showAssets={showAssets}
              simPedestrianPos={simPedestrianPos}
              mapMode={mapMode}
              infraredPalette={infraredPalette}
              infraredOpacity={infraredOpacity}
            />
          </div>

          {/* Right Column: Active Interactive Feature Tab */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {activeTab === 'routes' && (
              <RoutePlanner
                currentTime={currentTime}
                onRouteCalculated={(data) => setRouteResult(data)}
                activeRouteKey={activeRouteKey}
                setActiveRouteKey={setActiveRouteKey}
                routeResult={routeResult}
              />
            )}

            {activeTab === 'heat_safety' && (
              <HeatSafetyDashboard
                currentTime={currentTime}
                onCoolingPath={(data) => {
                  setRouteResult({ ...data, routes: { cooling: data.route }, comparison_summary: { key_takeaway: data.algorithm } });
                  setActiveRouteKey('cooling');
                }}
              />
            )}

            {activeTab === 'map_view' && (
              <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <div style={{ background: 'rgba(249, 115, 22, 0.15)', padding: '0.45rem', borderRadius: '8px' }}>
                    <Satellite size={20} color="#f97316" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f3f4f6', margin: 0 }}>
                      High-Resolution Satellite & Infrared FLIR Controls
                    </h3>
                    <p style={{ fontSize: '0.72rem', color: '#9ca3af', margin: 0 }}>
                      Multi-spectral satellite imagery and simulated infrared radiometric thermal analysis
                    </p>
                  </div>
                </div>

                <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '0.85rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#d1d5db' }}>
                      Select Active View Mode:
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem', marginTop: '0.35rem' }}>
                      {['dark', 'satellite', 'infrared'].map(m => (
                        <button
                          key={m}
                          onClick={() => setMapMode(m)}
                          style={{
                            background: mapMode === m ? '#38bdf8' : 'rgba(31, 41, 55, 0.7)',
                            color: mapMode === m ? '#0f172a' : '#9ca3af',
                            fontWeight: 700,
                            padding: '0.45rem',
                            borderRadius: '6px',
                            border: 'none',
                            fontSize: '0.72rem',
                            cursor: 'pointer',
                            textTransform: 'capitalize'
                          }}
                        >
                          {m === 'dark' ? 'Dark Matter' : m === 'satellite' ? 'Esri Satellite' : 'Infrared FLIR'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {mapMode === 'infrared' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.4rem' }}>
                      <div>
                        <label style={{ fontSize: '0.72rem', color: '#9ca3af' }}>FLIR Thermal Colormap:</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.35rem', marginTop: '0.2rem' }}>
                          {Object.keys(THERMAL_PALETTES).map(pk => (
                            <button
                              key={pk}
                              onClick={() => setInfraredPalette(pk)}
                              style={{
                                background: infraredPalette === pk ? 'rgba(249, 115, 22, 0.25)' : 'rgba(31, 41, 55, 0.6)',
                                border: infraredPalette === pk ? '1px solid #f97316' : '1px solid rgba(255, 255, 255, 0.08)',
                                color: infraredPalette === pk ? '#f97316' : '#9ca3af',
                                padding: '0.35rem',
                                borderRadius: '6px',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              {THERMAL_PALETTES[pk].name}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#9ca3af' }}>
                          <span>Infrared Overlay Opacity</span>
                          <strong style={{ color: '#ffffff' }}>{Math.round(infraredOpacity * 100)}%</strong>
                        </div>
                        <input
                          type="range"
                          min="0.2"
                          max="1.0"
                          step="0.05"
                          value={infraredOpacity}
                          onChange={(e) => setInfraredOpacity(parseFloat(e.target.value))}
                          style={{ width: '100%', accentColor: '#f97316', cursor: 'pointer' }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'simulation_video' && (
              <SimulationVideo
                onFrameUpdate={(newTime) => setCurrentTime(newTime)}
                onPedestrianUpdate={(pos) => setSimPedestrianPos(pos)}
                selectedRouteData={routeResult}
                activeRouteKey={activeRouteKey}
              />
            )}

            {activeTab === 'analytics' && (
              <ThermalAnalysisGraphs
                currentTime={currentTime}
              />
            )}

            {activeTab === 'assets' && (
              <AssetHeatAudit
                assetAuditData={assetsData}
                currentTime={currentTime}
              />
            )}

            {activeTab === 'digital_twin' && (
              <DigitalTwinSandbox
                currentTime={currentTime}
                onSimulationComplete={(data) => setDigitalTwinResult(data)}
                simulationResult={digitalTwinResult}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsIntelligence />
            )}

            {activeTab === 'ai_advisor' && (
              <AIAgentAdvisor
                currentTime={currentTime}
                selectedRoute={routeResult}
                currentAssetAudit={assetsData}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
