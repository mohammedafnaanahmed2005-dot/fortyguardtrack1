import React, { useState } from 'react';
import { simulateDigitalTwin } from './api';
import { Cpu, Trees, Sliders } from 'lucide-react';

export default function DigitalTwinSandbox({ currentTime, onSimulationComplete, simulationResult }) {
  const [treeCanopy, setTreeCanopy] = useState(true);
  const [canopyPct, setCanopyPct] = useState(35);
  const [reflectivePavement, setReflectivePavement] = useState(true);
  const [pavementAlbedo, setPavementAlbedo] = useState(0.40);
  const [coolRoofs, setCoolRoofs] = useState(false);
  const [mistingStations, setMistingStations] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const data = await simulateDigitalTwin({
        target_lat: 39.7684,
        target_lng: -86.1580,
        time: currentTime,
        tree_canopy: treeCanopy,
        tree_canopy_coverage_pct: canopyPct,
        reflective_pavement: reflectivePavement,
        pavement_albedo: pavementAlbedo,
        cool_roofs: coolRoofs,
        misting_stations: mistingStations
      });
      onSimulationComplete(data);
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const before = simulationResult?.before;
  const after = simulationResult?.after;
  const metrics = simulationResult?.impact_metrics;

  return (
    <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '0.45rem', borderRadius: '8px' }}>
          <Cpu size={20} color="#10b981" />
        </div>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f3f4f6', margin: 0 }}>
            Digital Twin Urban Cooling Sandbox
          </h3>
          <p style={{ fontSize: '0.72rem', color: '#9ca3af', margin: 0 }}>
            Simulate canopy expansion & high-albedo paving cooling deltas (ΔT)
          </p>
        </div>
      </div>

      {/* Intervention Controls Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
        {/* Tree Canopy Control */}
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#34d399', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Trees size={15} /> Deciduous Canopy
            </label>
            <input
              type="checkbox"
              checked={treeCanopy}
              onChange={(e) => setTreeCanopy(e.target.checked)}
              style={{ accentColor: '#10b981', cursor: 'pointer' }}
            />
          </div>
          {treeCanopy && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#9ca3af', marginBottom: '0.2rem' }}>
                <span>Coverage</span>
                <strong style={{ color: '#ffffff' }}>{canopyPct}%</strong>
              </div>
              <input
                type="range"
                min="5"
                max="75"
                step="5"
                value={canopyPct}
                onChange={(e) => setCanopyPct(parseInt(e.target.value, 10))}
                style={{ width: '100%', accentColor: '#10b981', cursor: 'pointer' }}
              />
            </div>
          )}
        </div>

        {/* Reflective Pavement Control */}
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Sliders size={15} /> Cool Pavement
            </label>
            <input
              type="checkbox"
              checked={reflectivePavement}
              onChange={(e) => setReflectivePavement(e.target.checked)}
              style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
            />
          </div>
          {reflectivePavement && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#9ca3af', marginBottom: '0.2rem' }}>
                <span>Target Albedo</span>
                <strong style={{ color: '#ffffff' }}>{pavementAlbedo.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min="0.15"
                max="0.65"
                step="0.05"
                value={pavementAlbedo}
                onChange={(e) => setPavementAlbedo(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: '#38bdf8', cursor: 'pointer' }}
              />
            </div>
          )}
        </div>

        {/* Cool Roofs */}
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#f3f4f6' }}>Cool Commercial Roofs</div>
            <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>High-reflectance white coating</div>
          </div>
          <input
            type="checkbox"
            checked={coolRoofs}
            onChange={(e) => setCoolRoofs(e.target.checked)}
            style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
          />
        </div>

        {/* Misting Stations */}
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#f3f4f6' }}>Evaporative Misters</div>
            <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Solar-powered pedestrian misting</div>
          </div>
          <input
            type="checkbox"
            checked={mistingStations}
            onChange={(e) => setMistingStations(e.target.checked)}
            style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
          />
        </div>
      </div>

      {/* Simulate Button */}
      <button
        onClick={handleSimulate}
        disabled={loading}
        style={{
          width: '100%',
          backgroundColor: '#10b981',
          color: '#0f172a',
          fontWeight: 700,
          fontSize: '0.85rem',
          padding: '0.65rem',
          borderRadius: '8px',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 0 16px rgba(16, 185, 129, 0.35)'
        }}
      >
        {loading ? 'Simulating Microclimate Transformation...' : 'Run Digital Twin Simulation'}
      </button>

      {/* Before vs After Impact Cards */}
      {before && after && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.6rem' }}>
            {/* Before Card */}
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.7rem', color: '#fca5a5', fontWeight: 700 }}>BASELINE (BEFORE)</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f87171' }}>{before.ambient_temp_c}°C</div>
              <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Surface: <strong>{before.surface_temp_c}°C</strong></div>
              <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>Heat Index: {before.heat_index_c}°C</div>
            </div>

            {/* After Card */}
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.7rem', color: '#6ee7b7', fontWeight: 700 }}>AFTER INTERVENTIONS</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#34d399' }}>{after.ambient_temp_c}°C</div>
              <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Surface: <strong>{after.surface_temp_c}°C</strong></div>
              <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>Heat Index: {after.heat_index_c}°C</div>
            </div>
          </div>

          {/* Metrics Summary */}
          {metrics && (
            <div style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '0.75rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', fontSize: '0.72rem', textAlign: 'center' }}>
              <div>
                <div style={{ color: '#9ca3af' }}>Ambient ΔT</div>
                <strong style={{ fontSize: '0.95rem', color: '#34d399' }}>-{metrics.ambient_reduction_c}°C</strong>
              </div>
              <div>
                <div style={{ color: '#9ca3af' }}>Surface ΔT</div>
                <strong style={{ fontSize: '0.95rem', color: '#38bdf8' }}>-{metrics.surface_reduction_c}°C</strong>
              </div>
              <div>
                <div style={{ color: '#9ca3af' }}>Estimated Cost</div>
                <strong style={{ fontSize: '0.95rem', color: '#facc15' }}>${metrics.estimated_capital_cost_usd?.toLocaleString()}</strong>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
