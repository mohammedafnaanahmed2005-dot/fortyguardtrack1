import React, { useState } from 'react';
import { askAIAgent } from './api';
import { Sparkles, Send, Bot, Activity } from 'lucide-react';

export default function AIAgentAdvisor({ currentTime, selectedRoute, currentAssetAudit }) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'agent',
      text: "Hello! I am your **HeatPath AI Planning Advisor**. I can explain route trade-offs, public asset triage priority rankings, and thermodynamic cooling physics grounded in FortyGuard's 9 Indianapolis reports. What would you like to explore?"
    }
  ]);
  const [loading, setLoading] = useState(false);

  const samplePrompts = [
    "Why is the Coolest Route recommended over the fastest route?",
    "Which public bus stops need immediate shade intervention?",
    "How much does a 35% tree canopy reduce road surface temperature?",
    "Explain the 2.5-hour thermal lag in Indianapolis."
  ];

  const handleSend = async (textToSend) => {
    const q = textToSend || query;
    if (!q.trim()) return;

    const userMsg = { sender: 'user', text: q };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);

    try {
      const context = {
        time: currentTime,
        route: selectedRoute,
        assets: currentAssetAudit
      };
      const res = await askAIAgent(q, context);
      setMessages(prev => [...prev, { sender: 'agent', text: res.answer }]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { sender: 'agent', text: 'Error contacting AI agent service. Please try again.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', height: '100%', minHeight: '480px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <div style={{ background: 'linear-gradient(135deg, #38bdf8 0%, #a855f7 100%)', padding: '0.45rem', borderRadius: '8px' }}>
          <Sparkles size={20} color="#ffffff" />
        </div>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f3f4f6', margin: 0 }}>
            Explainable AI Heat Planning Advisor
          </h3>
          <p style={{ fontSize: '0.72rem', color: '#9ca3af', margin: 0 }}>
            Natural language reasoning powered by FortyGuard intelligence and microclimate physics
          </p>
        </div>
      </div>

      {/* Suggested Quick Prompts */}
      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
        {samplePrompts.map((p, idx) => (
          <button
            key={`prompt-${idx}`}
            onClick={() => handleSend(p)}
            style={{
              background: 'rgba(31, 41, 55, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: '#38bdf8',
              padding: '0.2rem 0.5rem',
              borderRadius: '6px',
              fontSize: '0.68rem',
              cursor: 'pointer',
              textAlign: 'left'
            }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Messages Box */}
      <div style={{
        flex: 1,
        minHeight: '260px',
        maxHeight: '340px',
        overflowY: 'auto',
        background: 'rgba(15, 23, 42, 0.6)',
        borderRadius: '10px',
        padding: '0.85rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.65rem'
      }}>
        {messages.map((m, idx) => (
          <div
            key={`msg-${idx}`}
            style={{
              display: 'flex',
              gap: '0.5rem',
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '90%'
            }}
          >
            {m.sender === 'agent' && (
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '6px',
                background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Bot size={14} color="#ffffff" />
              </div>
            )}
            <div style={{
              background: m.sender === 'user' ? '#38bdf8' : 'rgba(31, 41, 55, 0.8)',
              color: m.sender === 'user' ? '#0f172a' : '#f3f4f6',
              padding: '0.55rem 0.8rem',
              borderRadius: '8px',
              fontSize: '0.74rem',
              lineHeight: 1.5,
              whiteSpace: 'pre-line'
            }}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', color: '#9ca3af', fontSize: '0.72rem' }}>
            <Activity size={14} style={{ animation: 'spin 1s linear infinite' }} />
            <span>AI advisor is synthesizing FortyGuard data...</span>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about cool routes, bus stop triage, or thermal lag..."
          style={{
            flex: 1,
            backgroundColor: 'rgba(31, 41, 55, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '8px',
            color: '#f3f4f6',
            padding: '0.5rem 0.75rem',
            fontSize: '0.76rem',
            outline: 'none'
          }}
        />
        <button
          onClick={() => handleSend()}
          disabled={loading}
          style={{
            backgroundColor: '#38bdf8',
            color: '#0f172a',
            border: 'none',
            borderRadius: '8px',
            padding: '0.5rem 0.85rem',
            cursor: 'pointer',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}
