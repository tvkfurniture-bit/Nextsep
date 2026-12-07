import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, FileText, Gift, Layers } from 'lucide-react';
import { formatCurrency } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { api, type ClientPortalData } from '../../services/api';
import {
  DataTable,
  EmptyState,
  ErrorBanner,
  LoadingState,
  ScoreBar,
  ShareBar,
  StatusPill,
} from '../../components/UI';

export const ClientDashboardPage: React.FC<{ onNavigate: (route: string) => void }> = ({
  onNavigate,
}) => {
  const { user } = useAuth();
  const [data, setData] = useState<ClientPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.getClientPortalData();
      setData(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load Client Portal data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (loading) return <LoadingState label="Loading your Client Growth Portal..." />;
  if (errorMsg) return <ErrorBanner message={errorMsg} onRetry={() => void loadData()} />;
  if (!data) return null;

  const pendingProposals = data.proposals.filter((p) => p.status === 'SENT');
  const openInvoicesTotal = data.invoices
    .filter((i) => i.status === 'ISSUED' || i.status === 'OVERDUE' || i.status === 'PAYMENT_SUBMITTED')
    .reduce((acc, i) => acc + (Number(i.total_amount) || 0), 0);

  const referralUrl =
    typeof window !== 'undefined' && user?.referral_code
      ? `${window.location.origin}${window.location.pathname}#/how-it-works?ref=${encodeURIComponent(user.referral_code)}`
      : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Organisation Header */}
      <div className="card card-body" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div>
          <span className="badge badge-observation" style={{ marginBottom: 6 }}>
            Organisation Workspace: {data.organization?.company_name || user?.org_id}
          </span>
          <h2 style={{ margin: 0 }}>Welcome back, {user?.full_name}</h2>
          <p className="text-sm text-muted" style={{ marginBottom: 0 }}>
            Track your tailored 30/60/90-day Growth Blueprint, active implementation milestones, and
            commercial proposals.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('/portal/engagements')}
          >
            Proposals &amp; Billing <ArrowRight size={14} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('/portal/profile')}
          >
            Support Desk
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-label">Active Projects</div>
          <div className="stat-value">{data.projects.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Proposals Awaiting Review</div>
          <div className="stat-value">{pendingProposals.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Open Invoice Balance</div>
          <div className="stat-value mono" style={{ fontSize: '1.45rem' }}>
            {formatCurrency(openInvoicesTotal)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Partnerships</div>
          <div className="stat-value">
            {data.subscriptions.filter((s) => s.status === 'ACTIVE').length}
          </div>
        </div>
      </div>

      {/* Active Projects & 30/60/90 Roadmap Tasks */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={18} color="var(--brand-600)" />
            <h3 style={{ margin: 0 }}>30 / 60 / 90-Day Execution Roadmap</h3>
          </div>
        </div>
        <div className="card-body">
          {data.projects.length === 0 ? (
            <EmptyState
              title="No active implementation projects yet"
              description="Once you accept a Growth Blueprint proposal, your 30/60/90-day execution tasks and milestones will appear here automatically."
              action={
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate('/portal/engagements')}
                >
                  Review Proposals &amp; Blueprints
                </button>
              }
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {data.projects.map((proj) => {
                const projTasks = data.tasks.filter((t) => t.project_id === proj.project_id);
                return (
                  <div key={proj.project_id} className="card card-body" style={{ background: 'var(--surface-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
                      <div>
                        <h4 style={{ margin: 0 }}>{proj.title}</h4>
                        <span className="text-xs text-muted">
                          {proj.start_date} to {proj.target_end_date}
                        </span>
                      </div>
                      <StatusPill status={proj.status} />
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                      <ScoreBar label="Overall Milestone Completion" score={proj.progress_pct} />
                    </div>
                    <DataTable
                      rows={projTasks}
                      rowKey={(t) => t.task_id}
                      columns={[
                        { key: 'phase', header: 'Phase', render: (t) => <span className="badge badge-neutral">{t.phase}</span> },
                        { key: 'title', header: 'Milestone / Deliverable', render: (t) => <strong>{t.title}</strong> },
                        { key: 'due', header: 'Target Date', render: (t) => <span className="mono text-xs">{t.due_date}</span> },
                        { key: 'status', header: 'Status', render: (t) => <StatusPill status={t.status} /> },
                        {
                          key: 'doc',
                          header: 'Deliverable',
                          render: (t) =>
                            t.deliverable_url ? (
                              <a href={t.deliverable_url} target="_blank" rel="noopener noreferrer" className="text-xs">
                                Open <ExternalLink size={12} />
                              </a>
                            ) : (
                              <span className="text-xs text-muted">—</span>
                            ),
                        },
                      ]}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Shared Growth Blueprints & Referrals */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} color="var(--brand-600)" />
              <h3 style={{ margin: 0 }}>Your Growth Blueprints</h3>
            </div>
          </div>
          <div className="card-body">
            {data.blueprints.length === 0 ? (
              <EmptyState
                title="No blueprints shared yet"
                description="Approved 30/60/90-day Growth Blueprints prepared for your organisation will appear here."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {data.blueprints.map((bp) => (
                  <div key={bp.blueprint_id} className="card card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: 4 }}>
                      <strong>{bp.title}</strong>
                      <StatusPill status={bp.status} />
                    </div>
                    <p className="text-xs text-muted">{bp.executive_summary}</p>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {bp.drive_doc_url && (
                        <a
                          href={bp.drive_doc_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm"
                        >
                          Google Doc <ExternalLink size={13} />
                        </a>
                      )}
                      {bp.share_token && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => onNavigate(`/preview/${bp.share_token}`)}
                        >
                          Interactive Preview
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Gift size={18} color="var(--emerald-600)" />
              <h3 style={{ margin: 0 }}>Partner &amp; Client Referrals</h3>
            </div>
          </div>
          <div className="card-body">
            <p className="text-sm text-muted">
              Invite peers or partner businesses to request a Growth Audit using your unique
              referral code: <strong className="mono">{user?.referral_code}</strong>
            </p>
            {referralUrl && (
              <div style={{ marginBottom: '1rem' }}>
                <ShareBar
                  title="Explore NextStep Technology™ — Prospect Intelligence & Growth Blueprint"
                  url={referralUrl}
                />
              </div>
            )}
            <DataTable
              rows={data.referrals}
              rowKey={(r) => r.record_id}
              emptyTitle="No referrals tracked yet"
              emptyDescription="Referrals attributed to your invitation link will appear here."
              columns={[
                { key: 'email', header: 'Referred Contact', render: (r) => r.referred_email || '—' },
                { key: 'stage', header: 'Stage', render: (r) => <StatusPill status={r.conversion_stage} /> },
                { key: 'date', header: 'Date', render: (r) => <span className="text-xs mono">{r.created_at.slice(0, 10)}</span> },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
