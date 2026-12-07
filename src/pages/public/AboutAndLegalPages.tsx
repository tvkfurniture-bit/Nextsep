import React from 'react';
import { ArrowRight, CheckCircle2, FileText, Lock, ShieldCheck } from 'lucide-react';
import { BRAND } from '../../config/constants';
import { EvidenceBadge } from '../../components/UI';

export const AboutPage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => (
  <div className="container section" style={{ maxWidth: 960 }}>
    <span className="section-eyebrow">About {BRAND.name}</span>
    <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', marginBottom: '1rem' }}>
      Practical Growth Intelligence Built on Evidence, Not Guesswork
    </h1>
    <p className="text-muted" style={{ fontSize: '1.05rem', marginBottom: '2rem' }}>
      NextStep Technology™ — Prospect Intelligence &amp; Growth Blueprint was created to solve a
      persistent problem in B2B advisory and business development: teams waste hours on manual
      searches or rely on unverified AI pitches that erode client trust.
    </p>

    <div className="grid-2" style={{ marginBottom: '2rem' }}>
      <div className="card card-body">
        <h3>AI Supports Preparation; Humans Govern Decisions</h3>
        <p className="text-sm text-muted">
          We use automation and AI to extract public digital signals, classify opportunities across
          eight growth pillars, and draft structured 30/60/90-day blueprints. However, NextStep
          specialists review findings, validate assumptions with stakeholders, approve every
          commercial proposal, and manage client relationships personally.
        </p>
      </div>
      <div className="card card-body">
        <h3>Built for Both Direct Advisory &amp; Future Partner Teams</h3>
        <p className="text-sm text-muted">
          Today, this platform powers NextStep Technology™'s paid Growth Audits, Customised
          Blueprints, Implementation Projects, and Ongoing Growth-Management Partnerships. Its
          multi-tenant architecture is also designed to support external consultants, agencies, and
          business development teams in future subscription phases.
        </p>
      </div>
    </div>

    <div className="card card-body" style={{ marginBottom: '2rem' }}>
      <h3>Our Four Core Operating Principles</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start' }}>
          <CheckCircle2 size={18} color="var(--emerald-600)" style={{ flexShrink: 0, marginTop: 2 }} />
          <span className="text-sm">
            <strong>Source-Cited Provenance:</strong> Every finding separates <EvidenceBadge tier="VERIFIED" /> facts from <EvidenceBadge tier="ASSUMPTION" /> items needing validation.
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start' }}>
          <CheckCircle2 size={18} color="var(--emerald-600)" style={{ flexShrink: 0, marginTop: 2 }} />
          <span className="text-sm">
            <strong>Explainable Dual Scoring:</strong> Opportunity Fit and Evidence Confidence are tracked independently so high potential never hides low data certainty.
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start' }}>
          <CheckCircle2 size={18} color="var(--emerald-600)" style={{ flexShrink: 0, marginTop: 2 }} />
          <span className="text-sm">
            <strong>Deterministic Commercial Math:</strong> Proposals, invoices, taxes, and discounts are transparently calculated and verified by human administrators.
          </span>
        </div>
      </div>
    </div>

    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
      <button type="button" className="btn btn-primary" onClick={() => onNavigate('/how-it-works')}>
        Request a Growth Audit <ArrowRight size={16} />
      </button>
      <button type="button" className="btn btn-secondary" onClick={() => onNavigate('/services')}>
        Explore Commercial Services
      </button>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="container section" style={{ maxWidth: 860 }}>
    <span className="section-eyebrow">
      <FileText size={13} /> Governance
    </span>
    <h1>Terms and Conditions</h1>
    <p className="text-xs text-muted" style={{ marginBottom: '2rem' }}>
      Effective Date: Current Version 1.0 — {BRAND.name}
    </p>

    <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h3>1. Scope of Services</h3>
        <p className="text-sm text-muted">
          NextStep Technology™ provides Business Growth Audits, Customised 30/60/90-Day Growth
          Blueprints, Systems Implementation Projects, and Ongoing Growth-Management Partnerships.
          Specific deliverables, timelines, and fees are governed by the human-approved Proposal
          accepted within your Client Portal.
        </p>
      </div>
      <div>
        <h3>2. Evidence Separation &amp; Advisory Disclaimers</h3>
        <p className="text-sm text-muted">
          Preliminary readiness estimates and prospect research briefs distinguish between verified
          public observations, AI-assisted analysis, and unvalidated assumptions. NextStep does not
          guarantee specific revenue multiples or sales outcomes; all KPI targets are tracked
          transparently against agreed baselines during engagement delivery.
        </p>
      </div>
      <div>
        <h3>3. Commercial Proposals, Invoicing &amp; Payments</h3>
        <p className="text-sm text-muted">
          All commercial proposals undergo human review prior to dispatch. Acceptance of a proposal
          provisions a dedicated Client Workspace and deterministic invoice. Payment confirmation
          references submitted by clients are verified by an authorised NextStep administrator
          before marking invoices paid or activating recurring partnership billing cycles.
        </p>
      </div>
      <div>
        <h3>4. Intellectual Property &amp; Acceptable Use</h3>
        <p className="text-sm text-muted" style={{ marginBottom: 0 }}>
          Upon full settlement of applicable invoices, clients receive usage rights to their custom
          Growth Blueprints and project deliverables. Platform architecture, scoring models, and
          reusable automation templates remain the intellectual property of {BRAND.name}.
        </p>
      </div>
    </div>
  </div>
);

export const PrivacyPage: React.FC = () => (
  <div className="container section" style={{ maxWidth: 860 }}>
    <span className="section-eyebrow">
      <Lock size={13} /> Privacy &amp; AI Policy
    </span>
    <h1>Privacy Policy &amp; AI Transparency</h1>
    <p className="text-xs text-muted" style={{ marginBottom: '2rem' }}>
      Effective Date: Current Version 1.0 — {BRAND.name}
    </p>

    <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h3>1. Information We Collect</h3>
        <p className="text-sm text-muted">
          We collect business contact details submitted voluntarily through Growth Audit requests,
          registration forms, support tickets, and client onboarding profiles. For prospect
          intelligence, we collect only publicly accessible business directory metadata and public
          website signals with explicit source references.
        </p>
      </div>
      <div>
        <h3>2. Google-Hosted Storage &amp; Security Controls</h3>
        <p className="text-sm text-muted">
          Authoritative operational records and approved deliverables are stored within NextStep's
          access-controlled Google Workspace environment (Google Apps Script, Google Sheets, and
          Google Drive). Passwords are stored strictly using salted iterative cryptographic digests,
          and Client Portal access is isolated per organisation ID on the backend.
        </p>
      </div>
      <div>
        <h3>3. AI-Assisted Processing Disclosure</h3>
        <p className="text-sm text-muted">
          When enabled, Google Gemini assists NextStep analysts in synthesising public observations
          and drafting blueprint structures. AI outputs are tagged as <code>AI_ANALYSIS</code> or{' '}
          <code>ASSUMPTION</code> and require human review before becoming client-facing blueprints
          or commercial proposals.
        </p>
      </div>
      <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }} className="info-banner">
        <ShieldCheck size={18} />
        <span className="text-sm">
          To request data correction, export, or account removal, please submit a request via the
          Contact &amp; Support page.
        </span>
      </div>
    </div>
  </div>
);
