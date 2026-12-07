import { getConfiguredApiUrl, STORAGE_KEYS } from '../config/constants';
import type {
  ApiEnvelope,
  AuditLogEntry,
  ClientOrganization,
  GrowthBlueprint,
  GrowthRecord,
  Invoice,
  NotificationItem,
  OpportunityPillar,
  Project,
  ProjectTask,
  Proposal,
  Prospect,
  PublicSiteData,
  QuotaStatus,
  ResearchFinding,
  ServiceOffering,
  SiteContentItem,
  Subscription,
  SupportTicket,
  UserAccount,
} from '../types';

export class ApiError extends Error {
  public readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

let unauthorizedHandler: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler;
}

export function getStoredToken(): string {
  if (typeof window === 'undefined' || !window.localStorage) return '';
  return window.localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN) || '';
}

async function callBackend<T>(
  action: string,
  payload: Record<string, unknown> = {},
  includeToken = true
): Promise<T> {
  const apiUrl = getConfiguredApiUrl();
  if (!apiUrl) {
    throw new ApiError(
      'NOT_CONFIGURED',
      'Google Apps Script Web App URL is not configured. Open Connection Settings to link your deployed /exec backend.'
    );
  }

  const token = includeToken ? getStoredToken() : '';

  let response: Response;
  try {
    // text/plain avoids CORS OPTIONS preflight which Google Apps Script does not support
    response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action,
        token,
        payload,
      }),
    });
  } catch (err) {
    throw new ApiError(
      'NETWORK_ERROR',
      err instanceof Error ? `Network error reaching Apps Script backend: ${err.message}` : 'Network error reaching backend.'
    );
  }

  let envelope: ApiEnvelope<T>;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiError('INVALID_RESPONSE', `Backend returned HTTP ${response.status} with non-JSON body.`);
  }

  if (!envelope.success) {
    if (envelope.code === 'UNAUTHENTICATED' && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiError(envelope.code || 'BAD_REQUEST', envelope.message || 'Request failed.');
  }

  return envelope.data;
}

export interface AuthResponse {
  user: UserAccount;
  token: string;
  expires_at: string;
}

export interface AdminDashboardData {
  metrics: {
    totalProspects: number;
    qualifiedProspects: number;
    pendingBlueprintApprovals: number;
    pendingProposalApprovals: number;
    paymentVerificationsNeeded: number;
    openTickets: number;
    paidRevenueTotal: number;
    pendingInvoicesTotal: number;
    activeMrr: number;
  };
  prospects: Prospect[];
  pendingProposals: Proposal[];
  pendingBlueprints: GrowthBlueprint[];
  experiments: GrowthRecord[];
  referrals: GrowthRecord[];
  quotas: QuotaStatus;
}

export interface ClientPortalData {
  organization: ClientOrganization | null;
  projects: Project[];
  tasks: ProjectTask[];
  blueprints: GrowthBlueprint[];
  proposals: Proposal[];
  invoices: Invoice[];
  subscriptions: Subscription[];
  tickets: SupportTicket[];
  referrals: GrowthRecord[];
}

export interface ProspectDetailData {
  prospect: Prospect;
  findings: ResearchFinding[];
  blueprints: GrowthBlueprint[];
  proposals: Proposal[];
  matchedServices: ServiceOffering[];
  discoveryPrepBrief: {
    prospect: Prospect;
    generatedAt: string;
    verifiedFacts: ResearchFinding[];
    observationsAndAnalysis: ResearchFinding[];
    validationChecklist: Array<{ finding_id: string; pillar: string; question: string }>;
  };
}

export interface AdminSettingsData {
  services: ServiceOffering[];
  siteContent: SiteContentItem[];
  pillarWeights: Record<OpportunityPillar, number>;
  users: UserAccount[];
  auditLogs: AuditLogEntry[];
  backups: Array<{
    fileId: string;
    fileName: string;
    fileUrl: string;
    sizeBytes: number;
    createdAt: string;
  }>;
  quotas: QuotaStatus;
  spreadsheetId: string;
}

