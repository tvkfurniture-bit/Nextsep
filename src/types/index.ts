/**
 * NextStep Technology™ — Frontend TypeScript Domain & API Contracts
 */

export type UserRole = 'PUBLIC' | 'CLIENT' | 'ANALYST' | 'ADMIN';

export type EvidenceTier = 'VERIFIED' | 'OBSERVATION' | 'AI_ANALYSIS' | 'ASSUMPTION';

export type ValidationStatus = 'UNVALIDATED' | 'HUMAN_VALIDATED' | 'DISPUTED';

export type OpportunityPillar =
  | 'CUSTOMER_ACQUISITION'
  | 'B2B_SALES'
  | 'LEAD_GENERATION'
  | 'DIGITAL_PRESENCE'
  | 'CUSTOMER_RETENTION'
  | 'WORKFLOW_AUTOMATION'
  | 'OPERATIONAL_EFFICIENCY'
  | 'REVENUE_DIVERSIFICATION';

export type PipelineStage =
  | 'DISCOVERED'
  | 'RESEARCHED'
  | 'QUALIFIED'
  | 'BLUEPRINT_READY'
  | 'PROPOSAL_SENT'
  | 'NEGOTIATION'
  | 'WON_CLIENT'
  | 'LOST';

export type BlueprintStatus = 'DRAFT_REVIEW' | 'APPROVED' | 'SHARED';

export type ProposalStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'SENT'
  | 'ACCEPTED'
  | 'DECLINED';

export type InvoiceStatus =
  | 'ISSUED'
  | 'PAYMENT_SUBMITTED'
  | 'PAID'
  | 'OVERDUE'
  | 'VOID';

export type SiteContentSection = 'HERO_SLIDE' | 'FAQ' | 'SOCIAL' | 'BRAND';
export type SiteContentMediaType = 'IMAGE' | 'YOUTUBE' | 'NONE';

export interface ApiEnvelope<T = unknown> {
  success: boolean;
  code: 'OK' | 'BAD_REQUEST' | 'UNAUTHENTICATED' | 'FORBIDDEN' | string;
  data: T;
  message: string;
  meta?: {
    timestamp: string;
    version: string;
  };
}

export interface UserAccount {
  user_id: string;
  org_id: string;
  email: string;
  full_name: string;
  role: UserRole;
  status: 'ACTIVE' | 'SUSPENDED';
  referral_code: string;
  referred_by: string;
  created_at: string;
  last_login: string;
}

export interface ClientOrganization {
  org_id: string;
  company_name: string;
  industry: string;
  website: string;
  size_band: string;
  primary_contact_name: string;
  primary_email: string;
  phone: string;
  drive_folder_id: string;
  status: string;
  created_at: string;
}

export interface ScoreBreakdown {
  pillarScores: Record<OpportunityPillar, number>;
  weights: Record<OpportunityPillar, number>;
  weightedContributions: Record<OpportunityPillar, number>;
  confidenceDetails?: {
    totalActiveFindings: number;
    verifiedOrValidatedCount: number;
    unvalidatedAssumptionsCount: number;
    verificationRatioPts: number;
    sourceDiversityPts: number;
    freshnessPts: number;
    assumptionPenalty: number;
  };
}

export interface Prospect {
  prospect_id: string;
  org_id: string;
  company_name: string;
  industry: string;
  location: string;
  size_band: string;
  business_type: string;
  website_url: string;
  discovery_source: string;
  pipeline_stage: PipelineStage;
  opportunity_fit_score: number;
  evidence_confidence_score: number;
  score_breakdown_json: string;
  assigned_user_id: string;
  referral_code: string;
  watch_re_scan: boolean;
  last_scanned_at: string;
  products_services_detected: string;
  channels_detected_json: string;
  market_signals_json: string;
  created_at: string;
  updated_at: string;
}

export interface ResearchFinding {
  finding_id: string;
  prospect_id: string;
  pillar: OpportunityPillar;
  evidence_tier: EvidenceTier;
  validation_status: ValidationStatus;
  title: string;
  detail: string;
  source_url: string;
  source_type: string;
  impact_weight: number;
  validated_by: string;
  created_at: string;
}

export interface ServiceOffering {
  service_id: string;
  slug: string;
  name: string;
  category: 'AUDIT' | 'BLUEPRINT' | 'IMPLEMENTATION' | 'PARTNERSHIP' | 'SAAS_FUTURE' | string;
  summary: string;
  scope_json: string;
  pricing_model: 'FIXED' | 'MONTHLY' | 'MILESTONE' | string;
  base_price: number;
  currency: string;
  duration_days: number;
  is_public: boolean;
  is_active: boolean;
}

