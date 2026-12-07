import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  HelpCircle,
  Link2,
  Mail,
  MessageCircle,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  EVIDENCE_TIER_META,
  getConfiguredApiUrl,
  setConfiguredApiUrl,
} from '../config/constants';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { EvidenceTier, NotificationItem } from '../types';

export const EvidenceBadge: React.FC<{ tier: EvidenceTier }> = ({ tier }) => {
  const meta = EVIDENCE_TIER_META[tier] || EVIDENCE_TIER_META.OBSERVATION;
  const icon =
    tier === 'VERIFIED' ? (
      <CheckCircle2 size={12} />
    ) : tier === 'AI_ANALYSIS' ? (
      <Sparkles size={12} />
    ) : tier === 'ASSUMPTION' ? (
      <HelpCircle size={12} />
    ) : (
      <Eye size={12} />
    );

  return (
    <span className={`badge ${meta.className}`} title={meta.description}>
      {icon}
      {meta.label}
    </span>
  );
};

export const StatusPill: React.FC<{ status: string }> = ({ status }) => {
  const s = String(status || '').toUpperCase();
  let cls = 'badge-neutral';
  if (
    ['WON_CLIENT', 'APPROVED', 'ACCEPTED', 'PAID', 'ACTIVE', 'HUMAN_VALIDATED', 'RESOLVED', 'SHARED', 'DONE'].includes(
      s
    )
  ) {
    cls = 'badge-verified';
  } else if (
    ['RESEARCHED', 'QUALIFIED', 'BLUEPRINT_READY', 'PROPOSAL_SENT', 'SENT', 'IN_PROGRESS', 'ISSUED'].includes(
      s
    )
  ) {
    cls = 'badge-observation';
  } else if (['DRAFT_REVIEW', 'PENDING_APPROVAL', 'PAYMENT_SUBMITTED', 'NEGOTIATION', 'UNVALIDATED', 'OPEN'].includes(s)) {
    cls = 'badge-assumption';
  } else if (['LOST', 'DECLINED', 'OVERDUE', 'SUSPENDED', 'DISPUTED', 'DENIED', 'BLOCKED'].includes(s)) {
    cls = 'badge-danger';
  }
  return <span className={`badge ${cls}`}>{s.replace(/_/g, ' ')}</span>;
};

