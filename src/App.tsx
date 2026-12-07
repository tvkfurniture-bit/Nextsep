import React, { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout, PortalLayout } from './components/Layout';
import { EmptyState, LoadingState } from './components/UI';

import { HomePage } from './pages/public/HomePage';
import { AboutPage, PrivacyPage, TermsPage } from './pages/public/AboutAndLegalPages';
import { PricingPage, ServicesPage } from './pages/public/ServicesAndPricingPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/public/AuthPages';
import { SupportAndContactPage } from './pages/public/SupportAndContactPage';
import { BlueprintPreviewPage } from './pages/public/BlueprintPreviewPage';

import { ClientDashboardPage } from './pages/client/ClientDashboardPage';
import { ClientProposalsAndInvoicesPage } from './pages/client/ClientProposalsAndInvoicesPage';
import { ClientProfileAndSupportPage } from './pages/client/ClientProfileAndSupportPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ProspectIntelligencePage } from './pages/admin/ProspectIntelligencePage';
import { BlueprintAndProposalPage } from './pages/admin/BlueprintAndProposalPage';
import { PipelineAndClientsPage } from './pages/admin/PipelineAndClientsPage';
import { AutomationAndAIPage } from './pages/admin/AutomationAndAIPage';
import { AdminSettingsAndAuditPage } from './pages/admin/AdminSettingsAndAuditPage';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected application error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container section" style={{ maxWidth: 560 }}>
          <div className="card card-body">
            <h2>Something went wrong</h2>
            <p className="text-sm text-muted">{this.state.message}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function parseHashPath(): string {
  if (typeof window === 'undefined') return '/';
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const qIdx = raw.indexOf('?');
  const path = qIdx === -1 ? raw : raw.slice(0, qIdx);
  return path.startsWith('/') ? path : `/${path}`;
}

