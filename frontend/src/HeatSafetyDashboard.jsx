import React, { useEffect, useState } from 'react';
import { AlertTriangle, Droplets, ShieldCheck, Route, RefreshCw } from 'lucide-react';
import { calculateCoolingPath, calculatePersonalizedRisk, fetchHeatStatus, fetchNetworkNodes, fetchRecommendations } from './api';

const profiles = [
  [2, '👶 0–3'], [10, '🧒 4–15'], [18, '🧑 16–22'], [35, '👨 23–50'], [65, '👴 51–100'],
];

const fieldStyle = { width: '100%', background: 'rgba(31,41,55,.85)', color: '#f3f4f6', border: '1px solid rgba(255,255,255,.15)', borderRadius: 8, padding: '.5rem' };

export default function HeatSafetyDashboard({ currentTime, onCoolingPath }) {
  const [age, setAge] = useState(10); const [workerMode, setWorkerMode] = useState(false);
  const [workIntensity, setWorkIntensity] = useState('moderate'); const [exposure, setExposure] = useState(30);
  const [risk, setRisk] = useState(null); const [status, setStatus] = useState(null); const [plan, setPlan] = useState(null);
  const [nodes, setNodes] = useState([]); const [originId, setOriginId] = useState('N_CARSON_TRANSIT'); const [destinationId, setDestinationId] = useState('N_ESKENAZI_HEALTH');
  const [loading, setLoading] = useState(false); const [error, setError] = useState(null);
  const load = async () => {
    try { const [nextRisk, nextStatus, nextPlan] = await Promise.all([calculatePersonalizedRisk({ age, exposure_minutes: exposure, worker_mode: workerMode, work_intensity: workIntensity, departure_time: currentTime }), fetchHeatStatus(), fetchRecommendations(age, workerMode, workIntensity)]); setRisk(nextRisk); setStatus(nextStatus); setPlan(nextPlan); setError(null); } catch { setError('Live heat data temporarily unavailable. Please retry shortly.'); }
  };
  useEffect(() => { fetchNetworkNodes().then(setNodes).catch(() => {}); }, []);
  useEffect(() => {
    load();
    // Recalculate the visible safety guidance with the platform's two-hour data cadence.
    const refreshTimer = window.setInterval(load, 7200 * 1000);
    return () => window.clearInterval(refreshTimer);
  }, [age, workerMode, workIntensity, exposure, currentTime]);
  const makePath = async () => { setLoading(true); try { const data = await calculateCoolingPath({ age, exposure_minutes: exposure, worker_mode: workerMode, work_intensity: workIntensity, departure_time: currentTime, origin_id: originId, destination_id: destinationId, max_acceptable_risk: risk?.risk_score || 75 }); setRisk(data.personalized_risk); onCoolingPath(data); } catch (err) { setError(err.message || 'Could not calculate a cooling path.'); } finally { setLoading(false); } };
  const minutesToNext = status ? Math.max(0, Math.round((new Date(status.next_update) - new Date()) / 60000)) : null;
  return <div className="glass-panel" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '.9rem' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.6rem' }}><div><h3 style={{ margin: 0, color: '#f8fafc' }}>Personalized Heat Safety</h3><p style={{ color: '#94a3b8', fontSize: '.73rem', margin: '.2rem 0 0' }}>Age-aware risk, worker safety, and cooling paths</p></div><ShieldCheck color="#38bdf8" /></div>
    <div><label style={{ color: '#cbd5e1', fontSize: '.75rem' }}>Heat Safety Profile</label><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '.35rem', marginTop: '.35rem' }}>{profiles.map(([value, label]) => <button key={value} onClick={() => setAge(value)} style={{ border: age === value ? '1px solid #38bdf8' : '1px solid transparent', background: age === value ? 'rgba(56,189,248,.18)' : 'rgba(31,41,55,.7)', color: '#e2e8f0', borderRadius: 6, padding: '.35rem', fontSize: '.7rem', cursor: 'pointer' }}>{label}</button>)}<button onClick={() => setWorkerMode(!workerMode)} style={{ border: workerMode ? '1px solid #f97316' : '1px solid transparent', background: workerMode ? 'rgba(249,115,22,.18)' : 'rgba(31,41,55,.7)', color: '#e2e8f0', borderRadius: 6, padding: '.35rem', fontSize: '.7rem', cursor: 'pointer' }}>👷 Worker</button></div></div>
    <div style={{ display: 'grid', gridTemplateColumns: workerMode ? '1fr 1fr' : '1fr', gap: '.5rem' }}><label style={{ color: '#cbd5e1', fontSize: '.72rem' }}>Exposure minutes<input type="number" min="0" max="720" value={exposure} onChange={e => setExposure(Number(e.target.value))} style={{ ...fieldStyle, marginTop: '.25rem' }} /></label>{workerMode && <label style={{ color: '#cbd5e1', fontSize: '.72rem' }}>Work intensity<select value={workIntensity} onChange={e => setWorkIntensity(e.target.value)} style={{ ...fieldStyle, marginTop: '.25rem' }}><option>light</option><option>moderate</option><option>heavy</option></select></label>}</div>
    {risk && <div style={{ background: `${risk.risk_color}22`, borderLeft: `4px solid ${risk.risk_color}`, borderRadius: 8, padding: '.75rem' }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><strong style={{ color: risk.risk_color }}>{risk.risk_level} · {risk.risk_score}/100</strong><span style={{ color: '#cbd5e1', fontSize: '.72rem' }}>{risk.age_profile}</span></div><p style={{ color: '#e2e8f0', fontSize: '.78rem', margin: '.45rem 0' }}>{risk.recommended_action}</p><div style={{ color: '#cbd5e1', fontSize: '.7rem' }}><Droplets size={13} style={{ verticalAlign: 'middle' }} /> {risk.hydration_reminder ? 'Hydration reminder active.' : 'No extra hydration alert.'}</div></div>}
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem' }}><select value={originId} onChange={e => setOriginId(e.target.value)} style={fieldStyle}>{nodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}</select><select value={destinationId} onChange={e => setDestinationId(e.target.value)} style={fieldStyle}>{nodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}</select></div>
    <button onClick={makePath} disabled={loading} style={{ background: '#10b981', color: '#052e25', border: 0, borderRadius: 8, padding: '.65rem', fontWeight: 800, cursor: 'pointer' }}><Route size={15} style={{ verticalAlign: 'middle' }} /> {loading ? 'Calculating…' : 'Generate Personalized Cooling Path'}</button>
    {error && <div style={{ color: '#fca5a5', fontSize: '.73rem' }}><AlertTriangle size={14} /> {error}</div>}
    {status && <div style={{ color: '#94a3b8', fontSize: '.7rem' }}><RefreshCw size={12} style={{ verticalAlign: 'middle' }} /> Using last available data · Next refresh approximately {minutesToNext} minutes.</div>}
    {plan && <details><summary style={{ color: '#38bdf8', cursor: 'pointer', fontSize: '.78rem', fontWeight: 700 }}>Daily Heat Planner</summary><div style={{ marginTop: '.5rem', display: 'grid', gap: '.35rem' }}>{plan.periods.map(p => <div key={p.period} style={{ fontSize: '.7rem', background: 'rgba(31,41,55,.5)', borderRadius: 6, padding: '.4rem', color: '#cbd5e1' }}><strong>{p.period}: {p.expected_risk}</strong><br />{p.recommended_activity}</div>)}</div></details>}
    <p style={{ color: '#64748b', fontSize: '.63rem', margin: 0 }}>General heat-safety information only; not medical diagnosis or treatment.</p>
  </div>;
}