export interface BlueprintInitiative {
  title: string;
  pillar: OpportunityPillar | string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  effort: 'LOW' | 'MEDIUM' | 'HIGH';
  rationale: string;
  requires_validation: boolean;
}

export interface BlueprintRoadmap {
  day30: string[];
  day60: string[];
  day90: string[];
}

export interface BlueprintKpi {
  metric: string;
  pillar: string;
  baseline_note: string;
  target_90d: string;
}

export interface GrowthBlueprint {
  blueprint_id: string;
  prospect_id: string;
  client_org_id: string;
  title: string;
  executive_summary: string;
  initiatives_json: string;
  roadmap_30_60_90_json: string;
  kpis_json: string;
  priority_matrix_json: string;
  matched_service_ids: string;
  status: BlueprintStatus;
  share_token: string;
  approved_by: string;
  approved_at: string;
  drive_doc_url: string;
  created_at: string;
}

export interface LineItem {
  service_id?: string;
  description: string;
  billing_type?: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface Proposal {
  proposal_id: string;
  blueprint_id: string;
  prospect_id: string;
  client_org_id: string;
  proposal_number: string;
  line_items_json: string;
  subtotal: number;
  discount_amount: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  currency: string;
  valid_until: string;
  status: ProposalStatus;
  approved_by: string;
  drive_doc_url: string;
  client_decision_note: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  project_id: string;
  org_id: string;
  proposal_id: string;
  blueprint_id: string;
  title: string;
  engagement_type: string;
  status: 'ONBOARDING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED';
  start_date: string;
  target_end_date: string;
  progress_pct: number;
  kpi_actuals_json: string;
}

export interface ProjectTask {
  task_id: string;
  project_id: string;
  org_id: string;
  phase: 'DAY_30' | 'DAY_60' | 'DAY_90';
  title: string;
  owner_role: string;
  due_date: string;
  status: 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE';
  deliverable_url: string;
}

export interface Invoice {
  invoice_id: string;
  org_id: string;
  proposal_id: string;
  invoice_number: string;
  line_items_json: string;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  currency: string;
  due_date: string;
  status: InvoiceStatus;
  payment_reference: string;
  verified_by: string;
  paid_at: string;
  created_at: string;
}

export interface Subscription {
  subscription_id: string;
  org_id: string;
  service_id: string;
  plan_name: string;
  monthly_fee: number;
  currency: string;
  billing_cycle: 'MONTHLY' | 'QUARTERLY';
  next_renewal_date: string;
  status: 'ACTIVE' | 'PAUSED' | 'CANCELLED';
  created_at: string;
}

export interface SupportTicket {
  ticket_id: string;
  org_id: string;
  requester_email: string;
  subject: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface GrowthRecord {
  record_id: string;
  record_type: 'REFERRAL' | 'EXPERIMENT';
  code_or_name: string;
  referrer_user_id: string;
  referred_email: string;
  conversion_stage: string;
  metric_target: string;
  metric_actual: string;
  status: string;
  created_at: string;
}

export interface NotificationItem {
  notification_id: string;
  user_id: string;
  title: string;
  message: string;
  channel: string;
  status: 'UNREAD' | 'READ' | string;
  link_route: string;
  created_at: string;
}

export interface AuditLogEntry {
  log_id: string;
  actor_user_id: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  status: 'SUCCESS' | 'DENIED' | 'ERROR';
  timestamp: string;
}

export interface SiteContentItem {
  content_id: string;
  section: SiteContentSection;
  title: string;
  subtitle_or_answer: string;
  media_type: SiteContentMediaType;
  media_url: string;
  cta_label: string;
  cta_route: string;
  sort_order: number;
  is_active: boolean;
  updated_at: string;
}

export interface QuotaStatus {
  gmailRemainingDailyQuota: number;
  activeTriggers: Array<{ id: string; handler: string; eventType: string }>;
  geminiStatus: {
    configured: boolean;
    connected: boolean;
    model: string;
    message: string;
  };
  checkedAt: string;
}

export interface PublicSiteData {
  hasAdmin: boolean;
  services: ServiceOffering[];
  heroSlides: SiteContentItem[];
  faqs: SiteContentItem[];
  socialLinks: SiteContentItem[];
}
