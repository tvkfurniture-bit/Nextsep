import React, { useMemo, useState } from 'react';
import { CheckCircle2, Mail, MessageSquare, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { ErrorBanner } from '../../components/UI';

const DEFAULT_CONTACT_FAQS = [
  {
    content_id: 'cfaq-1',
    title: 'How quickly does NextStep respond to Growth Audit or support inquiries?',
    subtitle_or_answer:
      'Every inquiry receives an automated ticket reference immediately and is reviewed by a NextStep team member during business hours.',
  },
  {
    content_id: 'cfaq-2',
    title: 'Can agencies or consultants license the Prospect Intelligence platform?',
    subtitle_or_answer:
      'Yes—multi-tenant workspace support is built into our roadmap. Use this contact form and select "Partnership / Future SaaS" to join the onboarding waitlist.',
  },
  {
    content_id: 'cfaq-3',
    title: 'How are invoices settled?',
    subtitle_or_answer:
      'Invoices are generated deterministically upon Proposal acceptance inside your Client Portal, with zero hidden payment-gateway surcharges and verified human settlement.',
  },
];

export const SupportAndContactPage: React.FC<{ onNavigate: (route: string) => void }> = ({
  onNavigate,
}) => {
  const { publicData } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('GENERAL');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [ticketId, setTicketId] = useState('');
  const [faqQuery, setFaqQuery] = useState('');

  const allFaqs = useMemo(() => {
    const dynamicFaqs = publicData.faqs || [];
    return dynamicFaqs.length > 0 ? [...dynamicFaqs, ...DEFAULT_CONTACT_FAQS] : DEFAULT_CONTACT_FAQS;
  }, [publicData.faqs]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return allFaqs;
    return allFaqs.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.subtitle_or_answer.toLowerCase().includes(q)
    );
  }, [allFaqs, faqQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const ticket = await api.submitContactTicket({
        requester_email: email,
        subject,
        category,
        priority,
        description,
      });
      setTicketId(ticket.ticket_id);
      toast.success(`Inquiry logged (${ticket.ticket_id}).`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not submit inquiry.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section">
      <div className="section-header">
        <span className="section-eyebrow">Contact &amp; Support</span>
        <h1>Speak With NextStep Technology™</h1>
        <p className="text-muted">
          Have a question about Growth Audits, custom Blueprints, Partnerships, or an existing
          engagement? Submit a tracked inquiry below.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Mail size={18} color="var(--brand-600)" />
            <h3 style={{ margin: 0 }}>Submit Support or Commercial Inquiry</h3>
          </div>

          {ticketId ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <CheckCircle2 size={22} color="var(--emerald-600)" />
                <strong>Inquiry Received</strong>
              </div>
              <p className="text-sm text-muted">
                Your inquiry has been logged under ticket reference{' '}
                <strong className="mono">{ticketId}</strong>.
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setTicketId('');
                  setSubject('');
                  setDescription('');
                }}
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {errorMsg && <ErrorBanner message={errorMsg} />}

              <div className="form-group">
                <label className="form-label" htmlFor="contact-email">Your Email *</label>
                <input
                  id="contact-email"
                  type="email"
                  className="form-input"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-cat">Category</label>
                  <select
                    id="contact-cat"
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="GENERAL">General Inquiry</option>
                    <option value="AUDIT">Growth Audit Question</option>
                    <option value="PARTNERSHIP">Partnership / Future SaaS</option>
                    <option value="BILLING">Billing &amp; Invoices</option>
                    <option value="TECHNICAL">Technical Support</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-prio">Priority</label>
                  <select
                    id="contact-prio"
                    className="form-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-subj">Subject *</label>
                <input
                  id="contact-subj"
                  className="form-input"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-desc">Message *</label>
                <textarea
                  id="contact-desc"
                  className="form-textarea"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                {submitting ? 'Submitting...' : 'Send Inquiry'}
              </button>
            </form>
          )}
        </div>

        <div>
          <div className="card card-body" style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <MessageSquare size={18} color="var(--brand-600)" />
              <h3 style={{ margin: 0 }}>Search Knowledge &amp; FAQs</h3>
            </div>
            <div className="form-group" style={{ position: 'relative' }}>
              <Search
                size={15}
                style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }}
              />
              <input
                className="form-input"
                style={{ paddingLeft: '2.1rem' }}
                placeholder="Search questions..."
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {filteredFaqs.map((faq) => (
                <div key={faq.content_id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 4 }}>
                    {faq.title}
                  </div>
                  <div className="text-xs text-muted">{faq.subtitle_or_answer}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="info-banner text-sm">
            Already an active client?{' '}
            <a href="#/login" onClick={(e) => { e.preventDefault(); onNavigate('/login'); }}>
              Sign in to your Client Portal
            </a>{' '}
            to view live ticket updates and 30/60/90 milestones.
          </div>
        </div>
      </div>
    </div>
  );
};
