import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Mail,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  calculateDeterministicTotals,
  formatCurrency,
  MAJOR_CURRENCIES,
} from '../../config/constants';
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
import type {
  ClientOrganization,
  GrowthBlueprint,
  Proposal,
  Prospect,
  ServiceOffering,
} from '../../types';

interface EditableLineItem {
  service_id: string;
  description: string;
  billing_type: string;
  quantity: number;
  unit_price: number;
}

export const BlueprintAndProposalPage: React.FC<{ onNavigate: (route: string) => void }> = ({
  onNavigate,
}) => {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [blueprints, setBlueprints] = useState<GrowthBlueprint[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [services, setServices] = useState<ServiceOffering[]>([]);
  const [clients, setClients] = useState<ClientOrganization[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Blueprint edit/approve modal
  const [editingBp, setEditingBp] = useState<GrowthBlueprint | null>(null);
  const [bpTitle, setBpTitle] = useState('');
  const [bpSummary, setBpSummary] = useState('');
  const [bpClientOrgId, setBpClientOrgId] = useState('');
  const [sharePublicly, setSharePublicly] = useState(true);
  const [exportDoc, setExportDoc] = useState(true);

  // Proposal builder modal
  const [propBp, setPropBp] = useState<GrowthBlueprint | null>(null);
  const [propClientOrgId, setPropClientOrgId] = useState('');
  const [propCurrency, setPropCurrency] = useState('USD');
  const [propItems, setPropItems] = useState<EditableLineItem[]>([]);
  const [propDiscount, setPropDiscount] = useState(0);
  const [propTaxRate, setPropTaxRate] = useState(0);
  const [propValidDays, setPropValidDays] = useState(30);

  // Send proposal modal
  const [sendingProp, setSendingProp] = useState<Proposal | null>(null);
  const [recipientEmail, setRecipientEmail] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.listBlueprintsAndProposals();
      setBlueprints(res.blueprints || []);
      setProposals(res.proposals || []);
      setProspects(res.prospects || []);
      setServices(res.services || []);
      setClients(res.clients || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load Blueprints & Proposals.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const prospectName = (id: string) =>
    prospects.find((p) => p.prospect_id === id)?.company_name || id;

  const openEditBp = (bp: GrowthBlueprint) => {
    setEditingBp(bp);
    setBpTitle(bp.title);
    setBpSummary(bp.executive_summary);
    setBpClientOrgId(bp.client_org_id || '');
  };

  const handleSaveBp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBp) return;
    try {
      await api.updateBlueprint({
        blueprint_id: editingBp.blueprint_id,
        title: bpTitle,
        executive_summary: bpSummary,
        client_org_id: bpClientOrgId,
      });
      toast.success('Blueprint updated.');
      setEditingBp(null);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update Blueprint.');
    }
  };

  const handleApproveBp = async (bp: GrowthBlueprint) => {
    const ok = await toast.confirm({
      title: 'Approve Growth Blueprint',
      message: `Confirm human approval for "${bp.title}"?${sharePublicly ? ' A read-only share token will be generated.' : ''}`,
      confirmLabel: 'Approve Blueprint',
    });
    if (!ok) return;
    try {
      await api.approveBlueprint(bp.blueprint_id, sharePublicly, exportDoc);
      toast.success('Blueprint approved' + (exportDoc ? ' and exported to Google Drive.' : '.'));
      setEditingBp(null);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Approval failed.');
    }
  };

  const openCreateProposal = (bp: GrowthBlueprint) => {
    setPropBp(bp);
    setPropClientOrgId(bp.client_org_id || '');
    setPropCurrency('USD');
    let matchedIds: string[] = [];
    try {
      matchedIds = JSON.parse(bp.matched_service_ids || '[]');
    } catch {
      matchedIds = [];
    }
    const items: EditableLineItem[] = matchedIds
      .map((sid) => services.find((s) => s.service_id === sid))
      .filter((s): s is ServiceOffering => Boolean(s))
      .map((s) => ({
        service_id: s.service_id,
        description: s.name,
        billing_type: s.pricing_model,
        quantity: 1,
        unit_price: s.base_price,
      }));
    if (items.length === 0 && services[0]) {
      items.push({
        service_id: services[0].service_id,
        description: services[0].name,
        billing_type: services[0].pricing_model,
        quantity: 1,
        unit_price: services[0].base_price,
      });
    }
    setPropItems(items);
    setPropDiscount(0);
    setPropTaxRate(0);
  };

  const liveTotals = useMemo(() => {
    try {
      return calculateDeterministicTotals(propItems, propDiscount, propTaxRate);
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Invalid line items' };
    }
  }, [propItems, propDiscount, propTaxRate]);

  const handleCreateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propBp) return;
    try {
      await api.createProposal({
        blueprint_id: propBp.blueprint_id,
        client_org_id: propClientOrgId,
        currency: propCurrency,
        line_items: propItems,
        discount_amount: propDiscount,
        tax_rate: propTaxRate,
        valid_days: propValidDays,
      });
      toast.success(`Proposal created in ${propCurrency} (Pending Human Approval).`);
      setPropBp(null);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create proposal.');
    }
  };

  const handleApproveProposal = async (prop: Proposal) => {
    const ok = await toast.confirm({
      title: 'Human Approval — Commercial Proposal',
      message: `Approve ${prop.proposal_number} for ${formatCurrency(prop.total_amount, prop.currency)} and export official Google Doc to Drive?`,
      confirmLabel: 'Approve Proposal',
    });
    if (!ok) return;
    try {
      await api.approveProposal(prop.proposal_id);
      toast.success(`${prop.proposal_number} approved and exported to Drive.`);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Proposal approval failed.');
    }
  };

  const handleSendProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sendingProp) return;
    try {
      await api.sendProposal(sendingProp.proposal_id, recipientEmail);
      toast.success(`Proposal ${sendingProp.proposal_number} dispatched via Gmail.`);
      setSendingProp(null);
      setRecipientEmail('');
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send proposal.');
    }
  };

  if (loading) return <LoadingState label="Loading Blueprints & Commercial Proposals..." />;
  if (errorMsg) return <ErrorBanner message={errorMsg} onRetry={() => void loadData()} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Growth Blueprints &amp; Commercial Proposals</h2>
          <div className="text-xs text-muted">
            Human review governs blueprint sharing, deterministic multi-currency pricing, Drive export, and client dispatch.
          </div>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void loadData()}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Blueprints Table */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} color="var(--brand-600)" />
            <h3 style={{ margin: 0 }}>Tailored 30/60/90 Growth Blueprints ({blueprints.length})</h3>
          </div>
        </div>
        <div className="card-body">
          <DataTable
            rows={blueprints}
            rowKey={(b) => b.blueprint_id}
            emptyTitle="No blueprints drafted yet"
            emptyDescription="Select a researched prospect in Prospect Intelligence and click Generate 30/60/90 Blueprint."
            columns={[
              {
                key: 'title',
                header: 'Blueprint & Prospect',
                render: (b) => (
                  <div>
                    <strong>{b.title}</strong>
                    <div className="text-xs text-muted">{prospectName(b.prospect_id)}</div>
                  </div>
                ),
              },
              { key: 'status', header: 'Status', render: (b) => <StatusPill status={b.status} /> },
              {
                key: 'links',
                header: 'Exports & Preview',
                render: (b) => (
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {b.drive_doc_url && (
                      <a href={b.drive_doc_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                        Doc <ExternalLink size={12} />
                      </a>
                    )}
                    {b.share_token && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onNavigate(`/preview/${b.share_token}`)}
                      >
                        Preview Link
                      </button>
                    )}
                  </div>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (b) => (
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditBp(b)}>
                      Review / Edit
                    </button>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreateProposal(b)}>
                      Create Proposal
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* Proposals Table */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={18} color="var(--emerald-600)" />
            <h3 style={{ margin: 0 }}>Commercial Proposals ({proposals.length})</h3>
          </div>
        </div>
        <div className="card-body">
          <DataTable
            rows={proposals}
            rowKey={(p) => p.proposal_id}
            emptyTitle="No commercial proposals yet"
            emptyDescription="Convert any Growth Blueprint into a deterministic commercial Proposal above."
            columns={[
              {
                key: 'num',
                header: 'Proposal #',
                render: (p) => (
                  <div>
                    <strong className="mono">{p.proposal_number}</strong>
                    <div className="text-xs text-muted">{prospectName(p.prospect_id)}</div>
                  </div>
                ),
              },
              {
                key: 'total',
                header: 'Investment',
                render: (p) => (
                  <div>
                    <strong className="mono">{formatCurrency(p.total_amount, p.currency)}</strong>
                    <div className="text-xs text-muted">Valid until {p.valid_until}</div>
                  </div>
                ),
              },
              { key: 'status', header: 'Status', render: (p) => <StatusPill status={p.status} /> },
              {
                key: 'doc',
                header: 'Google Doc',
                render: (p) =>
                  p.drive_doc_url ? (
                    <a href={p.drive_doc_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      Open Doc <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span className="text-xs text-muted">On Approval</span>
                  ),
              },
              {
                key: 'actions',
                header: 'Governance Actions',
                render: (p) => (
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {isAdmin && p.status === 'PENDING_APPROVAL' && (
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => void handleApproveProposal(p)}
                      >
                        <CheckCircle2 size={13} /> Human Approve
                      </button>
                    )}
                    {isAdmin && (p.status === 'APPROVED' || p.status === 'SENT') && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setSendingProp(p);
                          const linkedClient = clients.find((c) => c.org_id === p.client_org_id);
                          setRecipientEmail(linkedClient?.primary_email || '');
                        }}
                      >
                        <Send size={13} /> Send via Gmail
                      </button>
                    )}
                    {!isAdmin && p.status === 'PENDING_APPROVAL' && (
                      <span className="text-xs text-muted">Requires Admin Approval</span>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* Edit & Approve Blueprint Modal */}
      <Modal
        open={Boolean(editingBp)}
        onClose={() => setEditingBp(null)}
        size="lg"
        title={`Review Blueprint — ${editingBp?.blueprint_id || ''}`}
      >
        {editingBp && (
          <form onSubmit={handleSaveBp}>
            <div className="form-group">
              <label className="form-label" htmlFor="bp-title">Blueprint Title</label>
              <input id="bp-title" className="form-input" required value={bpTitle} onChange={(e) => setBpTitle(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="bp-org">Link Registered Client Organisation (Optional)</label>
              <select id="bp-org" className="form-select" value={bpClientOrgId} onChange={(e) => setBpClientOrgId(e.target.value)}>
                <option value="">-- Not linked to registered client yet --</option>
                {clients.map((c) => (
                  <option key={c.org_id} value={c.org_id}>
                    {c.company_name} ({c.primary_email})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="bp-sum">Executive Summary</label>
              <textarea id="bp-sum" className="form-textarea" style={{ minHeight: 130 }} value={bpSummary} onChange={(e) => setBpSummary(e.target.value)} />
            </div>

            {isAdmin && (
              <div className="card card-body" style={{ background: 'var(--surface-subtle)', marginBottom: '1rem' }}>
                <strong className="text-sm">Admin Human-Approval &amp; Export Options</strong>
                <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  <label className="text-xs" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="checkbox" checked={sharePublicly} onChange={(e) => setSharePublicly(e.target.checked)} />
                    Generate Shareable Read-Only Preview Link
                  </label>
                  <label className="text-xs" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="checkbox" checked={exportDoc} onChange={(e) => setExportDoc(e.target.checked)} />
                    Export Google Doc to Drive
                  </label>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem' }}>
              <button type="submit" className="btn btn-secondary">
                Save Narrative Edits
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => void handleApproveBp(editingBp)}
                >
                  <CheckCircle2 size={15} /> Approve Blueprint
                </button>
              )}
            </div>
          </form>
        )}
      </Modal>

      {/* Deterministic Multi-Currency Proposal Builder Modal */}
      <Modal
        open={Boolean(propBp)}
        onClose={() => setPropBp(null)}
        size="lg"
        title={`Create Commercial Proposal — ${propBp?.title || ''}`}
      >
        {propBp && (
          <form onSubmit={handleCreateProposal}>
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="p-org">Client Organisation</label>
                <select id="p-org" className="form-select" value={propClientOrgId} onChange={(e) => setPropClientOrgId(e.target.value)}>
                  <option value="">-- Provision new on acceptance --</option>
                  {clients.map((c) => (
                    <option key={c.org_id} value={c.org_id}>{c.company_name} ({c.primary_email})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="p-curr">Currency</label>
                <select
                  id="p-curr"
                  className="form-select mono"
                  value={propCurrency}
                  onChange={(e) => setPropCurrency(e.target.value)}
                >
                  {MAJOR_CURRENCIES.map((curr) => (
                    <option key={curr.code} value={curr.code}>
                      {curr.code} ({curr.symbol}) — {curr.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="p-days">Validity (Days)</label>
                <input id="p-days" type="number" min={7} max={90} className="form-input" value={propValidDays} onChange={(e) => setPropValidDays(Number(e.target.value))} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <strong className="text-sm">Line Items (Deterministic in {propCurrency})</strong>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setPropItems((prev) => [
                    ...prev,
                    { service_id: '', description: 'Custom Advisory Scope', billing_type: 'FIXED', quantity: 1, unit_price: 500 },
                  ])
                }
              >
                <Plus size={13} /> Add Line Item
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
              {propItems.map((it, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    className="form-input"
                    value={it.description}
                    onChange={(e) =>
                      setPropItems((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, description: e.target.value } : row))
                      )
                    }
                  />
                  <input
                    type="number"
                    min={1}
                    className="form-input mono"
                    value={it.quantity}
                    onChange={(e) =>
                      setPropItems((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, quantity: Number(e.target.value) } : row))
                      )
                    }
                  />
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className="form-input mono"
                    value={it.unit_price}
                    onChange={(e) =>
                      setPropItems((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, unit_price: Number(e.target.value) } : row))
                      )
                    }
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Remove item"
                    disabled={propItems.length <= 1}
                    onClick={() => setPropItems((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="p-disc">Discount Amount ({propCurrency})</label>
                <input id="p-disc" type="number" min={0} step="0.01" className="form-input mono" value={propDiscount} onChange={(e) => setPropDiscount(Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="p-tax">Tax Rate (%)</label>
                <input id="p-tax" type="number" min={0} max={100} step="0.1" className="form-input mono" value={propTaxRate} onChange={(e) => setPropTaxRate(Number(e.target.value))} />
              </div>
            </div>

            {'error' in liveTotals ? (
              <ErrorBanner message={liveTotals.error} />
            ) : (
              <div className="info-banner mono text-sm">
                Subtotal: {formatCurrency(liveTotals.subtotal, propCurrency)} | Discount: -
                {formatCurrency(liveTotals.discount_amount, propCurrency)} | Tax: {formatCurrency(liveTotals.tax_amount, propCurrency)} |{' '}
                <strong>Total: {formatCurrency(liveTotals.total_amount, propCurrency)}</strong>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPropBp(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={'error' in liveTotals}>
                Create Proposal ({propCurrency})
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Send Proposal via Gmail Modal */}
      <Modal
        open={Boolean(sendingProp)}
        onClose={() => setSendingProp(null)}
        title={`Dispatch ${sendingProp?.proposal_number || ''} via Gmail`}
      >
        {sendingProp && (
          <form onSubmit={handleSendProposal}>
            <p className="text-sm text-muted">
              This will email the approved proposal link ({formatCurrency(sendingProp.total_amount, sendingProp.currency)}) and Google Drive document to the prospect
              using your Google account's free Gmail quota.
            </p>
            <div className="form-group">
              <label className="form-label" htmlFor="send-email">Recipient Email *</label>
              <input
                id="send-email"
                type="email"
                className="form-input"
                required
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setSendingProp(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">
                <Mail size={14} /> Send Approved Proposal
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
