import type {
  EvidenceTier,
  LineItem,
  OpportunityPillar,
  PipelineStage,
  ServiceOffering,
  SiteContentItem,
} from '../types';

export const BRAND = {
  name: 'NextStep Technology™',
  product: 'Prospect Intelligence & Growth Blueprint',
  tagline: 'Find the right businesses. Separate verified facts from assumptions. Convert insights into measurable client growth.',
  copyright: `© ${new Date().getFullYear()} NextStep Technology™. All rights reserved.`,
};

export const STORAGE_KEYS = {
  SESSION_TOKEN: 'ns_session_token',
  SESSION_USER: 'ns_session_user',
  GAS_API_URL: 'ns_gas_api_url',
};

export function getConfiguredApiUrl(): string {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_GAS_API_URL as string | undefined)
      : undefined;
  if (envUrl && envUrl.trim()) {
    return envUrl.trim();
  }
  if (typeof window !== 'undefined' && window.localStorage) {
    return (window.localStorage.getItem(STORAGE_KEYS.GAS_API_URL) || '').trim();
  }
  return '';
}

export function setConfiguredApiUrl(url: string): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    const trimmed = url.trim();
    if (trimmed) {
      window.localStorage.setItem(STORAGE_KEYS.GAS_API_URL, trimmed);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.GAS_API_URL);
    }
  }
}

/**
 * All Major Global Currencies Supported Across Audits, Blueprints, Proposals & Invoices
 */
export interface CurrencyOption {
  code: string;
  symbol: string;
  name: string;
  locale: string;
}

export const MAJOR_CURRENCIES: CurrencyOption[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', locale: 'en-CA' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', locale: 'de-CH' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', locale: 'zh-CN' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', locale: 'en-SG' },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar', locale: 'zh-HK' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', locale: 'en-NZ' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham', locale: 'ar-AE' },
  { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal', locale: 'ar-SA' },
  { code: 'SEK', symbol: 'kr', name: 'Swedish Krona', locale: 'sv-SE' },
  { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone', locale: 'nb-NO' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', locale: 'pt-BR' },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso', locale: 'es-MX' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', locale: 'en-ZA' },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won', locale: 'ko-KR' },
];

export const PUBLIC_NAV_LINKS = [
  { label: 'Home', route: '/' },
  { label: 'About', route: '/about' },
  { label: 'Services', route: '/services' },
  { label: 'Pricing', route: '/pricing' },
  { label: 'How It Works', route: '/how-it-works' },
  { label: 'Contact', route: '/contact' },
];

export const CLIENT_NAV_LINKS = [
  { label: 'Overview & Roadmap', route: '/portal/dashboard' },
  { label: 'Blueprints, Proposals & Billing', route: '/portal/engagements' },
  { label: 'Profile & Support', route: '/portal/profile' },
];

export const ADMIN_NAV_LINKS = [
  { label: 'Command Centre', route: '/admin/dashboard' },
  { label: 'Prospect Intelligence', route: '/admin/prospects' },
  { label: 'Blueprints & Proposals', route: '/admin/blueprints' },
  { label: 'Pipeline & Clients', route: '/admin/pipeline' },
  { label: 'Automation & AI Desk', route: '/admin/automation' },
  { label: 'Settings, CMS & Audit', route: '/admin/settings' },
];

export const PILLAR_META: Record<
  OpportunityPillar,
  { label: string; shortLabel: string; description: string }
