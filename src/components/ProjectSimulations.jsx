import React, { useState } from 'react'

export function PrivAgentShieldSim() {
  const [activeStep, setActiveStep] = useState(1)
  return (
    <div className="project-sim-window">
      <div className="project-sim-header">
        <div className="project-sim-dots">
          <span className="sim-dot sim-dot--red"></span>
          <span className="sim-dot sim-dot--yellow"></span>
          <span className="sim-dot sim-dot--green"></span>
        </div>
        <div className="project-sim-title">PrivAgentShield - Multi-Agent Intercept &amp; Redaction Protocol</div>
      </div>
      <div className="project-sim-body">
        <div className="agent-flow-row">
          <div className={`agent-node ${activeStep === 0 ? 'is-highlight' : ''}`} onClick={() => setActiveStep(0)}>
            <div className="agent-node__avatar">🤖</div>
            <div className="agent-node__label">Agent Alpha</div>
            <span className="agent-node__sub">Payload Sender</span>
          </div>

          <div className="agent-flow-connector">
            <span className="agent-flow-arrow">⟶</span>
            <div className="agent-shield-pill" onClick={() => setActiveStep(1)}>
              <span className="shield-icon">🛡️</span>
              <span className="shield-text">PII Sanitization Active</span>
            </div>
            <span className="agent-flow-arrow">⟶</span>
          </div>

          <div className={`agent-node ${activeStep === 2 ? 'is-highlight' : ''}`} onClick={() => setActiveStep(2)}>
            <div className="agent-node__avatar">🤖</div>
            <div className="agent-node__label">Agent Beta</div>
            <span className="agent-node__sub">Privileged Target</span>
          </div>
        </div>

        <div className="agent-status-badges">
          <span className="agent-badge agent-badge--green">
            <span className="badge-dot"></span> Token Entropy: OK
          </span>
          <span className="agent-badge agent-badge--red">
            [REDACTED: SENSITIVE_TOKEN]
          </span>
          <span className="agent-badge agent-badge--green">
            0 Leakage Verified (1.66 ms)
          </span>
        </div>
        <div className="project-sim-footer">
          Springer Nature ICMMDU 2026 (Paper ID: 190) &bull; Non-Compensatory Minimax Lattice Dominance
        </div>
      </div>
    </div>
  )
}

export function UrbanPulseSim() {
  const [selectedLang, setSelectedLang] = useState('English')
  return (
    <div className="project-sim-window">
      <div className="project-sim-header">
        <div className="project-sim-dots">
          <span className="sim-dot sim-dot--red"></span>
          <span className="sim-dot sim-dot--yellow"></span>
          <span className="sim-dot sim-dot--green"></span>
        </div>
        <div className="project-sim-title">UrbanPulse AI - Accessible Navigation &amp; Environmental Intelligence</div>
      </div>
      <div className="project-sim-body">
        <div className="urban-kpis-row">
          <div className="urban-kpi-card">
            <span className="urban-kpi-label">Thermal Comfort</span>
            <span className="urban-kpi-val urban-kpi-val--green">28.4°C &bull; Safe Zone</span>
          </div>
          <div className="urban-kpi-card">
            <span className="urban-kpi-label">Air Quality Index</span>
            <span className="urban-kpi-val urban-kpi-val--gold">AQI 42 &bull; Good</span>
          </div>
        </div>

        <div className="urban-voice-bar">
          <span className="urban-voice-icon">🎙️</span>
          <span className="urban-voice-text">Voice Talkback: 15 Indian &amp; Global Languages</span>
          <div className="urban-voice-waves">
            <span className="wave-bar"></span>
            <span className="wave-bar"></span>
            <span className="wave-bar"></span>
            <span className="wave-bar"></span>
          </div>
        </div>

        <div className="project-sim-footer">
          &bull; Supabase RLS Synced &bull; Groq Llama 3.1 &bull; 14-Factor Route Optimization
        </div>
      </div>
    </div>
  )
}

