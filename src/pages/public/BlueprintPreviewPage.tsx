import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, FileText, Target } from 'lucide-react';
import { api } from '../../services/api';
import { ErrorBanner, LoadingState, ShareBar } from '../../components/UI';
import type { BlueprintInitiative, BlueprintKpi, BlueprintRoadmap } from '../../types';

interface PreviewData {
  blueprint_id: string;
  company_name: string;
  industry: string;
  title: string;
  executive_summary: string;
  initiatives_json: string;
  roadmap_30_60_90_json: string;
  kpis_json: string;
  approved_at: string;
}

export const BlueprintPreviewPage: React.FC<{
  shareToken: string;
  onNavigate: (route: string) => void;
}> = ({ shareToken, onNavigate }) => {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [preview, setPreview] = useState<PreviewData | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await api.getBlueprintPreview(shareToken);
        if (mounted) setPreview(res);
      } catch (err) {
        if (mounted) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load shared Growth Blueprint.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [shareToken]);

  if (loading) {
    return (
      <div className="container section">
        <LoadingState label="Loading approved Growth Blueprint preview..." />
      </div>
    );
  }

  if (errorMsg || !preview) {
    return (
      <div className="container section" style={{ maxWidth: 680 }}>
        <ErrorBanner message={errorMsg || 'Blueprint preview not found.'} />
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('/how-it-works')}>
          Request Your Own Growth Audit
        </button>
      </div>
    );
  }

  let initiatives: BlueprintInitiative[] = [];
  let roadmap: BlueprintRoadmap = { day30: [], day60: [], day90: [] };
  let kpis: BlueprintKpi[] = [];
  try { initiatives = JSON.parse(preview.initiatives_json || '[]'); } catch { /* safe */ }
  try { roadmap = JSON.parse(preview.roadmap_30_60_90_json || '{}'); } catch { /* safe */ }
  try { kpis = JSON.parse(preview.kpis_json || '[]'); } catch { /* safe */ }

  return (
    <div className="container section" style={{ maxWidth: 1020 }}>
      <div className="card card-body" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="badge badge-verified" style={{ marginBottom: '0.5rem' }}>
              <CheckCircle2 size={12} /> Human-Approved Growth Blueprint Preview
            </span>
            <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)' }}>{preview.title}</h1>
            <div className="text-sm text-muted">
              Prepared for <strong>{preview.company_name}</strong> ({preview.industry}) • Approved{' '}
              {preview.approved_at ? preview.approved_at.slice(0, 10) : 'Recently'}
            </div>
          </div>
          <ShareBar title={preview.title} />
        </div>

        <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '1.25rem 0' }} />

        <h3>Executive Summary</h3>
        <p className="text-muted" style={{ marginBottom: 0 }}>
          {preview.executive_summary}
        </p>
      </div>

      {/* Prioritised Initiatives */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Target size={18} color="var(--brand-600)" />
            <h3 style={{ margin: 0 }}>Recommended Growth Initiatives</h3>
          </div>
        </div>
        <div className="card-body grid-2">
          {initiatives.map((init, idx) => (
            <div key={idx} className="card card-body" style={{ background: 'var(--surface-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                <span className="badge badge-observation">{init.pillar.replace(/_/g, ' ')}</span>
                <span className="badge badge-neutral">
                  Impact: {init.impact} • Effort: {init.effort}
                </span>
              </div>
              <h4 style={{ fontSize: '1rem' }}>{init.title}</h4>
              <p className="text-xs text-muted" style={{ marginBottom: init.requires_validation ? '0.4rem' : 0 }}>
                {init.rationale}
              </p>
              {init.requires_validation && (
                <span className="badge badge-assumption">Validation recommended on kickoff call</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 30/60/90 Roadmap */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} color="var(--emerald-600)" />
            <h3 style={{ margin: 0 }}>30 / 60 / 90-Day Execution Roadmap</h3>
          </div>
        </div>
        <div className="card-body grid-3">
          {[
            { key: 'day30' as const, label: 'Days 1–30: Validate & Quick Wins' },
            { key: 'day60' as const, label: 'Days 31–60: Systems & Automation' },
            { key: 'day90' as const, label: 'Days 61–90: Scale & Governance' },
          ].map((phase) => (
            <div key={phase.key} className="card card-body" style={{ background: 'var(--surface-subtle)' }}>
              <h4 style={{ fontSize: '0.96rem', color: 'var(--brand-900)' }}>{phase.label}</h4>
              <ul style={{ paddingLeft: '1.1rem', margin: '0.5rem 0 0', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {(roadmap[phase.key] || []).map((step, i) => (
                  <li key={i} className="text-xs">
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* KPIs */}
      {kpis.length > 0 && (
        <div className="card" style={{ marginBottom: '1.75rem' }}>
          <div className="card-header">
            <h3 style={{ margin: 0 }}>Target Performance Indicators (KPIs)</h3>
          </div>
          <div className="card-body">
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Pillar</th>
                    <th>Baseline Note</th>
                    <th>90-Day Direction</th>
                  </tr>
                </thead>
                <tbody>
                  {kpis.map((k, idx) => (
                    <tr key={idx}>
                      <td><strong>{k.metric}</strong></td>
                      <td><span className="badge badge-neutral">{k.pillar}</span></td>
                      <td className="text-xs text-muted">{k.baseline_note}</td>
                      <td className="text-xs">{k.target_90d}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <div className="info-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <span className="text-sm">
          Ready to activate this Growth Blueprint and review your tailored commercial proposal?
        </span>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('/login')}>
            Open Client Portal <ArrowRight size={15} />
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('/register')}>
            Create Client Account
          </button>
        </div>
      </div>
    </div>
  );
};
