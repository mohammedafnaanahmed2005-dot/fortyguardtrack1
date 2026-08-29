import React, { useState, useEffect } from 'react';
import { fetchFortyGuardReports } from './api';
import { FileText } from 'lucide-react';

export default function ReportsIntelligence() {
  const [reportsData, setReportsData] = useState(null);
  const [selectedReportId, setSelectedReportId] = useState('FG-IND-001');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReports() {
      try {
        const data = await fetchFortyGuardReports();
        setReportsData(data);
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, []);

  if (loading || !reportsData) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af' }}>
        Loading FortyGuard Heat Intelligence Reports...
      </div>
    );
  }

  const reports = reportsData.reports || [];
  const selectedReport = reports.find(r => r.id === selectedReportId) || reports[0];

  return (
    <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <div style={{ background: 'rgba(56, 189, 248, 0.15)', padding: '0.45rem', borderRadius: '8px' }}>
          <FileText size={20} color="#38bdf8" />
        </div>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f3f4f6', margin: 0 }}>
            FortyGuard Heat Intelligence Reports Database
          </h3>
          <p style={{ fontSize: '0.72rem', color: '#9ca3af', margin: 0 }}>
            Synthesized empirical records from all 9 Indianapolis thermal study zones
          </p>
        </div>
      </div>

      {/* Report Selector Pills */}
      <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', paddingBottom: '0.35rem' }}>
        {reports.map(rep => (
          <button
            key={rep.id}
            onClick={() => setSelectedReportId(rep.id)}
            style={{
              background: selectedReportId === rep.id ? '#38bdf8' : 'rgba(31, 41, 55, 0.6)',
              color: selectedReportId === rep.id ? '#0f172a' : '#9ca3af',
              border: selectedReportId === rep.id ? '1px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '6px',
              padding: '0.35rem 0.65rem',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {rep.id}: {rep.name.split('(')[0].trim()}
          </button>
        ))}
      </div>

      {/* Selected Report Detail Card */}
      {selectedReport && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '10px',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem'
        }}>
          <div>
            <div style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 700 }}>
              {selectedReport.id} • {selectedReport.land_cover}
            </div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f3f4f6', margin: '0.2rem 0' }}>
              {selectedReport.name}
            </h4>
            <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>
              GPS: {selectedReport.location.lat}, {selectedReport.location.lng} • Köppen: Cfa/Dfb Humid Continental
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', background: 'rgba(31, 41, 55, 0.4)', padding: '0.6rem', borderRadius: '8px', fontSize: '0.72rem' }}>
            <div>
              <div style={{ color: '#9ca3af' }}>Peak Ambient</div>
              <strong style={{ fontSize: '1rem', color: '#f87171' }}>{selectedReport.peak_daytime_temp_c}°C</strong>
            </div>
            <div>
              <div style={{ color: '#9ca3af' }}>Peak Surface</div>
              <strong style={{ fontSize: '1rem', color: '#fb923c' }}>{selectedReport.peak_surface_temp_c}°C</strong>
            </div>
            <div>
              <div style={{ color: '#9ca3af' }}>Canopy Shade</div>
              <strong style={{ fontSize: '1rem', color: '#34d399' }}>{selectedReport.canopy_cover_pct}%</strong>
            </div>
            <div>
              <div style={{ color: '#9ca3af' }}>Sky View (SVF)</div>
              <strong style={{ fontSize: '1rem', color: '#38bdf8' }}>{selectedReport.sky_view_factor}</strong>
            </div>
          </div>

          {/* Dominant Surface Materials */}
          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#d1d5db', marginBottom: '0.3rem' }}>
              Dominant Urban Materials:
            </div>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {selectedReport.dominant_materials.map((m, idx) => (
                <span
                  key={`mat-${idx}`}
                  style={{
                    background: 'rgba(56, 189, 248, 0.12)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    color: '#bae6fd',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '6px',
                    fontSize: '0.7rem'
                  }}
                >
                  {m}
                </span>
              ))}
            </div>
          </div>

          {/* Risk Factors */}
          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#fca5a5', marginBottom: '0.3rem' }}>
              Microclimate Heat Drivers:
            </div>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.72rem', color: '#d1d5db', lineHeight: 1.5 }}>
              {selectedReport.key_risk_factors.map((rf, idx) => (
                <li key={`rf-${idx}`}>{rf}</li>
              ))}
            </ul>
          </div>

          {/* Recommended Interventions */}
          <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '0.65rem' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#34d399', marginBottom: '0.3rem' }}>
              Recommended Urban Interventions:
            </div>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.72rem', color: '#d1d5db', lineHeight: 1.5 }}>
              {selectedReport.recommended_interventions.map((ri, idx) => (
                <li key={`ri-${idx}`}>{ri}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
