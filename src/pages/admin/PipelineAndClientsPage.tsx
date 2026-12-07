import React, { useCallback, useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, CreditCard, Layers, RefreshCw } from 'lucide-react';
import { formatCurrency, PIPELINE_STAGES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import {
  DataTable,
  ErrorBanner,
  LoadingState,
  ScoreBar,
  StatusPill,
} from '../../components/UI';
import type {
  ClientOrganization,
  Invoice,
  PipelineStage,
  Project,
  ProjectTask,
  Prospect,
  Subscription,
} from '../../types';

export const PipelineAndClientsPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [clients, setClients] = useState<ClientOrganization[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'PIPELINE' | 'DELIVERY' | 'BILLING'>('PIPELINE');

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.listPipelineAndDelivery();
      setProspects(res.prospects || []);
      setClients(res.clients || []);
      setProjects(res.projects || []);
      setTasks(res.tasks || []);
      setInvoices(res.invoices || []);
      setSubscriptions(res.subscriptions || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load pipeline & delivery data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const orgName = (orgId: string) =>
    clients.find((c) => c.org_id === orgId)?.company_name || orgId;

  const handleStageChange = async (prospectId: string, nextStage: PipelineStage) => {
    try {
      await api.updateProspect({ prospect_id: prospectId, pipeline_stage: nextStage });
      setProspects((prev) =>
        prev.map((p) => (p.prospect_id === prospectId ? { ...p, pipeline_stage: nextStage } : p))
      );
      toast.success(`Moved prospect to ${nextStage.replace(/_/g, ' ')}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Stage update failed.');
    }
  };

  const handleTaskStatus = async (taskId: string, status: string) => {
    try {
      await api.updateTaskStatus(taskId, status);
      toast.success(`Task marked ${status}. Project progress recalculated.`);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Task update failed.');
    }
  };

  const handleVerifyPaid = async (inv: Invoice) => {
    const ok = await toast.confirm({
      title: 'Verify Invoice Settlement',
      message: `Confirm receipt of ${formatCurrency(inv.total_amount, inv.currency)} for ${inv.invoice_number}${inv.payment_reference ? ` (Ref: ${inv.payment_reference})` : ''}?`,
      confirmLabel: 'Mark Invoice Paid',
    });
    if (!ok) return;
    try {
      await api.verifyInvoicePayment(inv.invoice_id);
      toast.success(`${inv.invoice_number} verified as PAID.`);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Verification failed.');
    }
  };

  const handleSubscriptionChange = async (subId: string, status: string) => {
    try {
      await api.updateSubscriptionStatus(subId, status);
      toast.success(`Subscription updated to ${status}.`);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Subscription update failed.');
    }
  };

  if (loading) return <LoadingState label="Loading Sales Pipeline & Client Delivery..." />;
  if (errorMsg) return <ErrorBanner message={errorMsg} onRetry={() => void loadData()} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0 }}>Pipeline, Client Delivery &amp; Revenue</h2>
          <div className="text-xs text-muted">
            Track prospects through conversion, deliver 30/60/90 milestones, and verify deterministic
            invoices &amp; partnerships.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'PIPELINE' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('PIPELINE')}
          >
            <Briefcase size={14} /> Pipeline Board ({prospects.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'DELIVERY' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('DELIVERY')}
          >
            <Layers size={14} /> Clients &amp; Tasks ({projects.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'BILLING' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('BILLING')}
          >
            <CreditCard size={14} /> Invoices &amp; Retainers ({invoices.length})
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void loadData()}>
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* TAB 1: KANBAN PIPELINE */}
      {activeTab === 'PIPELINE' && (
        <div className="kanban-board">
          {PIPELINE_STAGES.map((stage) => {
            const items = prospects.filter((p) => p.pipeline_stage === stage.id);
            return (
              <div key={stage.id} className="kanban-column">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <strong className="text-xs" style={{ textTransform: 'uppercase' }}>{stage.label}</strong>
                  <span className="badge badge-neutral">{items.length}</span>
                </div>
                {items.length === 0 ? (
                  <div className="text-xs text-muted" style={{ padding: '0.75rem 0', textAlign: 'center' }}>
                    Empty
                  </div>
                ) : (
                  items.map((p) => (
                    <div key={p.prospect_id} className="kanban-card">
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 3 }}>
                        {p.company_name}
                      </div>
                      <div className="text-xs text-muted" style={{ marginBottom: 6 }}>
                        {p.industry} • {p.location || 'Remote'}
                      </div>
                      <div className="text-xs mono" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span>Fit: {p.opportunity_fit_score}</span>
                        <span>Conf: {p.evidence_confidence_score}</span>
                      </div>
                      <select
                        className="form-select"
                        style={{ padding: '0.3rem 0.5rem', fontSize: '0.78rem' }}
                        value={p.pipeline_stage}
                        onChange={(e) => void handleStageChange(p.prospect_id, e.target.value as PipelineStage)}
                      >
                        {PIPELINE_STAGES.map((st) => (
                          <option key={st.id} value={st.id}>
                            Move to: {st.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: CLIENTS, PROJECTS & TASKS */}
      {activeTab === 'DELIVERY' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Active Client Organisations ({clients.length})</h3>
            </div>
            <div className="card-body">
              <DataTable
                rows={clients}
                rowKey={(c) => c.org_id}
                emptyTitle="No client organisations yet"
                emptyDescription="Client workspaces are created on registration or proposal acceptance."
                columns={[
                  { key: 'name', header: 'Company', render: (c) => <strong>{c.company_name}</strong> },
                  { key: 'ind', header: 'Industry', render: (c) => c.industry },
                  { key: 'contact', header: 'Primary Contact', render: (c) => `${c.primary_contact_name} (${c.primary_email})` },
                  { key: 'status', header: 'Status', render: (c) => <StatusPill status={c.status} /> },
                ]}
              />
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Implementation Projects ({projects.length})</h3>
            </div>
            <div className="card-body">
              <DataTable
                rows={projects}
                rowKey={(p) => p.project_id}
                emptyTitle="No active projects"
                emptyDescription="Accepting a commercial proposal provisions a 30/60/90-day project automatically."
                columns={[
                  { key: 'title', header: 'Project', render: (p) => <strong>{p.title}</strong> },
                  { key: 'org', header: 'Client', render: (p) => orgName(p.org_id) },
                  { key: 'dates', header: 'Window', render: (p) => <span className="mono text-xs">{p.start_date} → {p.target_end_date}</span> },
                  { key: 'prog', header: 'Progress', render: (p) => <div style={{ minWidth: 140 }}><ScoreBar label="" score={p.progress_pct} /></div> },
                  { key: 'status', header: 'Status', render: (p) => <StatusPill status={p.status} /> },
                ]}
              />
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>30 / 60 / 90 Delivery Tasks ({tasks.length})</h3>
            </div>
            <div className="card-body">
              <DataTable
                rows={tasks}
                rowKey={(t) => t.task_id}
                emptyTitle="No delivery tasks"
                emptyDescription="Project milestones appear here once a client accepts a Blueprint proposal."
                columns={[
                  { key: 'phase', header: 'Phase', render: (t) => <span className="badge badge-neutral">{t.phase}</span> },
                  { key: 'client', header: 'Client', render: (t) => orgName(t.org_id) },
                  { key: 'title', header: 'Task', render: (t) => <strong>{t.title}</strong> },
                  { key: 'due', header: 'Due', render: (t) => <span className="mono text-xs">{t.due_date}</span> },
                  {
                    key: 'status',
                    header: 'Update Status',
                    render: (t) => (
                      <select
                        className="form-select"
                        style={{ padding: '0.28rem 0.45rem', fontSize: '0.8rem', minWidth: 130 }}
                        value={t.status}
                        onChange={(e) => void handleTaskStatus(t.task_id, e.target.value)}
                      >
                        <option value="TODO">TODO</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="BLOCKED">BLOCKED</option>
                        <option value="DONE">DONE</option>
                      </select>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: INVOICES & SUBSCRIPTIONS */}
      {activeTab === 'BILLING' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Deterministic Invoice Ledger ({invoices.length})</h3>
            </div>
            <div className="card-body">
              <DataTable
                rows={invoices}
                rowKey={(i) => i.invoice_id}
                emptyTitle="No invoices generated"
                emptyDescription="Invoices are issued automatically upon client proposal acceptance."
                columns={[
                  { key: 'num', header: 'Invoice #', render: (i) => <strong className="mono">{i.invoice_number}</strong> },
                  { key: 'client', header: 'Client', render: (i) => orgName(i.org_id) },
                  { key: 'total', header: 'Total', render: (i) => <strong className="mono">{formatCurrency(i.total_amount, i.currency)}</strong> },
                  { key: 'ref', header: 'Payment Ref', render: (i) => <span className="mono text-xs">{i.payment_reference || '—'}</span> },
                  { key: 'status', header: 'Status', render: (i) => <StatusPill status={i.status} /> },
                  {
                    key: 'action',
                    header: 'Verification',
                    render: (i) =>
                      isAdmin && i.status !== 'PAID' && i.status !== 'VOID' ? (
                        <button
                          type="button"
                          className="btn btn-success btn-sm"
                          onClick={() => void handleVerifyPaid(i)}
                        >
                          <CheckCircle2 size={13} /> Verify Paid
                        </button>
                      ) : (
                        <span className="text-xs text-muted">{i.paid_at ? `Paid ${i.paid_at.slice(0, 10)}` : '—'}</span>
                      ),
                  },
                ]}
              />
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Ongoing Growth-Management Partnerships ({subscriptions.length})</h3>
            </div>
            <div className="card-body">
              <DataTable
                rows={subscriptions}
                rowKey={(s) => s.subscription_id}
                emptyTitle="No recurring partnerships active"
                emptyDescription="Monthly partnerships activate when an invoice containing a MONTHLY service is verified paid."
                columns={[
                  { key: 'client', header: 'Client', render: (s) => orgName(s.org_id) },
                  { key: 'plan', header: 'Plan', render: (s) => <strong>{s.plan_name}</strong> },
                  { key: 'fee', header: 'Monthly Fee', render: (s) => <span className="mono">{formatCurrency(s.monthly_fee, s.currency)}</span> },
                  { key: 'renew', header: 'Next Renewal', render: (s) => <span className="mono text-xs">{s.next_renewal_date}</span> },
                  { key: 'status', header: 'Status', render: (s) => <StatusPill status={s.status} /> },
                  {
                    key: 'act',
                    header: 'Manage',
                    render: (s) =>
                      isAdmin ? (
                        <select
                          className="form-select"
                          style={{ padding: '0.28rem 0.45rem', fontSize: '0.8rem' }}
                          value={s.status}
                          onChange={(e) => void handleSubscriptionChange(s.subscription_id, e.target.value)}
                        >
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="PAUSED">PAUSED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      ) : (
                        <StatusPill status={s.status} />
                      ),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