const AppRouter: React.FC = () => {
  const { loadingAuth, isAuthenticated, isAnalystOrAdmin, isAdmin } = useAuth();
  const [path, setPath] = useState<string>(() => parseHashPath());

  const navigate = useCallback((route: string) => {
    const normalized = route.startsWith('/') ? route : `/${route}`;
    window.location.hash = `#${normalized}`;
    setPath(normalized.split('?')[0]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setPath(parseHashPath());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Client Portal Routes
  if (path.startsWith('/portal')) {
    if (loadingAuth) {
      return (
        <PublicLayout currentPath={path} onNavigate={navigate}>
          <LoadingState label="Verifying Client session..." />
        </PublicLayout>
      );
    }
    if (!isAuthenticated) {
      return (
        <PublicLayout currentPath="/login" onNavigate={navigate}>
          <LoginPage onNavigate={navigate} />
        </PublicLayout>
      );
    }

    let pageTitle = 'Client Dashboard';
    let content: React.ReactNode = <ClientDashboardPage onNavigate={navigate} />;
    if (path === '/portal/engagements') {
      pageTitle = 'Blueprints, Proposals & Billing';
      content = <ClientProposalsAndInvoicesPage />;
    } else if (path === '/portal/profile') {
      pageTitle = 'Organisation Profile & Support';
      content = <ClientProfileAndSupportPage />;
    }

    return (
      <PortalLayout
        mode="CLIENT"
        currentPath={path}
        pageTitle={pageTitle}
        onNavigate={navigate}
      >
        {content}
      </PortalLayout>
    );
  }

  // Admin & Operations Command Centre Routes
  if (path.startsWith('/admin')) {
    if (loadingAuth) {
      return (
        <PublicLayout currentPath={path} onNavigate={navigate}>
          <LoadingState label="Verifying Operations session..." />
        </PublicLayout>
      );
    }
    if (!isAuthenticated) {
      return (
        <PublicLayout currentPath="/login" onNavigate={navigate}>
          <LoginPage onNavigate={navigate} />
        </PublicLayout>
      );
    }
    if (!isAnalystOrAdmin) {
      return (
        <PublicLayout currentPath={path} onNavigate={navigate}>
          <div className="container section" style={{ maxWidth: 640 }}>
            <EmptyState
              title="Access Restricted"
              description="The Operations Command Centre requires Analyst or Administrator permissions."
              action={
                <button type="button" className="btn btn-primary" onClick={() => navigate('/portal/dashboard')}>
                  Go to Client Portal
                </button>
              }
            />
          </div>
        </PublicLayout>
      );
    }

    let pageTitle = 'Command Centre';
    let content: React.ReactNode = <AdminDashboardPage onNavigate={navigate} />;

    if (path === '/admin/prospects') {
      pageTitle = 'Prospect Intelligence & Evidence Ledger';
      content = <ProspectIntelligencePage onNavigate={navigate} />;
    } else if (path === '/admin/blueprints') {
      pageTitle = 'Blueprints & Commercial Proposals';
      content = <BlueprintAndProposalPage onNavigate={navigate} />;
    } else if (path === '/admin/pipeline') {
      pageTitle = 'Sales Pipeline, Clients & Revenue';
      content = <PipelineAndClientsPage />;
    } else if (path === '/admin/automation') {
      pageTitle = 'Automation Centre & AI Desk';
      content = <AutomationAndAIPage />;
    } else if (path === '/admin/settings') {
      pageTitle = 'Settings, Hero CMS & Audit Logs';
      content = isAdmin ? (
        <AdminSettingsAndAuditPage />
      ) : (
        <EmptyState
          title="Administrator Role Required"
          description="System settings, Hero CMS, service catalogue, and audit logs require ADMIN privileges."
        />
      );
    }

    return (
      <PortalLayout
        mode="ADMIN"
        currentPath={path}
        pageTitle={pageTitle}
        onNavigate={navigate}
      >
        {content}
      </PortalLayout>
    );
  }

  // Public Routes
  let publicView: React.ReactNode;
  if (path === '/' || path === '') {
    publicView = <HomePage onNavigate={navigate} />;
  } else if (path === '/about') {
    publicView = <AboutPage onNavigate={navigate} />;
  } else if (path === '/services') {
    publicView = <ServicesPage onNavigate={navigate} />;
  } else if (path.startsWith('/services/')) {
    const slug = path.replace('/services/', '').trim();
    publicView = <ServicesPage slug={slug} onNavigate={navigate} />;
  } else if (path === '/pricing') {
    publicView = <PricingPage onNavigate={navigate} />;
  } else if (path === '/how-it-works') {
    publicView = <HowItWorksPage onNavigate={navigate} />;
  } else if (path === '/contact') {
    publicView = <SupportAndContactPage onNavigate={navigate} />;
  } else if (path === '/login') {
    publicView = <LoginPage onNavigate={navigate} />;
  } else if (path === '/register') {
    publicView = <RegisterPage onNavigate={navigate} />;
  } else if (path === '/forgot-password') {
    publicView = <ForgotPasswordPage onNavigate={navigate} />;
  } else if (path === '/terms') {
    publicView = <TermsPage />;
  } else if (path === '/privacy') {
    publicView = <PrivacyPage />;
  } else if (path.startsWith('/preview/')) {
    const token = path.replace('/preview/', '').trim();
    publicView = <BlueprintPreviewPage shareToken={token} onNavigate={navigate} />;
  } else {
    publicView = (
      <div className="container section" style={{ maxWidth: 640 }}>
        <EmptyState
          title="Page Not Found"
          description="The requested route does not exist on NextStep Technology™."
          action={
            <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
              Return Home
            </button>
          }
        />
      </div>
    );
  }

  return (
    <PublicLayout currentPath={path} onNavigate={navigate}>
      {publicView}
    </PublicLayout>
  );
};

export const App: React.FC = () => (
  <AppErrorBoundary>
    <ToastProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ToastProvider>
  </AppErrorBoundary>
);

export default App;
