import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Calculator, CheckCircle2, Clock } from 'lucide-react';
import {
  ALL_PILLARS,
  calculateDeterministicTotals,
  formatCurrency,
  PILLAR_META,
} from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { ScoreBar, ShareBar } from '../../components/UI';
import type { OpportunityPillar, ServiceOffering } from '../../types';

function parseScope(scopeJson: string): string[] {
  try {
    const parsed = JSON.parse(scopeJson || '[]');
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export const ServicesPage: React.FC<{
  slug?: string;
  onNavigate: (route: string) => void;
}> = ({ slug, onNavigate }) => {
  const { publicData } = useAuth();
  const services = publicData.services;

  const selectedService: ServiceOffering | undefined = useMemo(
    () => (slug ? services.find((s) => s.slug === slug) : undefined),
    [slug, services]
  );

  if (slug && selectedService) {
    const scope = parseScope(selectedService.scope_json);
    const related = services.filter((s) => s.service_id !== selectedService.service_id).slice(0, 3);

    return (
      <div className="container section" style={{ maxWidth: 980 }}>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onNavigate('/services')}
          style={{ marginBottom: '1rem' }}
        >
          <ArrowLeft size={15} /> Back to All Services
        </button>

        <div className="card card-body" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <span className="badge badge-observation" style={{ marginBottom: '0.5rem' }}>
                {selectedService.category}
              </span>
              <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>{selectedService.name}</h1>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="text-xs text-muted">Standard Investment</div>
              <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--brand-900)' }}>
                {formatCurrency(selectedService.base_price, selectedService.currency)}
                {selectedService.pricing_model === 'MONTHLY' ? '/mo' : ''}
              </div>
              <div className="text-xs text-muted">
                <Clock size={12} style={{ verticalAlign: 'middle' }} /> Typical timeline:{' '}
                {selectedService.duration_days} days ({selectedService.pricing_model})
              </div>
            </div>
          </div>

          <p className="text-muted" style={{ fontSize: '1.02rem', marginBottom: '1.5rem' }}>
            {selectedService.summary}
          </p>

          <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
            <div className="card card-body" style={{ background: 'var(--surface-subtle)' }}>
              <h4>Included Deliverables &amp; Scope</h4>
              <ul style={{ paddingLeft: '1.1rem', margin: '0.5rem 0 0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {scope.map((item, idx) => (
                  <li key={idx} className="text-sm">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card card-body" style={{ background: 'var(--surface-subtle)' }}>
              <h4>Suitability &amp; Governance</h4>
              <p className="text-sm text-muted">
                Ideal for organisations seeking transparent, evidence-backed prioritisation before
                committing engineering or marketing budget.
              </p>
              <p className="text-sm text-muted" style={{ marginBottom: 0 }}>
                Every deliverable undergoes human specialist review and is accessible directly inside
                your isolated NextStep Client Portal alongside Google Drive exports.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('/how-it-works')}
              >
                Request This Engagement <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate('/pricing')}
              >
                Run Readiness Estimator
              </button>
            </div>
            <ShareBar title={`${selectedService.name} — NextStep Technology™`} />
          </div>
        </div>

        <h3>Related Commercial Offerings</h3>
        <div className="grid-3">
          {related.map((srv) => (
            <div key={srv.service_id} className="card card-body">
              <span className="badge badge-neutral" style={{ marginBottom: '0.4rem' }}>{srv.category}</span>
              <h4>{srv.name}</h4>
              <p className="text-xs text-muted">{srv.summary}</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate(`/services/${srv.slug}`)}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="section-header">
        <span className="section-eyebrow">Service Catalogue</span>
        <h1>Commercial Engagements &amp; Advisory Tiers</h1>
        <p className="text-muted">
          Choose the right starting point—from diagnostic Business Growth Audits to ongoing
          Growth-Management Partnerships.
        </p>
      </div>

      <div className="grid-2">
        {services.map((srv) => {
          const scope = parseScope(srv.scope_json);
          return (
            <div key={srv.service_id} className="card card-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                  <span className="badge badge-observation">{srv.category}</span>
                  <span className="mono" style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--brand-900)' }}>
                    {formatCurrency(srv.base_price, srv.currency)}
                    {srv.pricing_model === 'MONTHLY' ? '/mo' : ''}
                  </span>
                </div>
                <h3>{srv.name}</h3>
                <p className="text-sm text-muted">{srv.summary}</p>
                <ul style={{ paddingLeft: '1.1rem', margin: '0.75rem 0', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {scope.map((line, i) => (
                    <li key={i} className="text-xs text-muted">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate(`/services/${srv.slug}`)}
                >
                  Full Scope &amp; Suitability <ArrowRight size={14} />
                </button>
                <span className="text-xs text-muted">
                  {srv.duration_days} days • {srv.pricing_model}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
        <ShareBar title="NextStep Technology™ — Growth Advisory & Blueprint Services" />
      </div>
    </div>
  );
};

export const PricingPage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const { publicData } = useAuth();
  const [selectedPillars, setSelectedPillars] = useState<OpportunityPillar[]>([
    'LEAD_GENERATION',
    'WORKFLOW_AUTOMATION',
  ]);
  const [includeBlueprint, setIncludeBlueprint] = useState(true);
  const [includePartnership, setIncludePartnership] = useState(false);

  const togglePillar = (pillar: OpportunityPillar) => {
    setSelectedPillars((prev) =>
      prev.includes(pillar) ? prev.filter((p) => p !== pillar) : [...prev, pillar]
    );
  };

  // Deterministic preliminary self-assessment & fee calculation
  const assessment = useMemo(() => {
    const score = Math.min(100, 20 + selectedPillars.length * 10);
    const auditSrv = publicData.services.find((s) => s.category === 'AUDIT');
    const bpSrv = publicData.services.find((s) => s.category === 'BLUEPRINT');
    const partnerSrv = publicData.services.find((s) => s.category === 'PARTNERSHIP');

    const lineItems = [
      {
        service_id: auditSrv?.service_id || 'SRV-AUDIT-01',
        description: auditSrv?.name || 'Business Growth Audit',
        billing_type: 'FIXED',
        quantity: 1,
        unit_price: auditSrv?.base_price ?? 750,
      },
    ];
    if (includeBlueprint && bpSrv) {
      lineItems.push({
        service_id: bpSrv.service_id,
        description: bpSrv.name,
        billing_type: bpSrv.pricing_model,
        quantity: 1,
        unit_price: bpSrv.base_price,
      });
    }
    if (includePartnership && partnerSrv) {
      lineItems.push({
        service_id: partnerSrv.service_id,
        description: partnerSrv.name,
        billing_type: partnerSrv.pricing_model,
        quantity: 1,
        unit_price: partnerSrv.base_price,
      });
    }

    const totals = calculateDeterministicTotals(lineItems, 0, 0);
    return { score, totals };
  }, [selectedPillars, includeBlueprint, includePartnership, publicData.services]);

  return (
    <div className="container section">
      <div className="section-header">
        <span className="section-eyebrow">Transparent Deterministic Pricing</span>
        <h1>Clear Commercial Packages With Zero Hidden Fees</h1>
        <p className="text-muted">
          Start with a diagnostic Growth Audit, commission a tailored 30/60/90-day Blueprint, or
          combine implementation and ongoing growth management.
        </p>
      </div>

      <div className="grid-3" style={{ marginBottom: '3rem' }}>
        {publicData.services.slice(0, 3).map((srv) => (
          <div key={srv.service_id} className="card card-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span className="badge badge-observation" style={{ marginBottom: '0.5rem' }}>{srv.category}</span>
              <h3>{srv.name}</h3>
              <div className="mono" style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0.6rem 0', color: 'var(--brand-900)' }}>
                {formatCurrency(srv.base_price, srv.currency)}
              </div>
              <p className="text-sm text-muted">{srv.summary}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1.25rem' }}>
                {parseScope(srv.scope_json).map((item, idx) => (
                  <div key={idx} className="text-xs" style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-start' }}>
                    <CheckCircle2 size={14} color="var(--emerald-600)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('/how-it-works')}
            >
              Start With {srv.category === 'AUDIT' ? 'Growth Audit' : 'Inquiry'}
            </button>
          </div>
        ))}
      </div>

      {/* DETERMINISTIC READINESS & SCOPE ESTIMATOR */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calculator size={18} color="var(--brand-600)" />
            <h3 style={{ margin: 0 }}>Preliminary Growth Readiness &amp; Investment Estimator</h3>
          </div>
          <span className="badge badge-assumption">Preliminary Self-Assessment</span>
        </div>
        <div className="card-body grid-2">
          <div>
            <p className="text-sm text-muted">
              Select the operational and commercial areas where your business currently sees gaps:
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
              {ALL_PILLARS.map((p) => {
                const active = selectedPillars.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => togglePillar(p)}
                  >
                    {PILLAR_META[p].shortLabel}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={includeBlueprint}
                  onChange={(e) => setIncludeBlueprint(e.target.checked)}
                />
                Include Customised 30/60/90-Day Growth Blueprint
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={includePartnership}
                  onChange={(e) => setIncludePartnership(e.target.checked)}
                />
                Include Month 1 Ongoing Growth-Management Partnership
              </label>
            </div>
          </div>

          <div className="card card-body" style={{ background: 'var(--surface-subtle)' }}>
            <ScoreBar
              label="Self-Reported Opportunity Intensity"
              score={assessment.score}
              hint={`${selectedPillars.length} of 8 growth pillars flagged for review.`}
            />
            <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '1rem 0' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1rem' }}>
              {assessment.totals.lineItems.map((it, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                  <span>{it.description}</span>
                  <span className="mono">{formatCurrency(it.line_total)}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, paddingTop: '0.4rem', borderTop: '1px solid var(--border)' }}>
                <span>Estimated Package Total</span>
                <span className="mono">{formatCurrency(assessment.totals.total_amount)}</span>
              </div>
            </div>
            <p className="text-xs text-muted">
              Note: Deterministic fee preview only; final commercial proposals require human scoping
              and validation of assumptions.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('/how-it-works')}
            >
              Request Validated Growth Audit <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