export const api = {
  // Public
  healthCheck: () =>
    callBackend<{ version: string; hasAdmin: boolean; timestamp: string }>('healthCheck', {}, false),

  getPublicSiteData: () => callBackend<PublicSiteData>('getPublicSiteData', {}, false),

  getBlueprintPreview: (share_token: string) =>
    callBackend<{
      blueprint_id: string;
      company_name: string;
      industry: string;
      title: string;
      executive_summary: string;
      initiatives_json: string;
      roadmap_30_60_90_json: string;
      kpis_json: string;
      approved_at: string;
    }>('getBlueprintPreview', { share_token }, false),

  submitAuditRequest: (payload: Record<string, unknown>) =>
    callBackend<{ prospect_id: string; scanned: boolean; message: string }>(
      'submitAuditRequest',
      payload,
      false
    ),

  submitContactTicket: (payload: Record<string, unknown>) =>
    callBackend<SupportTicket>('submitContactTicket', payload, false),

  registerClient: (payload: Record<string, unknown>) =>
    callBackend<AuthResponse>('registerClient', payload, false),

  login: (email: string, password: string) =>
    callBackend<AuthResponse>('login', { email, password }, false),

  requestPasswordReset: (email: string) =>
    callBackend<{ message: string }>('requestPasswordReset', { email }, false),

  bootstrapAdmin: (payload: { email: string; password: string; full_name: string }) =>
    callBackend<AuthResponse>('bootstrapAdmin', payload, false),

  // Authenticated Common
  logout: () => callBackend<{ loggedOut: boolean }>('logout', {}, true),

  getMe: () => callBackend<{ user: UserAccount; organization: ClientOrganization | null }>('getMe', {}, true),

  changePassword: (current_password: string, new_password: string) =>
    callBackend<{ updated: boolean }>('changePassword', { current_password, new_password }, true),

  getNotifications: () =>
    callBackend<{ notifications: NotificationItem[] }>('getNotifications', {}, true),

  markNotificationRead: (notification_id: string) =>
    callBackend<NotificationItem>('markNotificationRead', { notification_id }, true),

  // Client Portal
  getClientPortalData: (org_id?: string) =>
    callBackend<ClientPortalData>('getClientPortalData', org_id ? { org_id } : {}, true),

  updateClientProfile: (payload: Record<string, unknown>) =>
    callBackend<{ organization: ClientOrganization }>('updateClientProfile', payload, true),

  clientRespondProposal: (proposal_id: string, decision: 'ACCEPTED' | 'DECLINED', note: string) =>
    callBackend<{ proposal: Proposal; onboarding: unknown }>(
      'clientRespondProposal',
      { proposal_id, decision, note },
      true
    ),

  submitPaymentReference: (invoice_id: string, payment_reference: string) =>
    callBackend<Invoice>('submitPaymentReference', { invoice_id, payment_reference }, true),

  createClientTicket: (payload: Record<string, unknown>) =>
    callBackend<SupportTicket>('createClientTicket', payload, true),

  // Analyst & Admin Operations
  getAdminDashboardData: () => callBackend<AdminDashboardData>('getAdminDashboardData', {}, true),

  listProspects: () => callBackend<{ prospects: Prospect[] }>('listProspects', {}, true),

  getProspectDetail: (prospect_id: string) =>
    callBackend<ProspectDetailData>('getProspectDetail', { prospect_id }, true),

  discoverProspectsOSM: (payload: Record<string, unknown>) =>
    callBackend<{ discoveredCount: number; prospects: Prospect[]; sourceNote: string }>(
      'discoverProspectsOSM',
      payload,
      true
    ),

  createProspect: (payload: Record<string, unknown>) =>
    callBackend<Prospect>('createProspect', payload, true),

  importProspectsBatch: (rows: Array<Record<string, unknown>>) =>
    callBackend<{ importedCount: number; prospects: Prospect[] }>(
      'importProspectsBatch',
      { rows },
      true
    ),

  updateProspect: (payload: Record<string, unknown>) =>
    callBackend<Prospect>('updateProspect', payload, true),

  scanProspectWebsite: (prospect_id: string) =>
    callBackend<{
      scanned: boolean;
      aiSource?: string;
      aiNote?: string;
      statusCode?: number;
      error?: string;
      prospect: Prospect;
      findingsCount?: number;
    }>('scanProspectWebsite', { prospect_id }, true),

  addResearchFinding: (payload: Record<string, unknown>) =>
    callBackend<ResearchFinding>('addResearchFinding', payload, true),

  validateFinding: (payload: Record<string, unknown>) =>
    callBackend<ResearchFinding>('validateFinding', payload, true),

  generateBlueprint: (prospect_id: string) =>
    callBackend<{ blueprint: GrowthBlueprint; aiSource: string; aiNote: string }>(
      'generateBlueprint',
      { prospect_id },
      true
    ),

  updateBlueprint: (payload: Record<string, unknown>) =>
    callBackend<GrowthBlueprint>('updateBlueprint', payload, true),

  listBlueprintsAndProposals: () =>
    callBackend<{
      blueprints: GrowthBlueprint[];
      proposals: Proposal[];
      prospects: Prospect[];
      services: ServiceOffering[];
      clients: ClientOrganization[];
    }>('listBlueprintsAndProposals', {}, true),

  createProposal: (payload: Record<string, unknown>) =>
    callBackend<Proposal>('createProposal', payload, true),

  draftOutreach: (prospect_id: string) =>
    callBackend<{ source: string; subject: string; body: string }>(
      'draftOutreach',
      { prospect_id },
      true
    ),

  scheduleMeeting: (payload: Record<string, unknown>) =>
    callBackend<{
      eventId: string;
      title: string;
      startTime: string;
      endTime: string;
      guestEmail: string;
    }>('scheduleMeeting', payload, true),

  listPipelineAndDelivery: () =>
    callBackend<{
      prospects: Prospect[];
      clients: ClientOrganization[];
      projects: Project[];
      tasks: ProjectTask[];
      invoices: Invoice[];
      subscriptions: Subscription[];
      tickets: SupportTicket[];
    }>('listPipelineAndDelivery', {}, true),

  updateTaskStatus: (task_id: string, status: string, deliverable_url?: string) =>
    callBackend<ProjectTask>('updateTaskStatus', { task_id, status, deliverable_url }, true),

  updateSupportTicket: (payload: Record<string, unknown>) =>
    callBackend<SupportTicket>('updateSupportTicket', payload, true),

  // Admin Governance
  approveBlueprint: (blueprint_id: string, share_publicly: boolean, export_doc: boolean) =>
    callBackend<GrowthBlueprint>(
      'approveBlueprint',
      { blueprint_id, share_publicly, export_doc },
      true
    ),

  approveProposal: (proposal_id: string) =>
    callBackend<Proposal>('approveProposal', { proposal_id }, true),

  sendProposal: (proposal_id: string, recipient_email: string) =>
    callBackend<Proposal>('sendProposal', { proposal_id, recipient_email }, true),

  verifyInvoicePayment: (invoice_id: string) =>
    callBackend<Invoice>('verifyInvoicePayment', { invoice_id }, true),

  updateSubscriptionStatus: (subscription_id: string, status: string) =>
    callBackend<Subscription>('updateSubscriptionStatus', { subscription_id, status }, true),

  createGrowthExperiment: (payload: Record<string, unknown>) =>
    callBackend<GrowthRecord>('createGrowthExperiment', payload, true),

  getAdminSettingsData: () => callBackend<AdminSettingsData>('getAdminSettingsData', {}, true),

  saveService: (payload: Record<string, unknown>) =>
    callBackend<ServiceOffering>('saveService', payload, true),

  saveSiteContent: (payload: Record<string, unknown>) =>
    callBackend<SiteContentItem | { deleted: boolean }>('saveSiteContent', payload, true),

  savePillarWeights: (weights: Record<OpportunityPillar, number>) =>
    callBackend<Record<OpportunityPillar, number>>('savePillarWeights', { weights }, true),

  createTeamUser: (payload: Record<string, unknown>) =>
    callBackend<UserAccount>('createTeamUser', payload, true),

  updateUserStatusOrRole: (payload: Record<string, unknown>) =>
    callBackend<UserAccount>('updateUserStatusOrRole', payload, true),

  runDailyAutomationNow: () =>
    callBackend<{
      staleProposals: number;
      markedOverdue: number;
      upcomingRenewals: number;
      rescannedCount: number;
      summary: string;
    }>('runDailyAutomationNow', {}, true),

  installTriggers: () => callBackend<QuotaStatus>('installTriggers', {}, true),

  exportBackup: () =>
    callBackend<{
      fileId: string;
      fileName: string;
      fileUrl: string;
      prunedOldBackups: number;
      exportedAt: string;
    }>('exportBackup', {}, true),

  saveRuntimeProperty: (key: string, value: string) =>
    callBackend<{ saved: boolean; key: string }>('saveRuntimeProperty', { key, value }, true),
};
