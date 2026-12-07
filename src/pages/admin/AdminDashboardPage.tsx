import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { formatCurrency, PIPELINE_STAGES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api, type AdminDashboardData } from '../../services/api';
import {
  DataTable,
  ErrorBanner,
  LoadingState,
  Modal,
  StatusPill,
} from '../../components/UI';
import { ProspectQuadrantMatrix } from '../../components/OpportunityVisuals';

export const AdminDashboardPage: React.FC<{ onNavigate: (route: string) => void }> = ({
  onNavigate,
}) => {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [expModalOpen, setExpModalOpen] = useState(false);
  const [expName, setExpName] = useState('');
  const [expChannel, setExpChannel] = useState('OUTBOUND_EVIDENCE_BRIEF');
  const [expTarget, setExpTarget] = useState('');
  const [savingExp, setSavingExp] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.getAdminDashboardData();
      setData(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load Admin Dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleAddExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingExp(true);
    try {
      await api.createGrowthExperiment({
        name: expName,
        channel: expChannel,
        metric_target: expTarget,
      });
      toast.success('60–90 day growth experiment recorded.');
      setExpModalOpen(false);
      setExpName('');
      setExpTarget('');
      await loadDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create experiment.');
    } finally {
      setSavingExp(false);
    }
  };

  if (loading) return <LoadingState label="Loading Command Centre telemetry..." />;
  if (errorMsg) return <ErrorBanner message={errorMsg} onRetry={() => void loadDashboard()} />;
  if (!data) return null;

  const m = data.metrics;
  const totalApprovals =
    m.pendingBlueprintApprovals + m.pendingProposalApprovals + m.paymentVerificationsNeeded;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Executive Command Centre</h2>
          <div className="text-xs text-muted">
            Live pipeline telemetry, human-approval governance, and Google free-tier quota status.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void loadDashboard()}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('/admin/prospects')}>
            Discover &amp; Scan Prospects <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-label">Prospects Researched</div>
          <div className="stat-value">{m.totalProspects}</div>
          <div className="text-xs text-muted">{m.qualifiedProspects} qualified (Fit ≥ 55)</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Human Approvals Needed</div>
          <div className="stat-value" style={{ color: totalApprovals > 0 ? 'var(--amber-700)' : undefined }}>
            {totalApprovals}
          </div>
          <div className="text-xs text-muted">
            {m.pendingBlueprintApprovals} blueprints • {m.pendingProposalApprovals} proposals •{' '}
            {m.paymentVerificationsNeeded} payments
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Verified Paid Revenue</div>
          <div className="stat-value mono" style={{ fontSize: '1.45rem', color: 'var(--emerald-700)' }}>
            {formatCurrency(m.paidRevenueTotal)}
          </div>
          <div className="text-xs text-muted">
            Pending invoices: {formatCurrency(m.pendingInvoicesTotal)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Partnership MRR</div>
          <div className="stat-value mono" style={{ fontSize: '1.45rem' }}>
            {formatCurrency(m.activeMrr)}
          </div>
          <div className="text-xs text-muted">{m.openTickets} open support tickets</div>
        </div>
      </div>

      {/* 2x2 Matrix + Governance Queue */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <ProspectQuadrantMatrix
          prospects={data.prospects}
          onSelectProspect={() => onNavigate('/admin/prospects')}
        />

        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldAlert size={18} color="var(--amber-700)" />
              <h3 style={{ margin: 0 }}>Human-in-the-Loop Governance Queue</h3>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.75rem', background: 'var(--surface-subtle)', borderRadius: 'var(--radius-sm)' }}>
              <div>
                <strong className="text-sm">Blueprints Pending Approval</strong>
                <div className="text-xs text-muted">{m.pendingBlueprintApprovals} draft(s) awaiting Admin review</div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('/admin/blueprints')}>
                Review
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.75rem', background: 'var(--surface-subtle)', borderRadius: 'var(--radius-sm)' }}>
              <div>
                <strong className="text-sm">Proposals Pending Approval</strong>
                <div className="text-xs text-muted">{m.pendingProposalApprovals} commercial quote(s) locked until approved</div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('/admin/blueprints')}>
                Approve
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.75rem', background: 'var(--surface-subtle)', borderRadius: 'var(--radius-sm)' }}>
              <div>
                <strong className="text-sm">Invoice Payments to Verify</strong>
                <div className="text-xs text-muted">{m.paymentVerificationsNeeded} client remittance reference(s)</div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('/admin/pipeline')}>
                Verify
              </button>
            </div>

            <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '0.25rem 0' }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 4 }}>
              <Activity size={16} color="var(--brand-600)" />
              <strong className="text-sm">Free Google Environment &amp; Quota Health</strong>
            </div>
            <div className="text-xs text-muted" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div>
                • Remaining Daily Gmail Quota:{' '}
                <strong className="mono">{data.quotas.gmailRemainingDailyQuota}</strong> emails
              </div>
              <div>
                • Gemini Free-Tier AI:{' '}
                <StatusPill status={data.quotas.geminiStatus.connected ? 'ACTIVE' : 'UNVALIDATED'} />{' '}
                <span>{data.quotas.geminiStatus.message}</span>
              </div>
              <div>
                • Scheduled Triggers Active:{' '}
                <strong className="mono">{data.quotas.activeTriggers.length}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline Funnel Strip */}
      <div className="card">
        <div className="card-header">
          <h3 style={{ margin: 0 }}>Sales Pipeline Stage Distribution</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('/admin/pipeline')}>
            Open Pipeline Board <ArrowRight size={14} />
          </button>
        </div>
        <div className="card-body">
          <div className="grid-4">
            {PIPELINE_STAGES.map((st) => {
              const count = data.prospects.filter((p) => p.pipeline_stage === st.id).length;
              return (
                <div key={st.id} className="stat-card" style={{ padding: '0.75rem 0.9rem' }}>
                  <div className="text-xs text-muted" style={{ fontWeight: 700 }}>{st.label}</div>
                  <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 800 }}>{count}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 60-90 Day Growth Experiments & Referral Attribution */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FlaskConical size={18} color="var(--violet-700)" />
            <h3 style={{ margin: 0 }}>60–90 Day Measurable Growth Experiments &amp; Referrals</h3>
          </div>
          {isAdmin && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setExpModalOpen(true)}>
              New Experiment
            </button>
          )}
        </div>
        <div className="card-body">
          <div className="info-banner text-xs" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={15} />
            <span>
              Tracked Referrals: <strong className="mono">{data.referrals.length}</strong> | Track
              real funnel hypotheses rather than unverified growth claims.
            </span>
          </div>
          <DataTable
            rows={data.experiments}
            rowKey={(r) => r.record_id}
            emptyTitle="No growth experiments logged yet"
            emptyDescription="Create measurable 60–90 day outbound, audit, or referral conversion tests to evaluate growth targets empirically."
            columns={[
              { key: 'name', header: 'Experiment', render: (r) => <strong>{r.code_or_name}</strong> },
              { key: 'chan', header: 'Channel', render: (r) => <span className="badge badge-neutral">{r.conversion_stage}</span> },
              { key: 'target', header: '60–90d Target', render: (r) => r.metric_target },
              { key: 'actual', header: 'Observed Result', render: (r) => r.metric_actual },
              { key: 'status', header: 'Status', render: (r) => <StatusPill status={r.status} /> },
            ]}
          />
        </div>
      </div>

      <Modal open={expModalOpen} onClose={() => setExpModalOpen(false)} title="Log 60–90 Day Growth Experiment">
        <form onSubmit={handleAddExperiment}>
          <div className="form-group">
            <label className="form-label" htmlFor="exp-name">Experiment Hypothesis Name *</label>
            <input
              id="exp-name"
              className="form-input"
              required
              value={expName}
              onChange={(e) => setExpName(e.target.value)}
              placeholder="Evidence-backed discovery brief vs generic outreach"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="exp-chan">Channel</label>
            <input
              id="exp-chan"
              className="form-input"
              value={expChannel}
              onChange={(e) => setExpChannel(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="exp-target">Measurable 60–90 Day Target *</label>
            <input
              id="exp-target"
              className="form-input"
              required
              value={expTarget}
              onChange={(e) => setExpTarget(e.target.value)}
              placeholder="e.g. >= 20% audit-to-blueprint conversion across 30 prospects"
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setExpModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingExp}>
              {savingExp ? 'Saving...' : 'Save Experiment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
