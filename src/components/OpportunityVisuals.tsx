import React from 'react';
import { ALL_PILLARS, classifyProspectQuadrant, PILLAR_META } from '../config/constants';
import type { Prospect, ScoreBreakdown } from '../types';

export const PillarRadarChart: React.FC<{
  breakdown: ScoreBreakdown | null;
  size?: number;
}> = ({ breakdown, size = 300 }) => {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.34;
  const count = ALL_PILLARS.length;

  const angleFor = (idx: number) => (Math.PI * 2 * idx) / count - Math.PI / 2;
  const pointAt = (idx: number, ratio: number) => {
    const a = angleFor(idx);
    return {
      x: cx + Math.cos(a) * radius * ratio,
      y: cy + Math.sin(a) * radius * ratio,
    };
  };

  const scores = breakdown?.pillarScores;
  const polygonPoints = ALL_PILLARS.map((pillar, i) => {
    const val = scores ? Math.min(100, Math.max(0, Number(scores[pillar]) || 0)) : 0;
    const p = pointAt(i, val / 100);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      style={{ width: '100%', maxWidth: size, height: 'auto', display: 'block', margin: '0 auto' }}
      role="img"
      aria-label="8-Pillar Opportunity Fit Radar Chart"
    >
      {/* Concentric reference octagons */}
      {[0.25, 0.5, 0.75, 1].map((ring) => {
        const pts = ALL_PILLARS.map((_, i) => {
          const p = pointAt(i, ring);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(' ');
        return (
          <polygon
            key={ring}
            points={pts}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={ring === 1 ? 1.5 : 1}
          />
        );
      })}

      {/* Axis spokes & labels */}
      {ALL_PILLARS.map((pillar, i) => {
        const end = pointAt(i, 1);
        const labelPt = pointAt(i, 1.24);
        const meta = PILLAR_META[pillar];
        const scoreVal = scores ? Math.round(Number(scores[pillar]) || 0) : 0;
        return (
          <g key={pillar}>
            <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="#cbd5e1" strokeWidth={1} />
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="10"
              fontWeight="600"
              fill="#334155"
            >
              {meta.shortLabel} ({scoreVal})
            </text>
          </g>
        );
      })}

      {/* Data polygon */}
      <polygon
        points={polygonPoints}
        fill="rgba(37, 99, 235, 0.22)"
        stroke="#2563eb"
        strokeWidth={2.2}
      />

      {ALL_PILLARS.map((pillar, i) => {
        const val = scores ? Math.min(100, Math.max(0, Number(scores[pillar]) || 0)) : 0;
        const pt = pointAt(i, val / 100);
        return <circle key={pillar} cx={pt.x} cy={pt.y} r={3.5} fill="#1e3a8a" />;
      })}
    </svg>
  );
};

export const ScoreExplainabilityWaterfall: React.FC<{
  fitScore: number;
  confidenceScore: number;
  breakdown: ScoreBreakdown | null;
}> = ({ fitScore, confidenceScore, breakdown }) => {
  if (!breakdown || !breakdown.pillarScores) {
    return (
      <div className="info-banner text-sm">
        Run a website scan or add findings to compute the explainable 8-pillar score breakdown.
      </div>
    );
  }

  const conf = breakdown.confidenceDetails;

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <strong>Opportunity Fit Breakdown</strong>
          <span className="mono badge badge-observation">{fitScore}/100</span>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {ALL_PILLARS.map((pillar) => {
              const raw = Math.round(breakdown.pillarScores[pillar] || 0);
              const weight = breakdown.weights?.[pillar] || 0;
              const contrib = breakdown.weightedContributions?.[pillar] || 0;
              return (
                <div
                  key={pillar}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto auto',
                    gap: '0.6rem',
                    alignItems: 'center',
                    fontSize: '0.84rem',
                  }}
                >
                  <span>{PILLAR_META[pillar].label}</span>
                  <span className="text-xs text-muted mono">
                    {raw} × {weight}%
                  </span>
                  <strong className="mono" style={{ minWidth: 46, textAlign: 'right' }}>
                    +{contrib.toFixed(1)}
                  </strong>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <strong>Evidence Confidence Breakdown</strong>
          <span className="mono badge badge-verified">{confidenceScore}/100</span>
        </div>
        <div className="card-body">
          {conf ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.86rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Verified / Validated Findings ({conf.verifiedOrValidatedCount}/{conf.totalActiveFindings})</span>
                <strong className="mono">+{conf.verificationRatioPts} pts</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Independent Source Diversity</span>
                <strong className="mono">+{conf.sourceDiversityPts} pts</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Scan Freshness Bonus</span>
                <strong className="mono">+{conf.freshnessPts} pts</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Baseline Structural Evidence</span>
                <strong className="mono">+10 pts</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--amber-700)' }}>
                <span>Unvalidated Assumptions ({conf.unvalidatedAssumptionsCount})</span>
                <strong className="mono">-{conf.assumptionPenalty} pts</strong>
              </div>
              {conf.unvalidatedAssumptionsCount > 0 && (
                <div className="info-banner text-xs" style={{ marginTop: '0.4rem', marginBottom: 0 }}>
                  Validate the {conf.unvalidatedAssumptionsCount} unvalidated assumption(s) to raise
                  Evidence Confidence before sending a commercial pitch.
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted">No confidence telemetry recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export const ProspectQuadrantMatrix: React.FC<{
  prospects: Prospect[];
  selectedId?: string;
  onSelectProspect: (prospectId: string) => void;
}> = ({ prospects, selectedId, onSelectProspect }) => {
  const width = 520;
  const height = 300;
  const padL = 44;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xPos = (conf: number) => padL + (Math.min(100, Math.max(0, conf)) / 100) * plotW;
  const yPos = (fit: number) => padT + plotH - (Math.min(100, Math.max(0, fit)) / 100) * plotH;

  const splitX = xPos(65);
  const splitY = yPos(60);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <strong>2×2 Prospect Prioritisation Matrix</strong>
          <div className="text-xs text-muted">
            Opportunity Fit (vertical) vs Evidence Confidence (horizontal) — click any point to inspect
          </div>
        </div>
      </div>
      <div className="card-body">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Prospect Prioritisation 2x2 Matrix"
        >
          {/* Quadrant fills */}
          <rect x={padL} y={padT} width={splitX - padL} height={splitY - padT} fill="#fffbeb" />
          <rect x={splitX} y={padT} width={padL + plotW - splitX} height={splitY - padT} fill="#ecfdf5" />
          <rect x={padL} y={splitY} width={splitX - padL} height={padT + plotH - splitY} fill="#f8fafc" />
          <rect x={splitX} y={splitY} width={padL + plotW - splitX} height={padT + plotH - splitY} fill="#eff6ff" />

          {/* Quadrant labels */}
          <text x={padL + 8} y={padT + 16} fontSize="10" fontWeight="700" fill="#92400e">
            VALIDATE FIRST
          </text>
          <text x={splitX + 8} y={padT + 16} fontSize="10" fontWeight="700" fill="#065f46">
            READY TO PITCH
          </text>
          <text x={padL + 8} y={splitY + 16} fontSize="10" fontWeight="700" fill="#64748b">
            NEEDS RESEARCH
          </text>
          <text x={splitX + 8} y={splitY + 16} fontSize="10" fontWeight="700" fill="#1e40af">
            MONITOR / NURTURE
          </text>

          {/* Threshold lines */}
          <line x1={splitX} y1={padT} x2={splitX} y2={padT + plotH} stroke="#94a3b8" strokeDasharray="4 4" />
          <line x1={padL} y1={splitY} x2={padL + plotW} y2={splitY} stroke="#94a3b8" strokeDasharray="4 4" />
          <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#cbd5e1" />

          {/* Axis Labels */}
          <text x={padL + plotW / 2} y={height - 8} textAnchor="middle" fontSize="10" fill="#475569">
            Evidence Confidence Score (0–100)
          </text>
          <text
            x={14}
            y={padT + plotH / 2}
            textAnchor="middle"
            fontSize="10"
            fill="#475569"
            transform={`rotate(-90 14 ${padT + plotH / 2})`}
          >
            Opportunity Fit Score
          </text>

          {/* Prospect dots */}
          {prospects.map((p) => {
            const cx = xPos(p.evidence_confidence_score);
            const cy = yPos(p.opportunity_fit_score);
            const quad = classifyProspectQuadrant(p.opportunity_fit_score, p.evidence_confidence_score);
            const isSelected = p.prospect_id === selectedId;
            const fill =
              quad.key === 'READY_TO_PITCH'
                ? '#059669'
                : quad.key === 'VALIDATE_FIRST'
                ? '#d97706'
                : quad.key === 'NURTURE'
                ? '#2563eb'
                : '#64748b';
            return (
              <g
                key={p.prospect_id}
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectProspect(p.prospect_id)}
              >
                <title>{`${p.company_name} — Fit: ${p.opportunity_fit_score}, Confidence: ${p.evidence_confidence_score} (${quad.label})`}</title>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 7.5 : 5.5}
                  fill={fill}
                  stroke={isSelected ? '#0f172a' : '#ffffff'}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
