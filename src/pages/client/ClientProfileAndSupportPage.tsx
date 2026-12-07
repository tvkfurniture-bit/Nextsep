import React, { useCallback, useEffect, useState } from 'react';
import { Building2, KeyRound, LifeBuoy } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { DataTable, ErrorBanner, LoadingState, StatusPill } from '../../components/UI';
import type { SupportTicket } from '../../types';

export const ClientProfileAndSupportPage: React.FC = () => {
  const { user, organization, refreshUser } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [companyName, setCompanyName] = useState(organization?.company_name || '');
  const [industry, setIndustry] = useState(organization?.industry || '');
  const [website, setWebsite] = useState(organization?.website || '');
  const [sizeBand, setSizeBand] = useState(organization?.size_band || '10-50');
  const [phone, setPhone] = useState(organization?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('BLUEPRINT');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [description, setDescription] = useState('');
  const [creatingTicket, setCreatingTicket] = useState(false);

  const loadTickets = useCallback(async () => {
    setLoadingTickets(true);
    setErrorMsg('');
    try {
      const res = await api.getClientPortalData();
      setTickets(res.tickets || []);
      if (res.organization) {
        setCompanyName(res.organization.company_name);
        setIndustry(res.organization.industry);
        setWebsite(res.organization.website);
        setSizeBand(res.organization.size_band);
        setPhone(res.organization.phone);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load profile/tickets.');
    } finally {
      setLoadingTickets(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.updateClientProfile({
        full_name: fullName,
        company_name: companyName,
        industry,
        website,
        size_band: sizeBand,
        phone,
      });
      await refreshUser();
      toast.success('Organisation profile updated.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Profile update failed.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not change password.');
    } finally {
      setSavingPass(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingTicket(true);
    try {
      await api.createClientTicket({ subject, category, priority, description });
      setSubject('');
      setDescription('');
      toast.success('Support ticket submitted.');
      await loadTickets();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create ticket.');
    } finally {
      setCreatingTicket(false);
    }
  };

  if (loadingTickets) return <LoadingState label="Loading profile and support records..." />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {errorMsg && <ErrorBanner message={errorMsg} onRetry={() => void loadTickets()} />}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Building2 size={18} color="var(--brand-600)" />
            <h3 style={{ margin: 0 }}>Organisation &amp; Contact Profile</h3>
          </div>
          <form onSubmit={handleSaveProfile}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="prof-name">Primary Contact Name</label>
                <input
                  id="prof-name"
                  className="form-input"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-company">Company Name</label>
                <input
                  id="prof-company"
                  className="form-input"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="prof-industry">Industry</label>
                <input
                  id="prof-industry"
                  className="form-input"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-size">Company Size</label>
                <select
                  id="prof-size"
                  className="form-select"
                  value={sizeBand}
                  onChange={(e) => setSizeBand(e.target.value)}
                >
                  <option value="1-10">1–10</option>
                  <option value="10-50">10–50</option>
                  <option value="50-200">50–200</option>
                  <option value="200+">200+</option>
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="prof-web">Website URL</label>
                <input
                  id="prof-web"
                  className="form-input"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-phone">Phone</label>
                <input
                  id="prof-phone"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Organisation Profile'}
            </button>
          </form>
        </div>

        <div className="card card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <KeyRound size={18} color="var(--brand-600)" />
            <h3 style={{ margin: 0 }}>Account Security &amp; Password</h3>
          </div>
          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label className="form-label" htmlFor="sec-cur">Current Password</label>
              <input
                id="sec-cur"
                type="password"
                className="form-input"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="sec-new">New Password (8+ chars, letter + number)</label>
              <input
                id="sec-new"
                type="password"
                className="form-input"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-secondary" disabled={savingPass}>
              {savingPass ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {/* Support Desk */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <LifeBuoy size={18} color="var(--emerald-600)" />
            <h3 style={{ margin: 0 }}>Open a Support Ticket</h3>
          </div>
          <form onSubmit={handleCreateTicket}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="tck-cat">Category</label>
                <select
                  id="tck-cat"
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="BLUEPRINT">Growth Blueprint Question</option>
                  <option value="DELIVERY">Project Milestone</option>
                  <option value="BILLING">Billing &amp; Invoice</option>
                  <option value="TECHNICAL">Technical Support</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tck-prio">Priority</label>
                <select
                  id="tck-prio"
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
              <label className="form-label" htmlFor="tck-subj">Subject *</label>
              <input
                id="tck-subj"
                className="form-input"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="tck-desc">Details *</label>
              <textarea
                id="tck-desc"
                className="form-textarea"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={creatingTicket}>
              {creatingTicket ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 style={{ margin: 0 }}>Your Support Tickets</h3>
          </div>
          <div className="card-body">
            <DataTable
              rows={tickets}
              rowKey={(t) => t.ticket_id}
              emptyTitle="No support tickets"
              emptyDescription="Any tickets you submit will be tracked here with NextStep team notes."
              columns={[
                { key: 'id', header: 'ID', render: (t) => <span className="mono text-xs">{t.ticket_id}</span> },
                {
                  key: 'subj',
                  header: 'Subject',
                  render: (t) => (
                    <div>
                      <strong>{t.subject}</strong>
                      {t.admin_notes && <div className="text-xs text-muted">Note: {t.admin_notes}</div>}
                    </div>
                  ),
                },
                { key: 'status', header: 'Status', render: (t) => <StatusPill status={t.status} /> },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
