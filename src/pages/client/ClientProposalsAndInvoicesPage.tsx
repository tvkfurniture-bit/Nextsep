import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, ExternalLink, FileText, RefreshCw, XCircle } from 'lucide-react';
import { formatCurrency } from '../../config/constants';
import { useToast } from '../../context/ToastContext';
import { api, type ClientPortalData } from '../../services/api';
import {
  DataTable,
  EmptyState,
  ErrorBanner,
  LoadingState,
  Modal,
  StatusPill,
} from '../../components/UI';
import type { Invoice, LineItem, Proposal } from '../../types';

function parseItems(json: string): LineItem[] {
  try {
    const parsed = JSON.parse(json || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const ClientProposalsAndInvoicesPage: React.FC = () => {
  const toast = useToast();
  const [data, setData] = useState<ClientPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
  const [decisionNote, setDecisionNote] = useState('');
  const [submittingDecision, setSubmittingDecision] = useState(false);

  const [payingInvoice, setPayingInvoice] = useState<Invoice | null>(null);
  const [paymentRef, setPaymentRef] = useState('');
  const [submittingPay, setSubmittingPay] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.getClientPortalData();
      setData(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load commercial records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleDecision = async (proposal: Proposal, decision: 'ACCEPTED' | 'DECLINED') => {
    const ok = await toast.confirm({
      title: decision === 'ACCEPTED' ? 'Accept Commercial Proposal' : 'Decline Commercial Proposal',
      message:
        decision === 'ACCEPTED'
          ? `Accepting ${proposal.proposal_number} (${formatCurrency(proposal.total_amount, proposal.currency)}) will activate your 30/60/90-day delivery workspace and generate your initial invoice.`
          : `Are you sure you want to decline ${proposal.proposal_number}?`,
      confirmLabel: decision === 'ACCEPTED' ? 'Accept & Activate' : 'Decline Proposal',
      tone: decision === 'ACCEPTED' ? 'primary' : 'danger',
    });
    if (!ok) return;

    setSubmittingDecision(true);
    try {
      await api.clientRespondProposal(proposal.proposal_id, decision, decisionNote);
      toast.success(
        decision === 'ACCEPTED'
          ? 'Proposal accepted! Your delivery project and invoice are now active.'
          : 'Proposal status updated.'
      );
      setSelectedProposal(null);
      setDecisionNote('');
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not record decision.');
    } finally {
      setSubmittingDecision(false);
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice) return;
    setSubmittingPay(true);
    try {
      await api.submitPaymentReference(payingInvoice.invoice_id, paymentRef);
      toast.success('Payment reference submitted for Admin verification.');
      setPayingInvoice(null);
      setPaymentRef('');
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit payment reference.');
    } finally {
      setSubmittingPay(false);
    }
  };

  if (loading) return <LoadingState label="Loading proposals, invoices, and subscriptions..." />;
  if (errorMsg) return <ErrorBanner message={errorMsg} onRetry={() => void loadData()} />;
  if (!data) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Proposals */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} color="var(--brand-600)" />
            <h3 style={{ margin: 0 }}>Commercial Proposals</h3>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void loadData()}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
        <div className="card-body">
          {data.proposals.length === 0 ? (
            <EmptyState
              title="No proposals issued yet"
              description="Approved commercial proposals linked to your organisation will appear here for review and acceptance."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {data.proposals.map((prop) => {
                const items = parseItems(prop.line_items_json);
                return (
                  <div key={prop.proposal_id} className="card card-body" style={{ background: 'var(--surface-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                      <div>
                        <strong className="mono">{prop.proposal_number}</strong>
                        <div className="text-xs text-muted">Valid until: {prop.valid_until}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <strong className="mono" style={{ fontSize: '1.15rem' }}>
                          {formatCurrency(prop.total_amount, prop.currency)}
                        </strong>
                        <StatusPill status={prop.status} />
                      </div>
                    </div>

                    <div className="table-wrapper" style={{ marginBottom: '0.75rem' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Item</th>
                            <th>Qty</th>
                            <th>Unit Price</th>
                            <th>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((it, idx) => (
                            <tr key={idx}>
                              <td>{it.description}</td>
                              <td className="mono">{it.quantity}</td>
                              <td className="mono">{formatCurrency(it.unit_price, prop.currency)}</td>
                              <td className="mono">{formatCurrency(it.line_total, prop.currency)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                      <div className="text-xs text-muted mono">
                        Subtotal: {formatCurrency(prop.subtotal, prop.currency)} | Discount: -
                        {formatCurrency(prop.discount_amount, prop.currency)} | Tax ({prop.tax_rate}%):{' '}
                        {formatCurrency(prop.tax_amount, prop.currency)}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {prop.drive_doc_url && (
                          <a
                            href={prop.drive_doc_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                          >
                            View Proposal Doc <ExternalLink size={13} />
                          </a>
                        )}
                        {prop.status === 'SENT' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setSelectedProposal(prop)}
                          >
                            Respond to Proposal
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Deterministic Invoices */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CreditCard size={18} color="var(--emerald-600)" />
            <h3 style={{ margin: 0 }}>Invoices &amp; Payment Verification</h3>
          </div>
        </div>
        <div className="card-body">
          <DataTable
            rows={data.invoices}
            rowKey={(inv) => inv.invoice_id}
            emptyTitle="No invoices issued"
            emptyDescription="Deterministic invoices are created automatically when you accept a proposal."
            columns={[
              { key: 'num', header: 'Invoice #', render: (i) => <strong className="mono">{i.invoice_number}</strong> },
              {
                key: 'total',
                header: 'Total',
                render: (i) => <strong className="mono">{formatCurrency(i.total_amount, i.currency)}</strong>,
              },
              { key: 'due', header: 'Due Date', render: (i) => <span className="mono text-xs">{i.due_date}</span> },
              { key: 'status', header: 'Status', render: (i) => <StatusPill status={i.status} /> },
              {
                key: 'ref',
                header: 'Payment Reference',
                render: (i) => <span className="mono text-xs">{i.payment_reference || '—'}</span>,
              },
              {
                key: 'action',
                header: 'Action',
                render: (i) =>
                  i.status === 'ISSUED' || i.status === 'OVERDUE' ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setPayingInvoice(i);
                        setPaymentRef(i.payment_reference || '');
                      }}
                    >
                      Submit Payment Ref
                    </button>
                  ) : i.status === 'PAYMENT_SUBMITTED' ? (
                    <span className="text-xs text-muted">Awaiting Admin Verification</span>
                  ) : (
                    <span className="text-xs text-muted">Settled</span>
                  ),
              },
            ]}
          />
        </div>
      </div>

      {/* Partnerships / Subscriptions */}
      <div className="card">
        <div className="card-header">
          <h3 style={{ margin: 0 }}>Growth-Management Partnerships</h3>
        </div>
        <div className="card-body">
          <DataTable
            rows={data.subscriptions}
            rowKey={(s) => s.subscription_id}
            emptyTitle="No active partnership subscriptions"
            emptyDescription="Ongoing monthly growth-management plans will appear here once activated."
            columns={[
              { key: 'plan', header: 'Plan', render: (s) => <strong>{s.plan_name}</strong> },
              {
                key: 'fee',
                header: 'Recurring Fee',
                render: (s) => <span className="mono">{formatCurrency(s.monthly_fee, s.currency)}</span>,
              },
              { key: 'cycle', header: 'Cycle', render: (s) => s.billing_cycle },
              { key: 'renew', header: 'Next Renewal', render: (s) => <span className="mono text-xs">{s.next_renewal_date}</span> },
              { key: 'status', header: 'Status', render: (s) => <StatusPill status={s.status} /> },
            ]}
          />
        </div>
      </div>

      {/* Proposal Decision Modal */}
      <Modal
        open={Boolean(selectedProposal)}
        onClose={() => setSelectedProposal(null)}
        title={`Respond to ${selectedProposal?.proposal_number || ''}`}
      >
        {selectedProposal && (
          <div>
            <p className="text-sm text-muted">
              Total Investment:{' '}
              <strong className="mono">
                {formatCurrency(selectedProposal.total_amount, selectedProposal.currency)}
              </strong>
            </p>
            <div className="form-group">
              <label className="form-label" htmlFor="prop-note">Decision Note or Revision Request (Optional)</label>
              <textarea
                id="prop-note"
                className="form-textarea"
                value={decisionNote}
                onChange={(e) => setDecisionNote(e.target.value)}
                placeholder="Any kickoff notes or scope comments..."
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-danger"
                disabled={submittingDecision}
                onClick={() => void handleDecision(selectedProposal, 'DECLINED')}
              >
                <XCircle size={15} /> Decline
              </button>
              <button
                type="button"
                className="btn btn-success"
                disabled={submittingDecision}
                onClick={() => void handleDecision(selectedProposal, 'ACCEPTED')}
              >
                <CheckCircle2 size={15} /> Accept Proposal &amp; Onboard
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Submit Payment Reference Modal */}
      <Modal
        open={Boolean(payingInvoice)}
        onClose={() => setPayingInvoice(null)}
        title={`Submit Payment Reference — ${payingInvoice?.invoice_number || ''}`}
      >
        {payingInvoice && (
          <form onSubmit={handleSubmitPayment}>
            <p className="text-sm text-muted">
              Amount Due:{' '}
              <strong className="mono">
                {formatCurrency(payingInvoice.total_amount, payingInvoice.currency)}
              </strong>
              . Enter your bank transfer, wire, or remittance transaction reference below so an
              authorised NextStep administrator can verify settlement.
            </p>
            <div className="form-group">
              <label className="form-label" htmlFor="pay-ref">Transaction / Remittance Reference *</label>
              <input
                id="pay-ref"
                className="form-input mono"
                required
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                placeholder="WIRE-2025-88412"
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPayingInvoice(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submittingPay}>
                {submittingPay ? 'Submitting...' : 'Submit Reference'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