> = {
  CUSTOMER_ACQUISITION: {
    label: 'Customer Acquisition',
    shortLabel: 'Acquisition',
    description: 'Channel reach, organic/paid visibility, and buyer conversion positioning.',
  },
  B2B_SALES: {
    label: 'B2B Sales',
    shortLabel: 'B2B Sales',
    description: 'Account targeting, outbound readiness, commercial clarity, and sales cadence.',
  },
  LEAD_GENERATION: {
    label: 'Lead Generation',
    shortLabel: 'Lead Gen',
    description: 'Inbound capture forms, self-booking flows, CTAs, and inquiry qualification.',
  },
  DIGITAL_PRESENCE: {
    label: 'Digital Presence',
    shortLabel: 'Digital',
    description: 'HTTPS security, mobile responsiveness, SEO structure, and analytics hygiene.',
  },
  CUSTOMER_RETENTION: {
    label: 'Customer Retention',
    shortLabel: 'Retention',
    description: 'Onboarding experience, follow-up consistency, lifecycle touchpoints, and advocacy.',
  },
  WORKFLOW_AUTOMATION: {
    label: 'Workflow Automation',
    shortLabel: 'Automation',
    description: 'Reducing repetitive manual intake, scheduling, quoting, and status updates.',
  },
  OPERATIONAL_EFFICIENCY: {
    label: 'Operational Efficiency',
    shortLabel: 'Operations',
    description: 'Tool consolidation, delivery visibility, task allocation, and SLA consistency.',
  },
  REVENUE_DIVERSIFICATION: {
    label: 'Revenue Diversification',
    shortLabel: 'Revenue Mix',
    description: 'Packaging audits, blueprints, projects, and recurring growth partnerships.',
  },
};

export const ALL_PILLARS: OpportunityPillar[] = Object.keys(PILLAR_META) as OpportunityPillar[];

export const EVIDENCE_TIER_META: Record<
  EvidenceTier,
  { label: string; className: string; description: string }
> = {
  VERIFIED: {
    label: 'Verified',
    className: 'badge-verified',
    description: 'Directly corroborated by a public URL, HTML signal, or verified record.',
  },
  OBSERVATION: {
    label: 'Observation',
    className: 'badge-observation',
    description: 'Analyst-noted pattern or requester input awaiting secondary corroboration.',
  },
  AI_ANALYSIS: {
    label: 'AI Analysis',
    className: 'badge-ai',
    description: 'Structured synthesis generated from existing signals; requires human review.',
  },
  ASSUMPTION: {
    label: 'Assumption',
    className: 'badge-assumption',
    description: 'Unverified hypothesis that must be confirmed with the business before pitching.',
  },
};

export const PIPELINE_STAGES: Array<{ id: PipelineStage; label: string }> = [
  { id: 'DISCOVERED', label: 'Discovered' },
  { id: 'RESEARCHED', label: 'Researched' },
  { id: 'QUALIFIED', label: 'Qualified' },
  { id: 'BLUEPRINT_READY', label: 'Blueprint Ready' },
  { id: 'PROPOSAL_SENT', label: 'Proposal Sent' },
  { id: 'NEGOTIATION', label: 'Negotiation' },
  { id: 'WON_CLIENT', label: 'Won Client' },
  { id: 'LOST', label: 'Closed / Lost' },
];

export const DEFAULT_HERO_SLIDES: SiteContentItem[] = [
  {
    content_id: 'CNT-HERO-01',
    section: 'HERO_SLIDE',
    title: 'Turn Verified Business Intelligence Into Measurable Growth Blueprints',
    subtitle_or_answer:
      'Discover high-fit businesses by industry, location, and size. Separate verified facts from AI hypotheses, score opportunity fit alongside evidence confidence, and convert insights into tailored 30/60/90-day client roadmaps.',
    media_type: 'IMAGE',
    media_url: 'BUILTIN_INTELLIGENCE_HERO',
    cta_label: 'Request a Growth Audit',
    cta_route: '/how-it-works',
    sort_order: 1,
    is_active: true,
    updated_at: '',
  },
  {
    content_id: 'CNT-HERO-02',
    section: 'HERO_SLIDE',
    title: 'Evidence-Separated Research & Dual Scoring in Action',
    subtitle_or_answer:
      'See how NextStep Technology™ pairs automated public-signal scanning with human validation—never confusing assumptions with verified client realities.',
    media_type: 'YOUTUBE',
    media_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    cta_label: 'Explore Services',
    cta_route: '/services',
    sort_order: 2,
    is_active: true,
    updated_at: '',
  },
  {
    content_id: 'CNT-HERO-03',
    section: 'HERO_SLIDE',
    title: 'From 30/60/90-Day Blueprint to Approved Commercial Proposal',
    subtitle_or_answer:
      'Match validated opportunities directly to NextStep audits, implementation projects, and ongoing growth partnerships—tracked from discovery through delivery.',
    media_type: 'IMAGE',
    media_url: 'BUILTIN_BLUEPRINT_HERO',
    cta_label: 'View Pricing & Readiness',
    cta_route: '/pricing',
    sort_order: 3,
    is_active: true,
    updated_at: '',
  },
];

