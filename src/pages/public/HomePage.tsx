import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FileCheck2,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { ALL_PILLARS, formatCurrency, PILLAR_META } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { HeroMediaCarousel } from '../../components/HeroMediaCarousel';
import { EvidenceBadge, ShareBar } from '../../components/UI';

const FALLBACK_FAQS = [
  {
    content_id: 'f1',
    title: 'How does NextStep separate verified facts from AI assumptions?',
    subtitle_or_answer:
      'Every finding is stored with a source reference and an explicit evidence tier: VERIFIED (public URL/HTML corroborated), OBSERVATION (analyst or requester note), AI_ANALYSIS (structured synthesis), or ASSUMPTION (hypothesis requiring discovery validation).',
  },
  {
    content_id: 'f2',
    title: 'Why use both an Opportunity Fit Score and an Evidence Confidence Score?',
    subtitle_or_answer:
      'Opportunity Fit measures potential commercial and operational upside across 8 pillars, while Evidence Confidence measures how thoroughly findings are verified—preventing high-fit guesses from becoming premature proposals.',
  },
  {
    content_id: 'f3',
    title: 'How do human specialists stay in control?',
    subtitle_or_answer:
      'AI accelerates research extraction and initial 30/60/90-day drafting. NextStep specialists validate assumptions, approve every commercial proposal, and lead client delivery.',
  },
];