export function WorldMonitorSim() {
  return (
    <div className="project-sim-window">
      <div className="project-sim-header">
        <div className="project-sim-dots">
          <span className="sim-dot sim-dot--red"></span>
          <span className="sim-dot sim-dot--yellow"></span>
          <span className="sim-dot sim-dot--green"></span>
        </div>
        <div className="project-sim-title">WorldMonitor - Cybersecurity &amp; Vulnerability Correlation Engine</div>
      </div>
      <div className="project-sim-body">
        <div className="security-engines-grid">
          <div className="engine-cell">
            <span className="engine-status engine-status--ok">✓</span>
            <span className="engine-name">BOLA / IDOR Engine</span>
            <span className="engine-res">Zero Exposure</span>
          </div>
          <div className="engine-cell">
            <span className="engine-status engine-status--ok">✓</span>
            <span className="engine-name">Semgrep AST SAST</span>
            <span className="engine-res">Clean Audit</span>
          </div>
          <div className="engine-cell">
            <span className="engine-status engine-status--ok">✓</span>
            <span className="engine-name">Real-time WebSocket</span>
            <span className="engine-res">Streaming 60fps</span>
          </div>
        </div>
        <div className="project-sim-footer">
          Smart India Hackathon (SIH 2026) Nominated &bull; SHA-256 Tamper-Proof Audit Chain
        </div>
      </div>
    </div>
  )
}

export function DvrNvrSim() {
  return (
    <div className="project-sim-window">
      <div className="project-sim-header">
        <div className="project-sim-dots">
          <span className="sim-dot sim-dot--red"></span>
          <span className="sim-dot sim-dot--yellow"></span>
          <span className="sim-dot sim-dot--green"></span>
        </div>
        <div className="project-sim-title">DVR/NVR Forensics - Physical Disk Video Stream Carving Protocol</div>
      </div>
      <div className="project-sim-body">
        <div className="forensic-block-stream">
          <div className="forensic-row">
            <span className="forensic-tag">DHFS / WFS / RSFS</span>
            <span className="forensic-status">Sector Mapping: Active (Block 0x4F20..0x7E10)</span>
          </div>
          <div className="carve-progress-track">
            <div className="carve-progress-fill" style={{ width: '92%' }}></div>
          </div>
          <div className="forensic-meta-row">
            <span>Recovered Streams: 18 H.264 / H.265 Clips</span>
            <span className="forensic-hash">SHA-256: e8b9...7f1a [VERIFIED]</span>
          </div>
        </div>
        <div className="project-sim-footer">
          Smart India Hackathon (SIH26150) &bull; ISO/IEC 27037 Digital Evidence Standard
        </div>
      </div>
    </div>
  )
}

export function BlinkitAnalyticsSim() {
  const [activeDay, setActiveDay] = useState('Fri')
  const days = [
    { day: 'Mon', height: 45, isHighlight: false },
    { day: 'Tue', height: 60, isHighlight: false },
    { day: 'Wed', height: 35, isHighlight: false },
    { day: 'Thu', height: 85, isHighlight: false },
    { day: 'Fri', height: 50, isHighlight: true },
    { day: 'Sat', height: 70, isHighlight: false },
    { day: 'Sun', height: 40, isHighlight: false }
  ]

  return (
    <div className="project-sim-window">
      <div className="project-sim-header">
        <div className="project-sim-dots">
          <span className="sim-dot sim-dot--red"></span>
          <span className="sim-dot sim-dot--yellow"></span>
          <span className="sim-dot sim-dot--green"></span>
        </div>
        <div className="project-sim-title">Blinkit Grocery Analytics - Power BI Retail Intelligence</div>
      </div>
      <div className="project-sim-body">
        <div className="urban-kpis-row">
          <div className="urban-kpi-card">
            <span className="urban-kpi-label">Cumulative Sales Volume</span>
            <span className="urban-kpi-val urban-kpi-val--green">$1.20M (₹12.01 Lakhs)</span>
          </div>
          <div className="urban-kpi-card">
            <span className="urban-kpi-label">Customer Satisfaction</span>
            <span className="urban-kpi-val urban-kpi-val--gold">3.92 ★ (1,559 SKUs)</span>
          </div>
        </div>

        {/* Minimalist Bar Chart matching Reference Design 14.00.59 (1) */}
        <div className="sim-bar-chart">
          {days.map((item) => (
            <div
              key={item.day}
              className={`sim-bar-col ${item.day === activeDay ? 'is-selected' : ''}`}
              onClick={() => setActiveDay(item.day)}
            >
              <div className="sim-bar-tube">
                <div
                  className={`sim-bar-fill ${item.isHighlight ? 'sim-bar-fill--gold' : 'sim-bar-fill--green'}`}
                  style={{ height: `${item.height}%` }}
                ></div>
              </div>
              <span className="sim-bar-day">{item.day}</span>
            </div>
          ))}
        </div>

        <div className="project-sim-footer">
          &bull; Power BI DAX Modeling &bull; Tier 1–3 Outlets &bull; Inventory Optimization
        </div>
      </div>
    </div>
  )
}