export const DEFAULT_PUBLIC_SERVICES: ServiceOffering[] = [
  {
    service_id: 'SRV-AUDIT-01',
    slug: 'business-growth-audit',
    name: 'Business Growth & Digital Opportunity Audit',
    category: 'AUDIT',
    summary:
      'Human-validated diagnostic across customer acquisition, B2B sales, digital channels, retention, and operational bottlenecks.',
    scope_json: JSON.stringify([
      'Multi-source website, channel & market signal audit with source citations',
      'Separation of verified evidence from assumptions requiring validation',
      'Explainable 8-pillar Opportunity Fit & Evidence Confidence scorecard',
      'Executive readout session & prioritised quick-win recommendations',
    ]),
    pricing_model: 'FIXED',
    base_price: 750,
    currency: 'USD',
    duration_days: 10,
    is_public: true,
    is_active: true,
  },
  {
    service_id: 'SRV-BLUEPRINT-01',
    slug: 'customised-growth-blueprint',
    name: 'Customised 30/60/90-Day Growth Blueprint',
    category: 'BLUEPRINT',
    summary:
      'Tailored strategic and operational roadmap translating validated opportunities into sequenced initiatives, KPIs, and execution milestones.',
    scope_json: JSON.stringify([
      'Impact-vs-Effort initiative ranking across top opportunity pillars',
      'Actionable 30 / 60 / 90-day implementation roadmap',
      'Clear KPI framework with measurement cadence',
      'Commercial scope options for in-house or NextStep delivery',
    ]),
    pricing_model: 'FIXED',
    base_price: 1800,
    currency: 'USD',
    duration_days: 14,
    is_public: true,
    is_active: true,
  },
  {
    service_id: 'SRV-IMPL-01',
    slug: 'implementation-project',
    name: 'Growth Systems & Workflow Implementation Project',
    category: 'IMPLEMENTATION',
    summary:
      'End-to-end buildout of lead capture, B2B sales pipelines, digital presence upgrades, retention workflows, and process automation.',
    scope_json: JSON.stringify([
      'Dedicated project milestone tracking in your Client Portal',
      'Lead generation & digital conversion funnel implementation',
      'Workflow automation & CRM/reporting integration',
      'Team training & handover documentation',
    ]),
    pricing_model: 'MILESTONE',
    base_price: 4500,
    currency: 'USD',
    duration_days: 60,
    is_public: true,
    is_active: true,
  },
  {
    service_id: 'SRV-PARTNER-01',
    slug: 'ongoing-growth-partnership',
    name: 'Ongoing Growth-Management Partnership',
    category: 'PARTNERSHIP',
    summary:
      'Continuous monthly advisory, campaign optimisation, automation maintenance, and quarterly blueprint recalibration.',
    scope_json: JSON.stringify([
      'Monthly KPI review & 90-day roadmap iteration',
      'Continuous prospect/market intelligence refreshes',
      'Priority automation enhancements & optimisation experiments',
      'Dedicated portal advisory support',
    ]),
    pricing_model: 'MONTHLY',
    base_price: 1500,
    currency: 'USD',
    duration_days: 30,
    is_public: true,
    is_active: true,
  },
];

/**
 * Deterministically formats any major global currency using standard Intl formatting
 */
