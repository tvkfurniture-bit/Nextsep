import React, { useEffect, useState } from 'react';
import { Link2, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { getConfiguredApiUrl } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { BackendConnectionModal, ErrorBanner } from '../../components/UI';

function readReferralFromHash(): string {
  if (typeof window === 'undefined') return '';
  const hash = window.location.hash || '';
  const qIndex = hash.indexOf('?');
  if (qIndex === -1) return '';
  const params = new URLSearchParams(hash.slice(qIndex + 1));
  return (params.get('ref') || '').trim().toUpperCase();
}

export const LoginPage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const { login, bootstrapAdmin, publicData, publicDataLoaded, refreshPublicData } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // First-run Admin bootstrap state (only available when hasAdmin === false)
  const [showBootstrap, setShowBootstrap] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [connOpen, setConnOpen] = useState(false);

  const apiLinked = Boolean(getConfiguredApiUrl());

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const account = await login(email, password);
      toast.success(`Welcome back, ${account.full_name}.`);
      onNavigate(account.role === 'ADMIN' || account.role === 'ANALYST' ? '/admin/dashboard' : '/portal/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const account = await bootstrapAdmin({
        full_name: adminName,
        email: adminEmail,
        password: adminPassword,
      });
      toast.success(`Initial Admin provisioned: ${account.email}`);
      onNavigate('/admin/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Bootstrap failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section" style={{ maxWidth: 480 }}>
      {!apiLinked && (
        <div className="info-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
          <span className="text-xs">
            Link your deployed Google Apps Script <code>/exec</code> URL before signing in.
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConnOpen(true)}>
            <Link2 size={13} /> Connect
          </button>
        </div>
      )}

      {apiLinked && publicDataLoaded && !publicData.hasAdmin && (
        <div className="card card-body" style={{ marginBottom: '1.25rem', borderColor: 'var(--brand-600)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <ShieldCheck size={18} color="var(--brand-600)" />
            <strong>First-Time Setup: Provision Initial Admin</strong>
          </div>
          <p className="text-xs text-muted">
            No Administrator account exists in Google Sheets yet. Create the initial Admin account
            now (this setup locks permanently once created).
          </p>
          {!showBootstrap ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowBootstrap(true)}>
              Create Initial Admin Account
            </button>
          ) : (
            <form onSubmit={handleBootstrap}>
              <div className="form-group">
                <label className="form-label" htmlFor="boot-name">Full Name</label>
                <input
                  id="boot-name"
                  className="form-input"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="boot-email">Admin Email</label>
                <input
                  id="boot-email"
                  type="email"
                  className="form-input"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="boot-pass">Strong Password (8+ chars, letters &amp; numbers)</label>
                <input
                  id="boot-pass"
                  type="password"
                  className="form-input"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Provisioning...' : 'Provision Admin & Enter Command Centre'}
              </button>
            </form>
          )}
        </div>
      )}

      <div className="card card-body">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <Lock size={18} color="var(--brand-600)" />
          <h1 style={{ fontSize: '1.45rem', margin: 0 }}>Sign In to NextStep</h1>
        </div>
        <p className="text-sm text-muted" style={{ marginBottom: '1.25rem' }}>
          Access your Client Growth Portal or NextStep Operations Command Centre.
        </p>

        {errorMsg && <ErrorBanner message={errorMsg} />}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', fontSize: '0.84rem' }}>
          <a href="#/forgot-password" onClick={(e) => { e.preventDefault(); onNavigate('/forgot-password'); }}>
            Forgot password?
          </a>
          <a href="#/register" onClick={(e) => { e.preventDefault(); onNavigate('/register'); }}>
            Create Client Account
          </a>
        </div>
      </div>

      <BackendConnectionModal
        open={connOpen}
        onClose={() => setConnOpen(false)}
        onConnected={() => void refreshPublicData()}
      />
    </div>
  );
};

export const RegisterPage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const { registerClient } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('B2B Services');
  const [sizeBand, setSizeBand] = useState('10-50');
  const [referralCode, setReferralCode] = useState(() => readReferralFromHash());
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const code = readReferralFromHash();
    if (code) setReferralCode(code);
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await registerClient({
        full_name: fullName,
        company_name: companyName,
        email,
        password,
        website,
        industry,
        size_band: sizeBand,
        referral_code: referralCode,
      });
      toast.success('Client account created.');
      onNavigate('/portal/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section" style={{ maxWidth: 560 }}>
      <div className="card card-body">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <UserPlus size={18} color="var(--brand-600)" />
          <h1 style={{ fontSize: '1.45rem', margin: 0 }}>Client Portal Registration</h1>
        </div>
        <p className="text-sm text-muted" style={{ marginBottom: '1.25rem' }}>
          Create an isolated organisation workspace to track audits, 30/60/90 blueprints, proposals,
          and invoices.
        </p>

        {errorMsg && <ErrorBanner message={errorMsg} />}

        <form onSubmit={handleRegister}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name *</label>
              <input
                id="reg-name"
                className="form-input"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-company">Company Name *</label>
              <input
                id="reg-company"
                className="form-input"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Work Email *</label>
              <input
                id="reg-email"
                type="email"
                className="form-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-website">Website URL</label>
              <input
                id="reg-website"
                className="form-input"
                placeholder="https://example.com"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-3">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-industry">Industry</label>
              <input
                id="reg-industry"
                className="form-input"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-size">Company Size</label>
              <select
                id="reg-size"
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
            <div className="form-group">
              <label className="form-label" htmlFor="reg-ref">Referral Code</label>
              <input
                id="reg-ref"
                className="form-input mono"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="NS-XXXXXX"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-pass">Password (min 8 chars, letters &amp; numbers) *</label>
            <input
              id="reg-pass"
              type="password"
              className="form-input"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Creating Workspace...' : 'Create Client Account'}
          </button>
        </form>

        <div style={{ marginTop: '1rem', fontSize: '0.84rem', textAlign: 'center' }}>
          Already registered?{' '}
          <a href="#/login" onClick={(e) => { e.preventDefault(); onNavigate('/login'); }}>
            Sign in here
          </a>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC<{ onNavigate: (route: string) => void }> = ({
  onNavigate,
}) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await api.requestPasswordReset(email);
      setMessage(res.message);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process reset request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section" style={{ maxWidth: 460 }}>
      <div className="card card-body">
        <h2>Reset Password</h2>
        <p className="text-sm text-muted">
          Enter your registered email address to receive a temporary password if your account is
          active.
        </p>

        {errorMsg && <ErrorBanner message={errorMsg} />}
        {message && <div className="info-banner text-sm">{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reset-email">Account Email</label>
            <input
              id="reset-email"
              type="email"
              className="form-input"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Sending...' : 'Request Temporary Password'}
          </button>
        </form>

        <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.84rem' }}>
          <a href="#/login" onClick={(e) => { e.preventDefault(); onNavigate('/login'); }}>
            Back to Sign In
          </a>
        </div>
      </div>
    </div>
  );
};