export const HomePage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const { publicData } = useAuth();
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const faqs = publicData.faqs && publicData.faqs.length > 0 ? publicData.faqs : FALLBACK_FAQS;

  return (
    <div>
      {/* HERO SECTION WITH DYNAMIC IMAGE CAROUSEL + YOUTUBE VIDEO */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="section-eyebrow">
              <Sparkles size={13} /> Prospect Intelligence &amp; Growth Blueprint
            </span>
            <h1 className="hero-title">
              Find the Right Businesses. Pitch With Verified Evidence.
            </h1>
            <p className="hero-subtitle">
              NextStep Technology™ discovers high-potential businesses by industry, location, and
              size, researches their digital footprint and customer channels, separates verified
              facts from assumptions, and turns validated opportunities into 30/60/90-day Growth
              Blueprints and commercial proposals.
            </p>
            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('/how-it-works')}
              >
                Request a Growth Audit <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate('/services')}
              >
                Explore Services &amp; Scope
              </button>
            </div>
            <div className="hero-trust-strip">
              <span className="hero-trust-item">
                <CheckCircle2 size={15} color="var(--emerald-600)" /> Source-Referenced Research
              </span>
              <span className="hero-trust-item">
                <ShieldCheck size={15} color="var(--brand-600)" /> Human-Approved Proposals
              </span>
              <span className="hero-trust-item">
                <Target size={15} color="var(--violet-700)" /> Explainable Dual Scoring
              </span>
            </div>
          </div>

          <div>
            <HeroMediaCarousel slides={publicData.heroSlides} onNavigate={onNavigate} />
          </div>
        </div>
      </section>

      {/* DIFFERENTIATOR: EVIDENCE SEPARATION */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Trustworthy Intelligence</span>
            <h2>Zero Hallucinated Pitches: Strict 4-Tier Evidence Separation</h2>
            <p className="text-muted">
              Instead of blending AI guesses into sales claims, every insight in NextStep carries
              an explicit provenance badge and feeds two independent scores.
            </p>
          </div>

          <div className="grid-4">
            <div className="card card-body">
              <div style={{ marginBottom: '0.6rem' }}>
                <EvidenceBadge tier="VERIFIED" />
              </div>
              <h4>Verified Facts</h4>
              <p className="text-sm text-muted" style={{ marginBottom: 0 }}>
                Directly corroborated from live website HTML, SSL/channel checks, or referenced
                public directories.
              </p>
            </div>
            <div className="card card-body">
              <div style={{ marginBottom: '0.6rem' }}>
                <EvidenceBadge tier="OBSERVATION" />
              </div>
              <h4>Analyst Observations</h4>
              <p className="text-sm text-muted" style={{ marginBottom: 0 }}>
                Structured notes from human reviewers or inbound audit applicants awaiting secondary
                corroboration.
              </p>
            </div>
            <div className="card card-body">
              <div style={{ marginBottom: '0.6rem' }}>
                <EvidenceBadge tier="AI_ANALYSIS" />
              </div>
              <h4>AI Synthesis</h4>
              <p className="text-sm text-muted" style={{ marginBottom: 0 }}>
                Pattern recognition and 30/60/90-day initiative recommendations derived from verified
                inputs.
              </p>
            </div>
            <div className="card card-body">
              <div style={{ marginBottom: '0.6rem' }}>
                <EvidenceBadge tier="ASSUMPTION" />
              </div>
              <h4>Open Assumptions</h4>
              <p className="text-sm text-muted" style={{ marginBottom: 0 }}>
                Explicitly flagged for discovery-call confirmation so Evidence Confidence stays
                honest.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8 OPPORTUNITY PILLARS */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">8-Pillar Framework</span>
            <h2>Where We Uncover Practical Business Growth</h2>
            <p className="text-muted">
              Every prospect receives a weighted Opportunity Fit breakdown across eight core
              commercial and operational dimensions.
            </p>
          </div>

          <div className="grid-4">
            {ALL_PILLARS.map((pillar) => {
              const meta = PILLAR_META[pillar];
              return (
                <div key={pillar} className="card card-body">
                  <h4 style={{ fontSize: '1rem' }}>{meta.label}</h4>
                  <p className="text-sm text-muted" style={{ marginBottom: 0 }}>
                    {meta.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SERVICES HIGHLIGHTS */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Commercial Offerings</span>
            <h2>Modular Engagements Built Around Validated Needs</h2>
            <p className="text-muted">
              Start with a diagnostic Growth Audit, move into a custom 30/60/90-day Blueprint, or
              partner with NextStep for full implementation.
            </p>
          </div>

          <div className="grid-2">
            {publicData.services.slice(0, 4).map((srv) => (
              <div key={srv.service_id} className="card card-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span className="badge badge-observation">{srv.category}</span>
                    <span className="mono" style={{ fontWeight: 700, color: 'var(--brand-900)' }}>
                      {formatCurrency(srv.base_price, srv.currency)}
                      {srv.pricing_model === 'MONTHLY' ? '/mo' : ''}
                    </span>
                  </div>
                  <h3>{srv.name}</h3>
                  <p className="text-sm text-muted">{srv.summary}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onNavigate(`/services/${srv.slug}`)}
                  >
                    View Scope <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onNavigate('/how-it-works')}
                  >
                    Request Audit
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => onNavigate('/pricing')}>
              Compare All Plans &amp; Run Readiness Estimator
            </button>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Methodology</span>
            <h2>From Discovery to Lasting Client Results</h2>
          </div>

          <div className="grid-4">
            <div className="card card-body">
              <Compass size={22} color="var(--brand-600)" style={{ marginBottom: 8 }} />
              <h4>1. Targeted Discovery</h4>
              <p className="text-sm text-muted">
                Identify businesses by industry, location, size, and business model—plus inbound
                audit requests.
              </p>
            </div>
            <div className="card card-body">
              <Layers size={22} color="var(--brand-600)" style={{ marginBottom: 8 }} />
              <h4>2. 4-Layer Research</h4>
              <p className="text-sm text-muted">
                Inspect products, digital presence, customer channels, and market signals with source
                citations.
              </p>
            </div>
            <div className="card card-body">
              <Target size={22} color="var(--emerald-600)" style={{ marginBottom: 8 }} />
              <h4>3. Dual Scoring &amp; Blueprint</h4>
              <p className="text-sm text-muted">
                Prioritise via Fit vs Confidence scores and craft a 30/60/90-day roadmap with clear
                KPIs.
              </p>
            </div>
            <div className="card card-body">
              <FileCheck2 size={22} color="var(--emerald-600)" style={{ marginBottom: 8 }} />
              <h4>4. Approved Execution</h4>
              <p className="text-sm text-muted">
                Human-approved proposals convert directly into tracked Client Portal milestones and
                delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HONEST VERIFIED FEEDBACK PLACEHOLDER (ZERO FAKE TESTIMONIALS) */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '1.5rem' }}>
            <span className="section-eyebrow">Verified Client Record</span>
            <h2>Client Outcomes &amp; Verified Feedback</h2>
          </div>
          <div className="card card-body" style={{ maxWidth: 820, margin: '0 auto', textAlign: 'center' }}>
            <p className="text-muted" style={{ marginBottom: '0.75rem' }}>
              <strong>Transparency Notice:</strong> NextStep Technology™ publishes only verified
              client testimonials and documented case-study outcomes from completed, signed-off
              engagements. Verified client reviews will appear in this space as engagements conclude.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <ShareBar title="NextStep Technology™ — Prospect Intelligence & Growth Blueprint" />
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC FAQS */}
      <section className="section">
        <div className="container" style={{ maxWidth: 860 }}>
          <div className="section-header">
            <span className="section-eyebrow">FAQs</span>
            <h2>Frequently Asked Questions</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {faqs.map((item) => {
              const isOpen = openFaqId === item.content_id;
              return (
                <div key={item.content_id} className="card">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : item.content_id)}
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 0,
                      padding: '1rem 1.25rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontWeight: 700,
                      fontSize: '0.98rem',
                      color: 'var(--text-primary)',
                    }}
                    aria-expanded={isOpen}
                  >
                    <span>{item.title}</span>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {isOpen && (
                    <div style={{ padding: '0 1.25rem 1.1rem' }} className="text-sm text-muted">
                      {item.subtitle_or_answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONVERSION CTA */}
      <section className="section section-alt">
        <div className="container" style={{ textAlign: 'center', maxWidth: 760 }}>
          <h2>Ready to See Your Business Through Verified Opportunity Intelligence?</h2>
          <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
            Submit your company website for a human-reviewed Growth Audit inquiry, or register a
            Client Portal account to collaborate directly with the NextStep team.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('/how-it-works')}>
              Request Growth Audit <ArrowRight size={16} />
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => onNavigate('/register')}>
              Create Client Account
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
