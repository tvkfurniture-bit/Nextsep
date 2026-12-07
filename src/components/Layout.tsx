import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Bell,
  Briefcase,
  Compass,
  FileText,
  Globe,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import {
  ADMIN_NAV_LINKS,
  BRAND,
  CLIENT_NAV_LINKS,
  getConfiguredApiUrl,
  PUBLIC_NAV_LINKS,
} from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { NotificationItem } from '../types';
import { BackendConnectionModal, NotificationDrawer } from './UI';

export const PublicLayout: React.FC<{
  currentPath: string;
  onNavigate: (route: string) => void;
  children: React.ReactNode;
}> = ({ currentPath, onNavigate, children }) => {
  const { isAuthenticated, isAnalystOrAdmin, publicData, refreshPublicData, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [connModalOpen, setConnModalOpen] = useState(false);

  const navigate = (route: string) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="public-header">
        <div className="container header-inner">
          <a
            href="#/"
            className="brand-mark"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
          >
            <span className="brand-logo-box">NS</span>
            <span>
              NextStep <span style={{ color: 'var(--brand-600)' }}>Technology™</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Main navigation">
            {PUBLIC_NAV_LINKS.map((link) => (
              <a
                key={link.route}
                href={`#${link.route}`}
                className={`nav-link ${currentPath === link.route ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(link.route);
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="header-actions header-actions-desktop">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate(isAnalystOrAdmin ? '/admin/dashboard' : '/portal/dashboard')}
                >
                  Open {isAnalystOrAdmin ? 'Command Centre' : 'Client Portal'}
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => void logout()}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate('/login')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/how-it-works')}
                >
                  Request Audit
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="mobile-nav-drawer">
            {PUBLIC_NAV_LINKS.map((link) => (
              <a
                key={link.route}
                href={`#${link.route}`}
                className={`nav-link ${currentPath === link.route ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(link.route);
                }}
              >
                {link.label}
              </a>
            ))}
            <hr style={{ border: 0, borderTop: '1px solid var(--border)', width: '100%' }} />
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate(isAnalystOrAdmin ? '/admin/dashboard' : '/portal/dashboard')}
                >
                  Open {isAnalystOrAdmin ? 'Command Centre' : 'Client Portal'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => void logout()}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-secondary" onClick={() => navigate('/login')}>
                  Sign In
                </button>
                <button type="button" className="btn btn-primary" onClick={() => navigate('/register')}>
                  Client Registration
                </button>
              </>
            )}
          </div>
        )}
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="public-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <span className="brand-logo-box">NS</span>
                <strong style={{ color: '#fff', fontSize: '1.05rem' }}>{BRAND.name}</strong>
              </div>
              <p className="text-sm" style={{ color: '#94a3b8' }}>
                {BRAND.tagline}
              </p>
              <div className="social-links" aria-label="Social channels">
                {(publicData.socialLinks || []).map((soc) => (
                  <a
                    key={soc.content_id}
                    href={soc.media_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-pill"
                    title={soc.subtitle_or_answer || soc.title}
                  >
                    <Globe size={13} /> {soc.title}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4>Platform</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <a href="#/services" onClick={(e) => { e.preventDefault(); navigate('/services'); }}>Services &amp; Scope</a>
                <a href="#/pricing" onClick={(e) => { e.preventDefault(); navigate('/pricing'); }}>Pricing &amp; Estimator</a>
                <a href="#/how-it-works" onClick={(e) => { e.preventDefault(); navigate('/how-it-works'); }}>How It Works</a>
                <a href="#/about" onClick={(e) => { e.preventDefault(); navigate('/about'); }}>About NextStep</a>
              </div>
            </div>

            <div>
              <h4>Portals</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <a href="#/login" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>Client &amp; Team Sign In</a>
                <a href="#/register" onClick={(e) => { e.preventDefault(); navigate('/register'); }}>Client Registration</a>
                <a href="#/contact" onClick={(e) => { e.preventDefault(); navigate('/contact'); }}>Support &amp; FAQs</a>
                <button
                  type="button"
                  onClick={() => setConnModalOpen(true)}
                  style={{
                    background: 'transparent',
                    border: 0,
                    padding: 0,
                    color: '#93c5fd',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '0.86rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Link2 size={13} /> {getConfiguredApiUrl() ? 'Backend Linked' : 'Connect Backend URL'}
                </button>
              </div>
            </div>

            <div>
              <h4>Governance &amp; Legal</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <a href="#/terms" onClick={(e) => { e.preventDefault(); navigate('/terms'); }}>Terms &amp; Conditions</a>
                <a href="#/privacy" onClick={(e) => { e.preventDefault(); navigate('/privacy'); }}>Privacy &amp; AI Policy</a>
              </div>
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid rgba(255,255,255,0.12)',
              paddingTop: '1.25rem',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              fontSize: '0.82rem',
              color: '#94a3b8',
            }}
          >
            <span>{BRAND.copyright}</span>
            <span>AI supports research; human specialists validate findings &amp; approve proposals.</span>
          </div>
        </div>
      </footer>

      <BackendConnectionModal
        open={connModalOpen}
        onClose={() => setConnModalOpen(false)}
        onConnected={() => void refreshPublicData()}
      />
    </div>
  );
};

export const PortalLayout: React.FC<{
  mode: 'CLIENT' | 'ADMIN';
  currentPath: string;
  pageTitle: string;
  onNavigate: (route: string) => void;
  children: React.ReactNode;
}> = ({ mode, currentPath, pageTitle, onNavigate, children }) => {
  const { user, logout, refreshPublicData } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [connOpen, setConnOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadNotifications = useCallback(async () => {
    if (!getConfiguredApiUrl()) return;
    try {
      const res = await api.getNotifications();
      setNotifications(res.notifications || []);
    } catch {
      // Ignore transient notification fetch error
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.notification_id === id ? { ...n, status: 'READ' } : n))
      );
    } catch {
      // Ignore
    }
  };

  const unreadCount = notifications.filter((n) => n.status === 'UNREAD').length;
  const links = mode === 'ADMIN' ? ADMIN_NAV_LINKS : CLIENT_NAV_LINKS;

  const iconForRoute = (route: string) => {
    if (route.includes('dashboard')) return <LayoutDashboard size={17} />;
    if (route.includes('prospects')) return <Compass size={17} />;
    if (route.includes('blueprints') || route.includes('engagements')) return <FileText size={17} />;
    if (route.includes('pipeline')) return <Briefcase size={17} />;
    if (route.includes('automation')) return <Activity size={17} />;
    if (route.includes('settings')) return <Settings size={17} />;
    if (route.includes('profile')) return <UserCheck size={17} />;
    return <Layers size={17} />;
  };

  return (
    <div className="portal-shell">
      <div
        className={`sidebar-mobile-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`portal-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.25rem 0.5rem 1.25rem',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            marginBottom: '1rem',
          }}
        >
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#fff', textDecoration: 'none', fontWeight: 700 }}
          >
            <span className="brand-logo-box" style={{ width: 32, height: 32, fontSize: '0.85rem' }}>
              NS
            </span>
            <span>{mode === 'ADMIN' ? 'NextStep Ops' : 'Client Portal'}</span>
          </a>
        </div>

        <nav style={{ flex: 1 }} aria-label="Portal Navigation">
          {links.map((item) => (
            <button
              key={item.route}
              type="button"
              className={`portal-nav-btn ${currentPath === item.route ? 'active' : ''}`}
              onClick={() => {
                setSidebarOpen(false);
                onNavigate(item.route);
              }}
            >
              {iconForRoute(item.route)}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.85rem' }}>
          <button
            type="button"
            className="portal-nav-btn"
            onClick={() => onNavigate('/')}
          >
            <Globe size={17} />
            <span>Public Website</span>
          </button>
          <button
            type="button"
            className="portal-nav-btn"
            onClick={() => void logout()}
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="icon-btn"
              aria-label="Toggle sidebar"
              onClick={() => setSidebarOpen((o) => !o)}
            >
              <Menu size={18} />
            </button>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>{pageTitle}</h2>
              <div className="text-xs text-muted">
                Signed in as {user?.full_name} ({user?.email})
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="badge badge-observation">
              <ShieldCheck size={12} /> {user?.role}
            </span>
            {mode === 'ADMIN' && (
              <button
                type="button"
                className="icon-btn"
                title="Backend API Connection"
                aria-label="Backend API Connection"
                onClick={() => setConnOpen(true)}
              >
                <Link2 size={17} />
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              aria-label="Open Notification Centre"
              onClick={() => {
                void loadNotifications();
                setNotifOpen(true);
              }}
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    background: 'var(--red-600)',
                    color: '#fff',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    minWidth: 17,
                    height: 17,
                    borderRadius: '999px',
                    display: 'grid',
                    placeItems: 'center',
                    padding: '0 4px',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="portal-content">{children}</main>
      </div>

      <NotificationDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        onMarkRead={(id) => void handleMarkRead(id)}
        onNavigate={onNavigate}
      />

      <BackendConnectionModal
        open={connOpen}
        onClose={() => setConnOpen(false)}
        onConnected={() => void refreshPublicData()}
      />
    </div>
  );
};