export function formatCurrency(amount: number, currencyCode = 'USD'): string {
  const num = Number(amount) || 0;
  const code = (currencyCode || 'USD').toUpperCase().trim();
  const matched = MAJOR_CURRENCIES.find((c) => c.code === code);
  const locale = matched ? matched.locale : 'en-US';

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    const symbol = matched ? matched.symbol : code;
    return `${symbol} ${num.toFixed(2)}`;
  }
}

export function extractYouTubeVideoId(urlOrId: string): string | null {
  const raw = String(urlOrId || '').trim();
  if (!raw) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  const match = raw.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export function calculateDeterministicTotals(
  lineItems: Array<Pick<LineItem, 'description' | 'quantity' | 'unit_price' | 'service_id' | 'billing_type'>>,
  discountAmount = 0,
  taxRate = 0
): {
  lineItems: LineItem[];
  subtotal: number;
  discount_amount: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
} {
  const round2 = (n: number) => Math.round((Number(n) || 0) * 100) / 100;
  if (!Array.isArray(lineItems) || lineItems.length === 0) {
    throw new Error('At least one line item is required.');
  }

  let subtotal = 0;
  const normalized: LineItem[] = lineItems.map((item) => {
    const qty = Number(item.quantity);
    const price = Number(item.unit_price);
    if (Number.isNaN(qty) || qty <= 0) {
      throw new Error('Quantity must be greater than 0.');
    }
    if (Number.isNaN(price) || price < 0) {
      throw new Error('Unit price cannot be negative.');
    }
    const lineTotal = round2(qty * price);
    subtotal += lineTotal;
    return {
      service_id: item.service_id || '',
      description: item.description,
      billing_type: item.billing_type || 'FIXED',
      quantity: qty,
      unit_price: round2(price),
      line_total: lineTotal,
    };
  });

  subtotal = round2(subtotal);
  const cleanDiscount = round2(discountAmount);
  if (cleanDiscount < 0 || cleanDiscount > subtotal) {
    throw new Error('Discount must be between 0 and subtotal.');
  }

  const rate = Number(taxRate) || 0;
  if (rate < 0 || rate > 100) {
    throw new Error('Tax rate must be between 0 and 100%.');
  }

  const taxable = round2(subtotal - cleanDiscount);
  const taxAmount = round2((taxable * rate) / 100);
  const totalAmount = round2(taxable + taxAmount);

  return {
    lineItems: normalized,
    subtotal,
    discount_amount: cleanDiscount,
    tax_rate: rate,
    tax_amount: taxAmount,
    total_amount: totalAmount,
  };
}

export type QuadrantKey = 'READY_TO_PITCH' | 'VALIDATE_FIRST' | 'NURTURE' | 'DEPRIORITISE';

export function classifyProspectQuadrant(
  opportunityFitScore: number,
  evidenceConfidenceScore: number
): { key: QuadrantKey; label: string; actionHint: string } {
  const fit = Number(opportunityFitScore) || 0;
  const conf = Number(evidenceConfidenceScore) || 0;
  if (fit >= 60 && conf >= 65) {
    return {
      key: 'READY_TO_PITCH',
      label: 'Ready to Pitch',
      actionHint: 'High fit & verified evidence — generate Blueprint & Proposal.',
    };
  }
  if (fit >= 60 && conf < 65) {
    return {
      key: 'VALIDATE_FIRST',
      label: 'Validate First',
      actionHint: 'Strong fit signals, but assumptions need human verification before pitching.',
    };
  }
  if (fit < 60 && conf >= 65) {
    return {
      key: 'NURTURE',
      label: 'Monitor / Nurture',
      actionHint: 'Well-verified profile with moderate near-term fit; monitor via re-scan.',
    };
  }
  return {
    key: 'DEPRIORITISE',
    label: 'Low Priority / Needs Research',
    actionHint: 'Insufficient fit or evidence; keep in backlog or enrich.',
  };
}
