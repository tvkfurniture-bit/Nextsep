import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Calendar,
  Compass,
  Copy,
  LifeBuoy,
  Play,
  RefreshCw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import {
  DataTable,
  ErrorBanner,
  LoadingState,
  Modal,
  StatusPill,
} from '../../components/UI';
import type { Prospect, QuotaStatus, SupportTicket } from '../../types';

export const AutomationAndAIPage: React.FC<{ onNavigate?: (route: string) => void }> = ({
  onNavigate,
}) => {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [quotas, setQuotas] = useState<QuotaStatus | null>(null);
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [runningSweep, setRunningSweep] = useState(false);
  const [lastSweepSummary, setLastSweepSummary] = useState('');

  // AI Outreach Assistant
  const [selectedProspectId, setSelectedProspectId] = useState('');
  const [draftingOutreach, setDraftingOutreach] = useState(false);
  const [outreachDraft, setOutreachDraft] = useState<{
    source: string;
    subject: string;
    body: string;
  } | null>(null);

  // Calendar Meeting Scheduler
  const [mtgTitle, setMtgTitle] = useState('NextStep Discovery & Evidence Validation Call');
  const [mtgGuestEmail, setMtgGuestEmail] = useState('');
  const [mtgStart, setMtgStart] = useState('');
  const [mtgDuration, setMtgDuration] = useState(30);
  const [mtgNotes, setMtgNotes] = useState('');
  const [scheduling, setScheduling] = useState(false);

  // Support ticket edit modal
  const [editingTicket, setEditingTicket] = useState<SupportTicket | null>(null);
  const [ticketStatus, setTicketStatus] = useState('IN_PROGRESS');
  const [ticketNotes, setTicketNotes] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      // Use listProspects() directly to guarantee all prospects are retrieved
      const [dash, prospectsRes, pipe] = await Promise.all([
        api.getAdminDashboardData(),
        api.listProspects(),
        api.listPipelineAndDelivery(),
      ]);

      setQuotas(dash.quotas);
      const allProspects = prospectsRes.prospects || [];
      setProspects(allProspects);
      setTickets(pipe.tickets || []);

      if (allProspects.length > 0) {
        setSelectedProspectId((prev) => prev || allProspects[0].prospect_id);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load automation workspace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleInstallTriggers = async () => {
    const ok = await toast.confirm({
      title: 'Install Scheduled Apps Script Triggers',
      message:
        'This will idempotently install the Daily Operations Sweep (08:00 UTC) and Weekly Backup (Sunday 02:00 UTC) triggers, replacing older duplicates.',
      confirmLabel: 'Install Triggers',
    });
    if (!ok) return;
    try {
      const updatedQuotas = await api.installTriggers();
      setQuotas(updatedQuotas);
      toast.success('Daily & weekly scheduled triggers installed.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Trigger installation failed.');
    }
  };

  const handleRunDailyNow = async () => {
    setRunningSweep(true);
    try {
      const res = await api.runDailyAutomationNow();
      setLastSweepSummary(res.summary);
      toast.success('Daily automation sweep completed.');
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Automation run failed.');
    } finally {
      setRunningSweep(false);
    }
  };

  const handleDraftOutreach = async () => {
    if (!selectedProspectId) {
      toast.warning('Please select a prospect from the dropdown first.');
      return;
    }
    setDraftingOutreach(true);
    try {
      const res = await api.draftOutreach(selectedProspectId);
      setOutreachDraft(res);
      toast.success(`Outreach draft generated (${res.source}). Review before sending.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to draft outreach.');
    } finally {
      setDraftingOutreach(false);
    }
  };

  const handleScheduleMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    setScheduling(true);
    try {
      const res = await api.scheduleMeeting({
        title: mtgTitle,
        guest_email: mtgGuestEmail,
        start_iso: new Date(mtgStart).toISOString(),
        duration_minutes: mtgDuration,
        description: mtgNotes,
      });
      toast.success(`Calendar event created (${res.title}).`);
      setMtgGuestEmail('');
      setMtgNotes('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to schedule Calendar event.');
    } finally {
      setScheduling(false);
    }
  };

  const handleSaveTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;
    try {
      await api.updateSupportTicket({
        ticket_id: editingTicket.ticket_id,
        status: ticketStatus,
        admin_notes: ticketNotes,
      });
      toast.success(`Updated ticket ${editingTicket.ticket_id}.`);
      setEditingTicket(null);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ticket update failed.');
    }
  };

  if (loading) return <LoadingState label="Loading Automation Centre & AI Desk..." />;
  if (errorMsg) return <ErrorBanner message={errorMsg} onRetry={() => void loadData()} />;

  const selectedProspect = prospects.find((p) => p.prospect_id === selectedProspectId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Automation Triggers & Quotas */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Zap size={18} color="var(--brand-600)" />
            <h3 style={{ margin: 0 }}>Automation Centre &amp; Free Google Quotas</h3>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void loadData()}>
              <RefreshCw size={14} /> Refresh
            </button>
            {isAdmin && (
              <>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleInstallTriggers()}>
                  <Activity size={14} /> Install Scheduled Triggers
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={runningSweep}
                  onClick={() => void handleRunDailyNow()}
                >
                  <Play size={14} /> {runningSweep ? 'Running...' : 'Run Daily Sweep Now'}
                </button>
              </>
            )}
          </div>
        </div>
        <div className="card-body">
          {lastSweepSummary && <div className="info-banner text-sm">{lastSweepSummary}</div>}
          <div className="grid-3">
            <div className="stat-card">
              <div className="stat-label">Remaining Daily Gmail Quota</div>
              <div className="stat-value mono">{quotas?.gmailRemainingDailyQuota ?? '—'}</div>
              <div className="text-xs text-muted">Free Gmail baseline cap: 100/day</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Scheduled Triggers Active</div>
              <div className="stat-value mono">{quotas?.activeTriggers.length ?? 0}</div>
              <div className="text-xs text-muted">
                {quotas?.activeTriggers.map((t) => t.handler).join(', ') || 'None installed yet'}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Gemini Free-Tier AI</div>
              <div style={{ marginTop: 6 }}>
                <StatusPill status={quotas?.geminiStatus.connected ? 'ACTIVE' : 'UNVALIDATED'} />
              </div>
              <div className="text-xs text-muted" style={{ marginTop: 6 }}>
                {quotas?.geminiStatus.message}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Outreach Assistant + Google Calendar Scheduler */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Sparkles size={18} color="var(--violet-700)" />
            <h3 style={{ margin: 0 }}>AI Outreach Assistant (Human-Reviewed)</h3>
          </div>
          <p className="text-xs text-muted" style={{ marginBottom: '1rem' }}>
            Drafts personalised outreach citing ONLY verified observations and open diagnostic questions for
            assumptions. Nothing is ever auto-sent without human review.
          </p>

          {prospects.length === 0 ? (
            <div className="card card-body" style={{ background: 'var(--surface-subtle)', textAlign: 'center', padding: '1.5rem 1rem' }}>
              <Compass size={24} color="var(--brand-600)" style={{ margin: '0 auto 8px' }} />
              <strong className="text-sm" style={{ display: 'block', marginBottom: 4 }}>
                No Prospects Discovered Yet
              </strong>
              <p className="text-xs text-muted" style={{ marginBottom: '1rem' }}>
                Discover or add target businesses in Prospect Intelligence first to populate this outreach assistant.
              </p>
              {onNavigate && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate('/admin/prospects')}
                >
                  Go to Prospect Intelligence
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="ai-pro">
                  Select Prospect ({prospects.length} available)
                </label>
                <select
                  id="ai-pro"
                  className="form-select"
                  value={selectedProspectId}
                  onChange={(e) => {
                    setSelectedProspectId(e.target.value);
                    setOutreachDraft(null);
                  }}
                >
                  <option value="">-- Choose a target business --</option>
                  {prospects.map((p) => (
                    <option key={p.prospect_id} value={p.prospect_id}>
                      {p.company_name} — {p.industry} (Fit: {p.opportunity_fit_score} | Conf: {p.evidence_confidence_score})
                    </option>
                  ))}
                </select>
              </div>

              {selectedProspect && (
                <div
                  className="card card-body"
                  style={{
                    background: 'var(--surface-subtle)',
                    padding: '0.75rem',
                    marginBottom: '1rem',
                    fontSize: '0.82rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong>{selectedProspect.company_name}</strong>
                    <StatusPill status={selectedProspect.pipeline_stage} />
                  </div>
                  <div className="text-muted">
                    {selectedProspect.website_url || 'No website logged'} • Location: {selectedProspect.location || 'Remote'}
                  </div>
                  <div className="mono text-xs" style={{ marginTop: 4, display: 'flex', gap: '1rem' }}>
                    <span>Fit Score: <strong>{selectedProspect.opportunity_fit_score}/100</strong></span>
                    <span>Confidence: <strong>{selectedProspect.evidence_confidence_score}/100</strong></span>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={draftingOutreach || !selectedProspectId}
                onClick={() => void handleDraftOutreach()}
                style={{ marginBottom: '1rem' }}
              >
                <Sparkles size={14} /> {draftingOutreach ? 'Drafting from Evidence...' : 'Generate Outreach Draft'}
              </button>
            </>
          )}

          {outreachDraft && (
            <div className="card card-body" style={{ background: 'var(--surface-subtle)', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span className="badge badge-ai">{outreachDraft.source}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    void navigator.clipboard.writeText(
                      `Subject: ${outreachDraft.subject}\n\n${outreachDraft.body}`
                    );
                    toast.success('Copied outreach draft.');
                  }}
                >
                  <Copy size={12} /> Copy
                </button>
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input
                  className="form-input"
                  value={outreachDraft.subject}
                  onChange={(e) =>
                    setOutreachDraft((prev) => (prev ? { ...prev, subject: e.target.value } : null))
                  }
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Message Body</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: 160 }}
                  value={outreachDraft.body}
                  onChange={(e) =>
                    setOutreachDraft((prev) => (prev ? { ...prev, body: e.target.value } : null))
                  }
                />
              </div>
            </div>
          )}
        </div>

        <div className="card card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Calendar size={18} color="var(--emerald-600)" />
            <h3 style={{ margin: 0 }}>Google Calendar Discovery Scheduler</h3>
          </div>
          <form onSubmit={handleScheduleMeeting}>
            <div className="form-group">
              <label className="form-label" htmlFor="cal-title">Meeting Title *</label>
              <input id="cal-title" className="form-input" required value={mtgTitle} onChange={(e) => setMtgTitle(e.target.value)} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="cal-guest">Guest Email (Optional)</label>
                <input id="cal-guest" type="email" className="form-input" value={mtgGuestEmail} onChange={(e) => setMtgGuestEmail(e.target.value)} placeholder="prospect@company.com" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="cal-dur">Duration (Mins)</label>
                <input id="cal-dur" type="number" min={15} max={180} className="form-input" value={mtgDuration} onChange={(e) => setMtgDuration(Number(e.target.value))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cal-start">Date &amp; Time *</label>
              <input id="cal-start" type="datetime-local" className="form-input" required value={mtgStart} onChange={(e) => setMtgStart(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cal-notes">Agenda / Assumptions to Validate</label>
              <textarea id="cal-notes" className="form-textarea" value={mtgNotes} onChange={(e) => setMtgNotes(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={scheduling}>
              {scheduling ? 'Creating Event...' : 'Create Google Calendar Event'}
            </button>
          </form>
        </div>
      </div>

      {/* Support Ticket Resolution Desk */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <LifeBuoy size={18} color="var(--brand-600)" />
            <h3 style={{ margin: 0 }}>Support &amp; Contact Desk ({tickets.length})</h3>
          </div>
        </div>
        <div className="card-body">
          <DataTable
            rows={tickets}
            rowKey={(t) => t.ticket_id}
            emptyTitle="No support tickets"
            emptyDescription="Inbound contact inquiries and client support requests appear here."
            columns={[
              { key: 'id', header: 'ID', render: (t) => <span className="mono text-xs">{t.ticket_id}</span> },
              {
                key: 'subj',
                header: 'Subject & Email',
                render: (t) => (
                  <div>
                    <strong>{t.subject}</strong>
                    <div className="text-xs text-muted">{t.requester_email} • {t.category}</div>
                  </div>
                ),
              },
              { key: 'prio', header: 'Priority', render: (t) => <StatusPill status={t.priority} /> },
              { key: 'status', header: 'Status', render: (t) => <StatusPill status={t.status} /> },
              {
                key: 'act',
                header: 'Manage',
                render: (t) => (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setEditingTicket(t);
                      setTicketStatus(t.status);
                      setTicketNotes(t.admin_notes || '');
                    }}
                  >
                    Respond
                  </button>
                ),
              },
            ]}
          />
        </div>
      </div>

      <Modal
        open={Boolean(editingTicket)}
        onClose={() => setEditingTicket(null)}
        title={`Manage Ticket ${editingTicket?.ticket_id || ''}`}
      >
        {editingTicket && (
          <form onSubmit={handleSaveTicket}>
            <p className="text-sm"><strong>{editingTicket.subject}</strong></p>
            <p className="text-xs text-muted">{editingTicket.description}</p>
            <div className="form-group">
              <label className="form-label" htmlFor="tk-st">Status</label>
              <select id="tk-st" className="form-select" value={ticketStatus} onChange={(e) => setTicketStatus(e.target.value)}>
                <option value="OPEN">OPEN</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="tk-nt">Resolution Notes (Visible to Client)</label>
              <textarea id="tk-nt" className="form-textarea" value={ticketNotes} onChange={(e) => setTicketNotes(e.target.value)} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setEditingTicket(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Update Ticket</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
