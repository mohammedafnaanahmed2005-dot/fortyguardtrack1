import React from 'react';
import { Flame, Navigation, Satellite, PlayCircle, BarChart3, ShieldAlert, Cpu, FileText, Sparkles, Radio, HeartPulse } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, stats }) {
  const navItems = [
    { id: 'heat_safety', label: 'Heat Safety', icon: HeartPulse, badge: 'Personalized' },
    { id: 'routes', label: 'Cool Routes', icon: Navigation, badge: '56% Cooler' },
    { id: 'map_view', label: 'Satellite & Infrared', icon: Satellite, badge: 'FLIR' },
    { id: 'simulation_video', label: 'Simulation Video', icon: PlayCircle, badge: 'Animated' },
    { id: 'analytics', label: 'Graphs & Analysis', icon: BarChart3, badge: 'Charts' },
    { id: 'assets', label: 'Public Asset Audit', icon: ShieldAlert, badge: 'Triage' },
    { id: 'digital_twin', label: 'Digital Twin', icon: Cpu, badge: 'Sandbox' },
    { id: 'reports', label: 'FortyGuard Data', icon: FileText, badge: '9 Reports' },
    { id: 'ai_advisor', label: 'AI Heat Advisor', icon: Sparkles, badge: 'Agent' }
  ];

  return (
    <header style={{
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      padding: '0.65rem 1.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '0.75rem'
    }}>
      {/* Brand & Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        <div style={{
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #ef4444 0%, #f97316 50%, #38bdf8 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 16px rgba(249, 115, 22, 0.45)'
        }}>
          <Flame size={22} color="#ffffff" />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f3f4f6', letterSpacing: '-0.02em' }}>
              HeatPath <span style={{ color: '#38bdf8' }}>AI</span>
            </span>
            <span style={{
              fontSize: '0.65rem',
              fontWeight: 700,
              backgroundColor: 'rgba(56, 189, 248, 0.15)',
              color: '#38bdf8',
              padding: '0.15rem 0.45rem',
              borderRadius: '999px',
              border: '1px solid rgba(56, 189, 248, 0.3)'
            }}>
              TRACK 1
            </span>
          </div>
          <p style={{ fontSize: '0.7rem', color: '#9ca3af', margin: 0 }}>
            FortyGuard Urban Thermal Intelligence • Indianapolis, IN
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.45rem 0.75rem',
                borderRadius: '8px',
                border: isActive ? '1px solid #38bdf8' : '1px solid transparent',
                backgroundColor: isActive ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                color: isActive ? '#38bdf8' : '#9ca3af',
                fontSize: '0.78rem',
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative'
              }}
            >
              <Icon size={15} />
              <span>{item.label}</span>
              {item.badge && (
                <span style={{
                  fontSize: '0.62rem',
                  padding: '0.1rem 0.35rem',
                  borderRadius: '4px',
                  backgroundColor: isActive ? 'rgba(56, 189, 248, 0.3)' : 'rgba(255, 255, 255, 0.08)',
                  color: isActive ? '#ffffff' : '#6b7280',
                  fontWeight: 600
                }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Live System Stats & FortyGuard Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          backgroundColor: 'rgba(31, 41, 55, 0.6)',
          padding: '0.35rem 0.65rem',
          borderRadius: '8px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          fontSize: '0.72rem',
          color: '#d1d5db'
        }}>
          <Radio size={13} color="#10b981" />
          <span>FortyGuard:</span>
          <strong style={{ color: '#10b981' }}>Live Synced</strong>
        </div>

        {stats && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'rgba(31, 41, 55, 0.6)',
            padding: '0.35rem 0.65rem',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            fontSize: '0.72rem'
          }}>
            <span style={{ color: '#9ca3af' }}>Avg:</span>
            <strong style={{ color: '#f87171' }}>{stats.avg_temp_c}°C</strong>
            <span style={{ color: '#4b5563' }}>|</span>
            <span style={{ color: '#9ca3af' }}>Max:</span>
            <strong style={{ color: '#ef4444' }}>{stats.max_temp_c}°C</strong>
          </div>
        )}
      </div>
    </header>
  );
}