export const ScoreBar: React.FC<{ label: string; score: number; hint?: string }> = ({
  label,
  score,
  hint,
}) => {
  const clamped = Math.min(100, Math.max(0, Math.round(Number(score) || 0)));
  const color =
    clamped >= 70 ? 'var(--emerald-600)' : clamped >= 45 ? 'var(--brand-600)' : 'var(--amber-700)';
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.84rem' }}>
        <span style={{ fontWeight: 600 }}>{label}</span>
        <span className="mono" style={{ fontWeight: 700, color }}>
          {clamped}/100
        </span>
      </div>
      <div className="score-bar-track" aria-label={`${label}: ${clamped} out of 100`}>
        <div className="score-bar-fill" style={{ width: `${clamped}%`, backgroundColor: color }} />
      </div>
      {hint && <div className="text-xs text-muted" style={{ marginTop: 3 }}>{hint}</div>}
    </div>
  );
};

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  emptyTitle = 'No records found',
  emptyDescription = 'Records will appear here once created.',
}: {
  rows: T[];
  columns: Array<TableColumn<T>>;
  rowKey: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((col) => (
                <td key={col.key}>{col.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ open, onClose, title, size = 'md', children, footer }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const sizeClass = size === 'sm' ? 'modal-card-sm' : size === 'lg' ? 'modal-card-lg' : '';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className={`modal-card ${sizeClass}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button type="button" className="icon-btn" aria-label="Close modal" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
};

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading data...' }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', padding: '2.5rem' }}>
    <div className="spinner" aria-hidden="true" />
    <span className="text-muted">{label}</span>
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="empty-state">
    <h4 style={{ marginBottom: '0.35rem' }}>{title}</h4>
    <p className="text-muted text-sm" style={{ maxWidth: 460, margin: '0 auto 1rem' }}>
      {description}
    </p>
    {action}
  </div>
);

export const ErrorBanner: React.FC<{ message: string; onRetry?: () => void }> = ({
  message,
  onRetry,
}) => (
  <div className="error-banner" role="alert">
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
      <AlertCircle size={18} />
      <span>{message}</span>
    </div>
    {onRetry && (
      <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
        Retry
      </button>
    )}
  </div>
);

export const ShareBar: React.FC<{ title: string; url?: string }> = ({ title, url }) => {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Share link copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Unable to copy automatically. Copy the link from your browser address bar.');
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem' }}>
      <span className="text-xs text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <Share2 size={13} /> Share:
      </span>
      <a
        className="btn btn-secondary btn-sm"
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle size={14} /> WhatsApp
      </a>
      <a
        className="btn btn-secondary btn-sm"
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        LinkedIn
      </a>
      <a
        className="btn btn-secondary btn-sm"
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        X
      </a>
      <a
        className="btn btn-secondary btn-sm"
        href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
      >
        <Mail size={14} /> Email
      </a>
      <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopy}>
        {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy Link'}
      </button>
    </div>
  );
};

export const NotificationDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onNavigate: (route: string) => void;
}> = ({ open, onClose, notifications, onMarkRead, onNavigate }) => {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ justifyContent: 'flex-end', padding: 0 }}>
      <aside
        className="drawer-panel"
        aria-label="Notification Centre"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={18} />
            <h3 style={{ margin: 0 }}>Notification Centre</h3>
          </div>
          <button type="button" className="icon-btn" aria-label="Close drawer" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body" style={{ flex: 1 }}>
          {notifications.length === 0 ? (
            <EmptyState
              title="All caught up"
              description="System alerts, approvals, and workflow updates will appear here."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {notifications.map((n) => (
                <div
                  key={n.notification_id}
                  className="card"
                  style={{
                    padding: '0.85rem',
                    borderLeft: n.status === 'UNREAD' ? '4px solid var(--brand-600)' : undefined,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: 4 }}>
                    <strong className="text-sm">{n.title}</strong>
                    <StatusPill status={n.status} />
                  </div>
                  <p className="text-xs text-muted" style={{ marginBottom: '0.6rem' }}>
                    {n.message}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="text-xs text-muted">{n.created_at.slice(0, 16).replace('T', ' ')}</span>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      {n.link_route && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            onNavigate(n.link_route);
                            onClose();
                          }}
                        >
                          Open
                        </button>
                      )}
                      {n.status === 'UNREAD' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onMarkRead(n.notification_id)}
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

export const BackendConnectionModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onConnected?: () => void;
}> = ({ open, onClose, onConnected }) => {
  const toast = useToast();
  const [urlInput, setUrlInput] = useState(getConfiguredApiUrl());
  const [testing, setTesting] = useState(false);

  const handleSaveAndTest = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = urlInput.trim();
    if (cleaned && !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(cleaned)) {
      toast.warning('Expected a Google Apps Script Web App URL ending in /exec.');
    }
    setConfiguredApiUrl(cleaned);
    if (!cleaned) {
      toast.info('Backend URL cleared.');
      onClose();
      return;
    }

    setTesting(true);
    try {
      const health = await api.healthCheck();
      toast.success(`Connected to Apps Script backend v${health.version}.`);
      if (onConnected) onConnected();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Connection failed.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Connect Google Apps Script Backend">
      <form onSubmit={handleSaveAndTest}>
        <p className="text-sm text-muted">
          Paste your deployed Google Apps Script Web App <code>/exec</code> URL below to link this
          frontend to your live Google Sheets, Drive, Gmail, Calendar, and Gemini backend.
        </p>
        <div className="form-group">
          <label className="form-label" htmlFor="gas-url-input">
            <Link2 size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Apps Script Web App URL
          </label>
          <input
            id="gas-url-input"
            type="url"
            className="form-input mono"
            placeholder="https://script.google.com/macros/s/.../exec"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={testing}>
            {testing ? 'Testing...' : 'Save & Test Connection'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
