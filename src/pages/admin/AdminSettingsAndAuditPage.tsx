import React, { useCallback, useEffect, useState } from 'react';
import {
  Database,
  Download,
  ExternalLink,
  Film,
  Key,
  Plus,
  RefreshCw,
  Shield,
  Sliders,
  Trash2,
  Users,
} from 'lucide-react';
import {
  ALL_PILLARS,
  formatCurrency,
  MAJOR_CURRENCIES,
  PILLAR_META,
} from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api, type AdminSettingsData } from '../../services/api';
import {
  DataTable,
  ErrorBanner,
  LoadingState,
  Modal,
  StatusPill,
} from '../../components/UI';
import type {
  OpportunityPillar,
  ServiceOffering,
  SiteContentItem,
  SiteContentMediaType,
  SiteContentSection,
  UserRole,
} from '../../types';

export const AdminSettingsAndAuditPage: React.FC = () => {
  const { refreshPublicData } = useAuth();
  const toast = useToast();

  const [data, setData] = useState<AdminSettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [tab, setTab] = useState<'CMS' | 'CATALOGUE' | 'USERS' | 'AUDIT'>('CMS');

  // Weights state
  const [weights, setWeights] = useState<Record<OpportunityPillar, number>>({} as Record<OpportunityPillar, number>);

  // CMS modal
  const [cmsOpen, setCmsOpen] = useState(false);
  const [cmsId, setCmsId] = useState('');
  const [cmsSection, setCmsSection] = useState<SiteContentSection>('HERO_SLIDE');
  const [cmsTitle, setCmsTitle] = useState('');
  const [cmsSub, setCmsSub] = useState('');
  const [cmsMediaType, setCmsMediaType] = useState<SiteContentMediaType>('IMAGE');
  const [cmsMediaUrl, setCmsMediaUrl] = useState('');
  const [cmsCtaLabel, setCmsCtaLabel] = useState('');
  const [cmsCtaRoute, setCmsCtaRoute] = useState('/how-it-works');
  const [cmsOrder, setCmsOrder] = useState(1);
  const [cmsActive, setCmsActive] = useState(true);

  // Service modal
  const [srvOpen, setSrvOpen] = useState(false);
  const [srvId, setSrvId] = useState('');
  const [srvSlug, setSrvSlug] = useState('');
  const [srvName, setSrvName] = useState('');
  const [srvCategory, setSrvCategory] = useState('IMPLEMENTATION');
  const [srvSummary, setSrvSummary] = useState('');
  const [srvCurrency, setSrvCurrency] = useState('USD');
  const [srvPrice, setSrvPrice] = useState(1000);
  const [srvModel, setSrvModel] = useState('FIXED');
  const [srvDays, setSrvDays] = useState(14);
  const [srvScopeText, setSrvScopeText] = useState('');
  const [srvPublic, setSrvPublic] = useState(true);

  // Team User modal
  const [userOpen, setUserOpen] = useState(false);
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPass, setUPass] = useState('');
  const [uRole, setURole] = useState<UserRole>('ANALYST');

  // Runtime Property
  const [propKey, setPropKey] = useState('GEMINI_API_KEY');
  const [propValue, setPropValue] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.getAdminSettingsData();
      setData(res);
      setWeights(res.pillarWeights);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load Admin Settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCmsModal = (item?: SiteContentItem) => {
    if (item) {
      setCmsId(item.content_id);
      setCmsSection(item.section);
      setCmsTitle(item.title);
      setCmsSub(item.subtitle_or_answer);
      setCmsMediaType(item.media_type);
      setCmsMediaUrl(item.media_url);
      setCmsCtaLabel(item.cta_label);
      setCmsCtaRoute(item.cta_route);
      setCmsOrder(item.sort_order);
      setCmsActive(item.is_active);
    } else {
      setCmsId('');
      setCmsSection('HERO_SLIDE');
      setCmsTitle('');
      setCmsSub('');
      setCmsMediaType('YOUTUBE');
      setCmsMediaUrl('');
      setCmsCtaLabel('Request Audit');
      setCmsCtaRoute('/how-it-works');
      setCmsOrder((data?.siteContent.length || 0) + 1);
      setCmsActive(true);
    }
    setCmsOpen(true);
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.saveSiteContent({
        content_id: cmsId || undefined,
        section: cmsSection,
        title: cmsTitle,
        subtitle_or_answer: cmsSub,
        media_type: cmsMediaType,
        media_url: cmsMediaUrl,
        cta_label: cmsCtaLabel,
        cta_route: cmsCtaRoute,
        sort_order: cmsOrder,
        is_active: cmsActive,
      });
      toast.success('Site content saved to Google Sheets.');
      setCmsOpen(false);
      await loadData();
      await refreshPublicData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save CMS item.');
    }
  };

  const handleDeleteCms = async (item: SiteContentItem) => {
    const ok = await toast.confirm({
      title: 'Delete CMS Item',
      message: `Remove "${item.title}" from ${item.section}?`,
      confirmLabel: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await api.saveSiteContent({ delete_id: item.content_id });
      toast.success('CMS item removed.');
      await loadData();
      await refreshPublicData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const openServiceModal = (srv?: ServiceOffering) => {
    if (srv) {
      setSrvId(srv.service_id);
      setSrvSlug(srv.slug || '');
      setSrvName(srv.name);
      setSrvCategory(srv.category);
      setSrvSummary(srv.summary);
      setSrvCurrency(srv.currency || 'USD');
      setSrvPrice(srv.base_price);
      setSrvModel(srv.pricing_model);
      setSrvDays(srv.duration_days);
      try {
        const arr = JSON.parse(srv.scope_json || '[]') as string[];
        setSrvScopeText(arr.join('\n'));
      } catch {
        setSrvScopeText('');
      }
      setSrvPublic(srv.is_public);
    } else {
      setSrvId('');
      setSrvSlug('');
      setSrvName('');
      setSrvCategory('IMPLEMENTATION');
      setSrvSummary('');
      setSrvCurrency('USD');
      setSrvPrice(1000);
      setSrvModel('FIXED');
      setSrvDays(14);
      setSrvScopeText('');
      setSrvPublic(true);
    }
    setSrvOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.saveService({
        service_id: srvId || undefined,
        slug: srvSlug || undefined,
        name: srvName,
        category: srvCategory,
        summary: srvSummary,
        currency: srvCurrency,
        base_price: srvPrice,
        pricing_model: srvModel,
        duration_days: srvDays,
        scope: srvScopeText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
        is_public: srvPublic,
        is_active: true,
      });
      toast.success(`Service saved (${srvCurrency}).`);
      setSrvOpen(false);
      await loadData();
      await refreshPublicData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save service.');
    }
  };

  const totalWeights = ALL_PILLARS.reduce((acc, p) => acc + (Number(weights[p]) || 0), 0);

  const handleSaveWeights = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.savePillarWeights(weights);
      toast.success('8-Pillar scoring weights calibrated.');
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Weight calibration failed.');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createTeamUser({
        full_name: uName,
        email: uEmail,
        password: uPass,
        role: uRole,
      });
      toast.success(`Created ${uRole} account for ${uEmail}.`);
      setUserOpen(false);
      setUName('');
      setUEmail('');
      setUPass('');
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not create user.');
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: string) => {
    const next = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await api.updateUserStatusOrRole({ user_id: userId, status: next });
      toast.success(`User status -> ${next}.`);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'User update failed.');
    }
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.saveRuntimeProperty(propKey, propValue);
      toast.success(`Saved server property ${propKey}.`);
      setPropValue('');
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save runtime property.');
    }
  };

  const handleExportBackup = async () => {
    try {
      const res = await api.exportBackup();
      toast.success(`Backup exported to Google Drive: ${res.fileName}`);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Backup export failed.');
    }
  };

  if (loading) return <LoadingState label="Loading Admin Settings & Audit Logs..." />;
  if (errorMsg) return <ErrorBanner message={errorMsg} onRetry={() => void loadData()} />;
  if (!data) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0 }}>Settings, Hero CMS, Catalogue &amp; Audit</h2>
          <div className="text-xs text-muted">
            Authoritative Google Sheet ID: <code className="mono">{data.spreadsheetId || 'Provisioned'}</code>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className={`btn btn-sm ${tab === 'CMS' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('CMS')}>
            <Film size={14} /> Hero &amp; Site CMS
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'CATALOGUE' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('CATALOGUE')}>
            <Sliders size={14} /> Services &amp; Weights
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'USERS' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('USERS')}>
            <Users size={14} /> Users &amp; Keys
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'AUDIT' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('AUDIT')}>
            <Shield size={14} /> Audit &amp; Backups
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void loadData()}>
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* TAB 1: DYNAMIC HERO MEDIA & SITE CMS */}
      {tab === 'CMS' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 style={{ margin: 0 }}>Dynamic Hero Carousel (Images &amp; YouTube), FAQs &amp; Social Links</h3>
              <div className="text-xs text-muted">
                Add scrollable image URLs or YouTube videos to the homepage Hero without touching code.
              </div>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => openCmsModal()}>
              <Plus size={14} /> Add Content Item
            </button>
          </div>
          <div className="card-body">
            <DataTable
              rows={data.siteContent}
              rowKey={(c) => c.content_id}
              columns={[
                { key: 'sec', header: 'Section', render: (c) => <span className="badge badge-observation">{c.section}</span> },
                {
                  key: 'title',
                  header: 'Title & Media',
                  render: (c) => (
                    <div>
                      <strong>{c.title}</strong>
                      <div className="text-xs text-muted mono">{c.media_type}: {c.media_url || '—'}</div>
                    </div>
                  ),
                },
                { key: 'ord', header: 'Order', render: (c) => <span className="mono">{c.sort_order}</span> },
                { key: 'act', header: 'Active', render: (c) => <StatusPill status={c.is_active ? 'ACTIVE' : 'SUSPENDED'} /> },
                {
                  key: 'ops',
                  header: 'Manage',
                  render: (c) => (
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openCmsModal(c)}>Edit</button>
                      <button type="button" className="icon-btn" aria-label="Delete CMS item" onClick={() => void handleDeleteCms(c)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* TAB 2: SERVICES & SCORING WEIGHTS */}
      {tab === 'CATALOGUE' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>NextStep Commercial Service Catalogue</h3>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => openServiceModal()}>
                <Plus size={14} /> Add Service
              </button>
            </div>
            <div className="card-body">
              <DataTable
                rows={data.services}
                rowKey={(s) => s.service_id}
                columns={[
                  { key: 'name', header: 'Service', render: (s) => <strong>{s.name}</strong> },
                  { key: 'cat', header: 'Category', render: (s) => <span className="badge badge-neutral">{s.category}</span> },
                  { key: 'price', header: 'Base Price', render: (s) => <span className="mono">{formatCurrency(s.base_price, s.currency)} ({s.pricing_model})</span> },
                  { key: 'pub', header: 'Public', render: (s) => <StatusPill status={s.is_public ? 'ACTIVE' : 'DRAFT'} /> },
                  { key: 'edit', header: 'Edit', render: (s) => <button type="button" className="btn btn-secondary btn-sm" onClick={() => openServiceModal(s)}>Edit</button> },
                ]}
              />
            </div>
          </div>

          <div className="card card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0 }}>8-Pillar Opportunity Fit Scoring Weights</h3>
                <div className="text-xs text-muted">Weights must sum to exactly 100%.</div>
              </div>
              <span className={`badge ${Math.round(totalWeights) === 100 ? 'badge-verified' : 'badge-danger'}`}>
                Sum: {totalWeights}%
              </span>
            </div>
            <form onSubmit={handleSaveWeights}>
              <div className="grid-4">
                {ALL_PILLARS.map((p) => (
                  <div key={p} className="form-group">
                    <label className="form-label" htmlFor={`w-${p}`}>{PILLAR_META[p].shortLabel} (%)</label>
                    <input
                      id={`w-${p}`}
                      type="number"
                      min={0}
                      max={100}
                      className="form-input mono"
                      value={weights[p] ?? 0}
                      onChange={(e) => setWeights((prev) => ({ ...prev, [p]: Number(e.target.value) }))}
                    />
                  </div>
                ))}
              </div>
              <button type="submit" className="btn btn-primary" disabled={Math.round(totalWeights) !== 100}>
                Save Calibrated Weights
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: USERS & RUNTIME PROPERTIES */}
      {tab === 'USERS' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>User Accounts &amp; RBAC ({data.users.length})</h3>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setUserOpen(true)}>
                <Plus size={14} /> Add Team User
              </button>
            </div>
            <div className="card-body">
              <DataTable
                rows={data.users}
                rowKey={(u) => u.user_id}
                columns={[
                  { key: 'name', header: 'Name & Email', render: (u) => <div><strong>{u.full_name}</strong><div className="text-xs text-muted">{u.email}</div></div> },
                  { key: 'role', header: 'Role', render: (u) => <span className="badge badge-observation">{u.role}</span> },
                  { key: 'status', header: 'Status', render: (u) => <StatusPill status={u.status} /> },
                  { key: 'login', header: 'Last Login', render: (u) => <span className="mono text-xs">{u.last_login ? u.last_login.slice(0, 16).replace('T', ' ') : 'Never'}</span> },
                  {
                    key: 'act',
                    header: 'Toggle',
                    render: (u) => (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void handleToggleUserStatus(u.user_id, u.status)}
                      >
                        {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      </button>
                    ),
                  },
                ]}
              />
            </div>
          </div>

          <div className="card card-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Key size={18} color="var(--brand-600)" />
              <h3 style={{ margin: 0 }}>Server-Side Runtime Properties (Apps Script PropertiesService)</h3>
            </div>
            <p className="text-xs text-muted">
              Values saved here are stored strictly inside Google Apps Script <code>PropertiesService</code> on
              the server and never exposed to browsers.
            </p>
            <form onSubmit={handleSaveProperty} className="grid-3" style={{ alignItems: 'end' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="prop-key">Property Key</label>
                <select id="prop-key" className="form-select" value={propKey} onChange={(e) => setPropKey(e.target.value)}>
                  <option value="GEMINI_API_KEY">GEMINI_API_KEY (Free Google AI Studio Key)</option>
                  <option value="GEMINI_MODEL">GEMINI_MODEL (Default: gemini-2.0-flash)</option>
                  <option value="FRONTEND_URL">FRONTEND_URL (GitHub Pages Base URL)</option>
                  <option value="ADMIN_EMAIL">ADMIN_EMAIL (Digest Alert Email)</option>
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="prop-val">New Value</label>
                <input
                  id="prop-val"
                  type={propKey === 'GEMINI_API_KEY' ? 'password' : 'text'}
                  className="form-input"
                  required
                  value={propValue}
                  onChange={(e) => setPropValue(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">Save Property</button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: AUDIT LOGS & DRIVE BACKUPS */}
      {tab === 'AUDIT' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Database size={18} color="var(--emerald-600)" />
                <h3 style={{ margin: 0 }}>Google Drive JSON Backups</h3>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleExportBackup()}>
                <Download size={14} /> Export Snapshot Backup Now
              </button>
            </div>
            <div className="card-body">
              <DataTable
                rows={data.backups}
                rowKey={(b) => b.fileId}
                emptyTitle="No Drive backups exported yet"
                emptyDescription="Weekly Sunday backups or manual snapshots will appear here."
                columns={[
                  { key: 'name', header: 'Backup File', render: (b) => <strong className="mono text-xs">{b.fileName}</strong> },
                  { key: 'size', header: 'Size', render: (b) => <span className="mono text-xs">{Math.round(b.sizeBytes / 1024)} KB</span> },
                  { key: 'date', header: 'Created', render: (b) => <span className="mono text-xs">{b.createdAt.slice(0, 16).replace('T', ' ')}</span> },
                  { key: 'link', header: 'Drive', render: (b) => <a href={b.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">Open <ExternalLink size={12} /></a> },
                ]}
              />
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0 }}>Security &amp; Operations Audit Trail (Latest 100)</h3>
            </div>
            <div className="card-body">
              <DataTable
                rows={data.auditLogs}
                rowKey={(l) => l.log_id}
                columns={[
                  { key: 'ts', header: 'Timestamp', render: (l) => <span className="mono text-xs">{l.timestamp.slice(0, 19).replace('T', ' ')}</span> },
                  { key: 'actor', header: 'Actor', render: (l) => <span className="text-xs">{l.actor_role} ({l.actor_user_id})</span> },
                  { key: 'act', header: 'Action', render: (l) => <strong className="mono text-xs">{l.action}</strong> },
                  { key: 'sum', header: 'Summary', render: (l) => <span className="text-xs text-muted">{l.summary}</span> },
                  { key: 'st', header: 'Status', render: (l) => <StatusPill status={l.status} /> },
                ]}
              />
            </div>
          </div>
        </div>
      )}

      {/* CMS Modal */}
      <Modal open={cmsOpen} onClose={() => setCmsOpen(false)} title={cmsId ? 'Edit Site Content' : 'Add Site Content'}>
        <form onSubmit={handleSaveCms}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="cms-sec">Section</label>
              <select id="cms-sec" className="form-select" value={cmsSection} onChange={(e) => setCmsSection(e.target.value as SiteContentSection)}>
                <option value="HERO_SLIDE">HERO_SLIDE (Carousel / YouTube)</option>
                <option value="FAQ">FAQ</option>
                <option value="SOCIAL">SOCIAL (Footer Link)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cms-mt">Media Type</label>
              <select id="cms-mt" className="form-select" value={cmsMediaType} onChange={(e) => setCmsMediaType(e.target.value as SiteContentMediaType)}>
                <option value="IMAGE">IMAGE</option>
                <option value="YOUTUBE">YOUTUBE</option>
                <option value="NONE">NONE</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="cms-title">Title / Question *</label>
            <input id="cms-title" className="form-input" required value={cmsTitle} onChange={(e) => setCmsTitle(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="cms-sub">Subtitle / Answer *</label>
            <textarea id="cms-sub" className="form-textarea" required value={cmsSub} onChange={(e) => setCmsSub(e.target.value)} />
          </div>
          {cmsMediaType !== 'NONE' && (
            <div className="form-group">
              <label className="form-label" htmlFor="cms-url">
                {cmsMediaType === 'YOUTUBE' ? 'YouTube Watch URL or Video ID *' : 'HTTPS Image URL (or BUILTIN_INTELLIGENCE_HERO) *'}
              </label>
              <input id="cms-url" className="form-input" required value={cmsMediaUrl} onChange={(e) => setCmsMediaUrl(e.target.value)} />
            </div>
          )}
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label" htmlFor="cms-cl">CTA Label</label>
              <input id="cms-cl" className="form-input" value={cmsCtaLabel} onChange={(e) => setCmsCtaLabel(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cms-cr">CTA Route</label>
              <input id="cms-cr" className="form-input" value={cmsCtaRoute} onChange={(e) => setCmsCtaRoute(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cms-ord">Sort Order</label>
              <input id="cms-ord" type="number" min={1} className="form-input" value={cmsOrder} onChange={(e) => setCmsOrder(Number(e.target.value))} />
            </div>
          </div>
          <label className="text-sm" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '1rem' }}>
            <input type="checkbox" checked={cmsActive} onChange={(e) => setCmsActive(e.target.checked)} />
            Active / Published
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCmsOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save CMS Item</button>
          </div>
        </form>
      </Modal>

      {/* Multi-Currency Service Modal */}
      <Modal open={srvOpen} onClose={() => setSrvOpen(false)} title={srvId ? 'Edit Service' : 'Create Service'}>
        <form onSubmit={handleSaveService}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="s-name">Service Name *</label>
              <input id="s-name" className="form-input" required value={srvName} onChange={(e) => setSrvName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="s-cat">Category</label>
              <select id="s-cat" className="form-select" value={srvCategory} onChange={(e) => setSrvCategory(e.target.value)}>
                <option value="AUDIT">AUDIT</option>
                <option value="BLUEPRINT">BLUEPRINT</option>
                <option value="IMPLEMENTATION">IMPLEMENTATION</option>
                <option value="PARTNERSHIP">PARTNERSHIP</option>
                <option value="SAAS_FUTURE">SAAS_FUTURE</option>
              </select>
            </div>
          </div>
          <div className="grid-4">
            <div className="form-group">
              <label className="form-label" htmlFor="s-curr">Currency</label>
              <select
                id="s-curr"
                className="form-select mono"
                value={srvCurrency}
                onChange={(e) => setSrvCurrency(e.target.value)}
              >
                {MAJOR_CURRENCIES.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.code} ({curr.symbol})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="s-price">Base Price</label>
              <input id="s-price" type="number" min={0} step="0.01" className="form-input mono" value={srvPrice} onChange={(e) => setSrvPrice(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="s-mod">Pricing Model</label>
              <select id="s-mod" className="form-select" value={srvModel} onChange={(e) => setSrvModel(e.target.value)}>
                <option value="FIXED">FIXED</option>
                <option value="MILESTONE">MILESTONE</option>
                <option value="MONTHLY">MONTHLY</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="s-days">Duration (Days)</label>
              <input id="s-days" type="number" min={1} className="form-input" value={srvDays} onChange={(e) => setSrvDays(Number(e.target.value))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-sum">Summary *</label>
            <textarea id="s-sum" className="form-textarea" required value={srvSummary} onChange={(e) => setSrvSummary(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-scp">Scope Items (1 per line)</label>
            <textarea id="s-scp" className="form-textarea" value={srvScopeText} onChange={(e) => setSrvScopeText(e.target.value)} />
          </div>
          <label className="text-sm" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '1rem' }}>
            <input type="checkbox" checked={srvPublic} onChange={(e) => setSrvPublic(e.target.checked)} />
            Show publicly on Services &amp; Pricing pages
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setSrvOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Service ({srvCurrency})</button>
          </div>
        </form>
      </Modal>

      {/* Team User Modal */}
      <Modal open={userOpen} onClose={() => setUserOpen(false)} title="Create Team Account">
        <form onSubmit={handleCreateUser}>
          <div className="form-group">
            <label className="form-label" htmlFor="tu-name">Full Name *</label>
            <input id="tu-name" className="form-input" required value={uName} onChange={(e) => setUName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="tu-email">Email *</label>
            <input id="tu-email" type="email" className="form-input" required value={uEmail} onChange={(e) => setUEmail(e.target.value)} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="tu-role">Role</label>
              <select id="tu-role" className="form-select" value={uRole} onChange={(e) => setURole(e.target.value as UserRole)}>
                <option value="ANALYST">ANALYST (Research &amp; Blueprints)</option>
                <option value="ADMIN">ADMIN (Full Governance)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="tu-pass">Initial Password *</label>
              <input id="tu-pass" type="password" className="form-input" required minLength={8} value={uPass} onChange={(e) => setUPass(e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setUserOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create User</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
