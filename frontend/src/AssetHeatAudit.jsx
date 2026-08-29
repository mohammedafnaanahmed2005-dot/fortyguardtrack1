import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function AssetHeatAudit({ assetAuditData, currentTime }) {
  const [filterType, setFilterType] = useState('all'); // 'all', 'bus_stop', 'playground', 'hospital', 'school'

  if (!assetAuditData || !assetAuditData.assets) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af' }}>
        Loading public asset heat audit...
      </div>
    );
  }

  const assets = assetAuditData.assets;
  const filteredAssets = filterType === 'all'
    ? assets
    : assets.filter(a => a.type === filterType);

  const getEmoji = (type) => {
    switch (type) {
      case 'bus_stop': return '🚏';
      case 'playground': return '🛝';
      case 'hospital': return '🏥';
      case 'school': return '🏫';
      default: return '🏛️';
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', padding: '0.45rem', borderRadius: '8px' }}>
            <ShieldAlert size={20} color="#ef4444" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f3f4f6', margin: 0 }}>
              Public Asset Heat Vulnerability Audit
            </h3>
            <p style={{ fontSize: '0.72rem', color: '#9ca3af', margin: 0 }}>
              Track 1 Multi-Criteria Decision Scoring: Bus Stops, Playgrounds & Schools
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', background: 'rgba(31, 41, 55, 0.7)', borderRadius: '8px', padding: '0.2rem', gap: '0.2rem' }}>
          {[
            { id: 'all', label: 'All Assets' },
            { id: 'bus_stop', label: '🚏 Bus Stops' },
            { id: 'playground', label: '🛝 Playgrounds' },
            { id: 'hospital', label: '🏥 Healthcare' },
            { id: 'school', label: '🏫 Schools' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              style={{
                background: filterType === f.id ? '#38bdf8' : 'transparent',
                color: filterType === f.id ? '#0f172a' : '#9ca3af',
                border: 'none',
                borderRadius: '6px',
                padding: '0.25rem 0.55rem',
                fontSize: '0.7rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Formula Callout Banner */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.6)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '8px',
        padding: '0.65rem 0.85rem',
        fontSize: '0.72rem',
        color: '#d1d5db',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <span>
          <strong>Decision Formula:</strong> Priority = 0.50×PeakHeat + 0.25×Duration + 0.15×ShadeDeficit + 0.10×Vulnerability
        </span>
        <span style={{ color: '#ef4444', fontWeight: 700 }}>
          {assetAuditData.critical_count} Critical Assets
        </span>
      </div>

      {/* Assets Ranked List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxHeight: '420px', overflowY: 'auto', paddingRight: '0.2rem' }}>
        {filteredAssets.map(asset => (
          <div
            key={asset.id}
            style={{
              background: 'rgba(15, 23, 42, 0.75)',
              border: `1px solid ${asset.urgency_color}40`,
              borderLeft: `4px solid ${asset.urgency_color}`,
              borderRadius: '10px',
              padding: '0.85rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.2rem' }}>{getEmoji(asset.type)}</span>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f3f4f6' }}>
                    #{asset.rank} {asset.name}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>
                    {asset.description}
                  </div>
                </div>
              </div>

              {/* Priority Score Badge */}
              <div style={{
                textAlign: 'right',
                backgroundColor: `${asset.urgency_color}20`,
                padding: '0.25rem 0.6rem',
                borderRadius: '8px',
                border: `1px solid ${asset.urgency_color}`
              }}>
                <div style={{ fontSize: '0.65rem', color: asset.urgency_color, fontWeight: 700 }}>
                  {asset.badge}
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#ffffff' }}>
                  {asset.priority_score}<span style={{ fontSize: '0.65rem', color: '#9ca3af' }}>/100</span>
                </div>
              </div>
            </div>

            {/* Metrics Chips */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.4rem', background: 'rgba(31, 41, 55, 0.4)', padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.7rem' }}>
              <div>
                <span style={{ color: '#9ca3af' }}>Ambient: </span>
                <strong style={{ color: '#f87171' }}>{asset.temperature_c}°C</strong>
              </div>
              <div>
                <span style={{ color: '#9ca3af' }}>Surface: </span>
                <strong style={{ color: '#fb923c' }}>{asset.surface_temp_c}°C</strong>
              </div>
              <div>
                <span style={{ color: '#9ca3af' }}>Shade: </span>
                <strong style={{ color: asset.current_shade_pct > 30 ? '#34d399' : '#f87171' }}>{asset.current_shade_pct}%</strong>
              </div>
              <div>
                <span style={{ color: '#9ca3af' }}>Dwell: </span>
                <strong style={{ color: '#ffffff' }}>{asset.exposure_duration_mins} min</strong>
              </div>
            </div>

            {/* Targeted Intervention Action Plan */}
            <div style={{ fontSize: '0.74rem', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <CheckCircle2 size={14} color="#38bdf8" />
              <span><strong>Action Plan:</strong> {asset.target_intervention}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
