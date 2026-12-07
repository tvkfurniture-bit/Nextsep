import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, FileCheck2, Layers, ShieldCheck } from 'lucide-react';
import { ALL_PILLARS, PILLAR_META } from '../../config/constants';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { ErrorBanner } from '../../components/UI';
import type { OpportunityPillar } from '../../types';

function readReferralFromHash(): string {
  if (typeof window === 'undefined') return '';
  const hash = window.location.hash || '';
  const qIndex = hash.indexOf('?');
  if (qIndex === -1) return '';
  const params = new URLSearchParams(hash.slice(qIndex + 1));
  return (params.get('ref') || '').trim().toUpperCase();
}

export const HowItWorksPage: React.FC<{ onNavigate: (route: string) => void }> = ({
  onNavigate,
}) => {
  const toast = useToast();
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [industry, setIndustry] = useState('B2B Services');
  const [location, setLocation] = useState('');
  const [sizeBand, setSizeBand] = useState('10-50');
  const [businessType, setBusinessType] = useState('B2B');
  const [primaryGoal, setPrimaryGoal] = useState<OpportunityPillar>('CUSTOMER_ACQUISITION');
  const [referralCode, setReferralCode] = useState(() => readReferralFromHash());
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{
    prospect_id: string;
    scanned: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    const code = readReferralFromHash();
    if (code) setReferralCode(code);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await api.submitAuditRequest({
        company_name: companyName,
        contact_name: contactName,
        contact_email: contactEmail,
        website_url: websiteUrl,
        industry,
        location,
        size_band: sizeBand,
        business_type: businessType,
        primary_goal_pillar: primaryGoal,
        referral_code: referralCode,
        notes,
      });
      setSubmittedResult(res);
      toast.success('Growth Audit Request submitted successfully.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not submit audit request.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section">
      <div className="section-header">
        <span className="section-eyebrow">How It Works</span>
        <h1>From Signal Discovery to Validated Growth Blueprint</h1>
        <p className="text-muted">
          Every engagement combines structured digital intelligence with human specialist review—so
          every initiative rests on verified evidence.
        </p>
      </div>

      {/* 4-Stage Methodology */}
      <div className="grid-4" style={{ marginBottom: '3.5rem' }}>
        <div className="card card-body">
          <Compass size={22} color="var(--brand-600)" style={{ marginBottom: 8 }} />
          <h4>Stage 1: Discovery</h4>
          <p className="text-sm text-muted">
            Identify target businesses by industry, geography, size band, and business model—or
            capture inbound Growth Audit applicants.
          </p>
        </div>
        <div className="card card-body">
          <Layers size={22} color="var(--brand-600)" style={{ marginBottom: 8 }} />
          <h4>Stage 2: 4-Layer Scan</h4>
          <p className="text-sm text-muted">
            Audit products/services, digital presence (SSL, mobile, SEO), customer channels, and
            market signals with URL citations.
          </p>
        </div>
        <div className="card card-body">
          <ShieldCheck size={22} color="var(--emerald-600)" style={{ marginBottom: 8 }} />
          <h4>Stage 3: Dual Scoring</h4>
          <p className="text-sm text-muted">
            Evaluate Opportunity Fit (0–100) separately from Evidence Confidence (0–100) and flag
            assumptions for discovery calls.
          </p>
        </div>
        <div className="card card-body">
          <FileCheck2 size={22} color="var(--emerald-600)" style={{ marginBottom: 8 }} />
          <h4>Stage 4: 30/60/90 Blueprint</h4>
          <p className="text-sm text-muted">
            Match NextStep services, obtain human Admin approval, dispatch proposal, and track
            execution in your Client Portal.
          </p>
        </div>
      </div>

      {/* Inbound Audit Request Form */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div>
          <h2>Request a Business Growth Audit</h2>
          <p className="text-muted">
            Submit your business details and public website below. Our platform automatically
            performs an initial public-signal scan and routes your request to a NextStep analyst
            for human validation.
          </p>
          <div className="card card-body" style={{ background: 'var(--surface-subtle)' }}>
            <h4>What Happens After Submission?</h4>
            <ol style={{ paddingLeft: '1.15rem', margin: '0.5rem 0 0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li className="text-sm">Your request receives a tracked reference ID and initial public HTML signal check.</li>
              <li className="text-sm">A NextStep analyst reviews verified signals and lists assumptions to confirm with you.</li>
              <li className="text-sm">You receive an invitation to review your preliminary scorecard or commission a full 30/60/90-day Blueprint.</li>
            </ol>
          </div>
        </div>

        <div className="card card-body">
          {submittedResult ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <CheckCircle2 size={24} color="var(--emerald-600)" />
                <h3 style={{ margin: 0 }}>Growth Audit Request Logged</h3>
              </div>
              <p className="text-sm text-muted">{submittedResult.message}</p>
              <div className="info-banner text-sm">
                <div>
                  <strong>Reference ID:</strong>{' '}
                  <span className="mono">{submittedResult.prospect_id}</span>
                </div>
                <div>
                  <strong>Initial Website Scan:</strong>{' '}
                  {submittedResult.scanned ? 'Completed' : 'Pending manual review'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={() => onNavigate('/register')}>
                  Create Client Portal Account <ArrowRight size={15} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSubmittedResult(null);
                    setCompanyName('');
                    setWebsiteUrl('');
                    setNotes('');
                  }}
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h3 style={{ marginBottom: '1rem' }}>Business Details</h3>
              {errorMsg && <ErrorBanner message={errorMsg} />}

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="audit-company">Company Name *</label>
                  <input
                    id="audit-company"
                    className="form-input"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Logistics Ltd"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="audit-contact">Your Full Name *</label>
                  <input
                    id="audit-contact"
                    className="form-input"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Jane Doe"
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="audit-email">Business Email *</label>
                  <input
                    id="audit-email"
                    type="email"
                    className="form-input"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="jane@company.com"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="audit-website">Public Website URL</label>
                  <input
                    id="audit-website"
                    className="form-input"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://example.com"
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="audit-industry">Industry</label>
                  <input
                    id="audit-industry"
                    className="form-input"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="audit-location">City / Country</label>
                  <input
                    id="audit-location"
                    className="form-input"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="London, UK"
                  />
                </div>
              </div>

              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label" htmlFor="audit-size">Company Size</label>
                  <select
                    id="audit-size"
                    className="form-select"
                    value={sizeBand}
                    onChange={(e) => setSizeBand(e.target.value)}
                  >
                    <option value="1-10">1–10</option>
                    <option value="10-50">10–50</option>
                    <option value="50-200">50–200</option>
                    <option value="200+">200+</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="audit-type">Business Model</label>
                  <select
                    id="audit-type"
                    className="form-select"
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                  >
                    <option value="B2B">B2B</option>
                    <option value="B2C">B2C</option>
                    <option value="B2B_AND_B2C">B2B &amp; B2C</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="audit-ref">Referral Code (Optional)</label>
                  <input
                    id="audit-ref"
                    className="form-input mono"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                    placeholder="NS-XXXXXX"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="audit-goal">Primary Growth Focus</label>
                <select
                  id="audit-goal"
                  className="form-select"
                  value={primaryGoal}
                  onChange={(e) => setPrimaryGoal(e.target.value as OpportunityPillar)}
                >
                  {ALL_PILLARS.map((p) => (
                    <option key={p} value={p}>
                      {PILLAR_META[p].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="audit-notes">Current Bottlenecks or Goals</label>
                <textarea
                  id="audit-notes"
                  className="form-textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Briefly describe your sales pipeline, lead generation, or operational automation goals..."
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                {submitting ? 'Scanning & Submitting...' : 'Submit Growth Audit Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
