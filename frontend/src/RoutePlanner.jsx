import React, { useState, useEffect } from 'react';
import { calculateRoutes, fetchNetworkNodes } from './api';
import { Navigation, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

export default function RoutePlanner({
  currentTime,
  onRouteCalculated,
  activeRouteKey,
  setActiveRouteKey,
  routeResult
}) {
  const [nodes, setNodes] = useState([]);
  const [originId, setOriginId] = useState('N_CARSON_TRANSIT');
  const [destId, setDestId] = useState('N_ESKENAZI_HEALTH');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSegments, setShowSegments] = useState(false);

  // Load available network nodes
  useEffect(() => {
    async function loadNodes() {
      try {
        const nodeList = await fetchNetworkNodes();
        setNodes(nodeList);
      } catch (err) {
        console.error('Failed to load nodes:', err);
      }
    }
    loadNodes();
  }, []);

  const handlePlanRoute = async () => {
    if (originId === destId) {
      setError('Origin and destination cannot be identical.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await calculateRoutes(originId, destId, currentTime);
      onRouteCalculated(data);
    } catch (err) {
      setError(err.message || 'Failed to calculate routes.');
    } finally {
      setLoading(false);
    }
  };

  const activeRoute = routeResult?.routes?.[activeRouteKey];
  const summary = routeResult?.comparison_summary;

  return (
    <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ background: 'rgba(56, 189, 248, 0.15)', padding: '0.45rem', borderRadius: '8px' }}>
            <Navigation size={20} color="#38bdf8" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f3f4f6', margin: 0 }}>
              Heat-Aware Cool Route Planner
            </h3>
            <p style={{ fontSize: '0.72rem', color: '#9ca3af', margin: 0 }}>
              Physiological thermal-exposure minimization via FortyGuard microclimate data
            </p>
          </div>
        </div>
      </div>

      {/* Node Selectors */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
        <div>
          <label style={{ fontSize: '0.74rem', color: '#9ca3af', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>
            Origin (Start Point)
          </label>
          <select
            value={originId}
            onChange={(e) => setOriginId(e.target.value)}
            style={{
              width: '100%',
              backgroundColor: 'rgba(31, 41, 55, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              color: '#f3f4f6',
              padding: '0.5rem 0.65rem',
              fontSize: '0.78rem',
              outline: 'none'
            }}
          >
            {nodes.map(n => (
              <option key={`orig-${n.id}`} value={n.id}>
                {n.name} ({n.type})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ fontSize: '0.74rem', color: '#9ca3af', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>
            Destination (End Point)
          </label>
          <select
            value={destId}
            onChange={(e) => setDestId(e.target.value)}
            style={{
              width: '100%',
              backgroundColor: 'rgba(31, 41, 55, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              color: '#f3f4f6',
              padding: '0.5rem 0.65rem',
              fontSize: '0.78rem',
              outline: 'none'
            }}
          >
            {nodes.map(n => (
              <option key={`dest-${n.id}`} value={n.id}>
                {n.name} ({n.type})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Plan Route Button */}
      <button
        onClick={handlePlanRoute}
        disabled={loading}
        style={{
          width: '100%',
          backgroundColor: '#38bdf8',
          color: '#0f172a',
          fontWeight: 700,
          fontSize: '0.85rem',
          padding: '0.65rem',
          borderRadius: '8px',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          boxShadow: '0 0 16px rgba(56, 189, 248, 0.35)'
        }}
      >
        {loading ? 'Calculating Heat-Aware Paths...' : 'Plan Coolest Walking Path'}
      </button>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', padding: '0.6rem', borderRadius: '8px', color: '#fca5a5', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Route Comparison Cards */}
      {routeResult?.routes && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f3f4f6' }}>
            Multi-Objective Route Options:
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
            {['coolest', 'balanced', 'fastest'].map(key => {
              const r = routeResult.routes[key];
              if (!r) return null;
              const isSelected = activeRouteKey === key;
              return (
                <div
                  key={key}
                  onClick={() => setActiveRouteKey(key)}
                  style={{
                    backgroundColor: isSelected ? 'rgba(56, 189, 248, 0.15)' : 'rgba(31, 41, 55, 0.5)',
                    border: isSelected ? `2px solid ${r.color || '#38bdf8'}` : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '10px',
                    padding: '0.65rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem'
                  }}
                >
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: r.color }}>
                    {r.label}
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
                    {r.duration_minutes} <span style={{ fontSize: '0.7rem', fontWeight: 500, color: '#9ca3af' }}>mins</span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>
                    🌡️ {r.avg_temperature_c}°C ({r.avg_temperature_f}°F)
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#34d399' }}>
                    🌳 {r.avg_shade_pct}% Shade
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>
                    📏 {r.distance_meters}m
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Comparison Key Takeaway Callout */}
      {summary && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(56, 189, 248, 0.15) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: '10px',
          padding: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.4rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#34d399' }}>
              🌟 Heat-Aware Optimization Result
            </span>
            <span style={{
              fontSize: '0.72rem',
              fontWeight: 800,
              backgroundColor: '#10b981',
              color: '#0f172a',
              padding: '0.15rem 0.5rem',
              borderRadius: '999px'
            }}>
              -{summary.heat_reduction_pct}% Heat Exposure
            </span>
          </div>
          <p style={{ fontSize: '0.76rem', color: '#d1d5db', margin: 0, lineHeight: 1.5 }}>
            {summary.key_takeaway}
          </p>
        </div>
      )}

      {/* Turn-by-Turn Segments Accordion */}
      {activeRoute?.segments && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <button
            onClick={() => setShowSegments(!showSegments)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(31, 41, 55, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              padding: '0.45rem 0.75rem',
              borderRadius: '8px',
              color: '#d1d5db',
              fontSize: '0.75rem',
              cursor: 'pointer'
            }}
          >
            <span>Turn-by-Turn Microclimate Breakdown ({activeRoute.segments.length} legs)</span>
            {showSegments ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showSegments && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxHeight: '220px', overflowY: 'auto', paddingRight: '0.2rem' }}>
              {activeRoute.segments.map((seg, idx) => (
                <div
                  key={`seg-${idx}`}
                  style={{
                    background: 'rgba(17, 24, 39, 0.6)',
                    padding: '0.45rem 0.65rem',
                    borderRadius: '6px',
                    borderLeft: `3px solid ${seg.shade_pct > 50 ? '#10b981' : '#f97316'}`,
                    fontSize: '0.72rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.2rem'
                  }}
                >
                  <div style={{ fontWeight: 600, color: '#f3f4f6' }}>
                    {idx + 1}. {seg.street_name}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9ca3af' }}>
                    <span>{seg.distance_m}m • {seg.surface_type}</span>
                    <span>🌡️ {seg.temperature_c}°C • 🌳 {seg.shade_pct}% shade</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
