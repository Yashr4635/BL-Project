import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppStoreProvider, useAppStore } from './store/AppStoreContext';
import { ToastContainer } from './components/ui/Primitives';
import { HomePage } from './pages/public/HomePage';
import { ProductPage } from './pages/public/ProductPage';
import { SolutionsPage } from './pages/public/SolutionsPage';
import { PricingPage } from './pages/public/PricingPage';
import { LoginPage, OnboardingPage, SignupPage } from './pages/public/AuthAndOnboardingPages';
import { DashboardPage } from './pages/app/DashboardPage';
import { LeadsPage } from './pages/app/LeadsPage';
import { InboxPage } from './pages/app/InboxPage';
import { ClientsPage } from './pages/app/ClientsPage';
import { FinancePage } from './pages/app/FinancePage';
import { ProjectsPage } from './pages/app/ProjectsPage';
import { SupportPage } from './pages/app/SupportPage';
import { AnalyticsPage } from './pages/app/AnalyticsPage';
import { AutomationPage } from './pages/app/AutomationPage';
import { TeamPage } from './pages/app/TeamPage';
import { SettingsPage } from './pages/app/SettingsPage';

const ROUTE_META: Record<string, { title: string; description: string; noindex?: boolean }> = {
  '/': {
    title: 'FlowPilot AI — Every lead. Every handoff. Nothing falls through.',
    description:
      'AI-powered Revenue Operations & Business Automation SaaS connecting sales, AI communication, onboarding, invoicing, delivery, and support.',
  },
  '/product': {
    title: 'Product & Architecture — FlowPilot AI',
    description:
      'Explore Revenue Leakage Radar, Intelligent Handoff Engine, AI Action Centre, Smart Workforce Allocation, and Adaptive Workflows.',
  },
  '/solutions': {
    title: 'Industry Solutions — FlowPilot AI',
    description:
      'Multi-tenant business automation for IT agencies, consulting firms, and B2B service providers.',
  },
  '/pricing': {
    title: 'Plans & Pricing — FlowPilot AI',
    description:
      'Starter (₹999/mo), Professional (₹2,999/mo), and Enterprise (₹9,999/mo) plans with interactive ROI calculator.',
  },
  '/login': { title: 'Sign In — FlowPilot AI', description: 'Access your FlowPilot AI workspace.', noindex: true },
  '/signup': { title: 'Start Free Trial — FlowPilot AI', description: 'Create your FlowPilot AI workspace.', noindex: true },
  '/onboarding': { title: 'Workspace Setup — FlowPilot AI', description: 'Configure industry workflows.', noindex: true },
};

const RouteHeadManager: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const isAppRoute = pathname.startsWith('/app');
    const meta = ROUTE_META[pathname];

    if (isAppRoute) {
      document.title = 'Workspace — FlowPilot AI';
    } else if (meta) {
      document.title = meta.title;
    }

    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = isAppRoute || meta?.noindex ? 'noindex, nofollow' : 'index, follow';

    const descMeta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (descMeta && meta?.description) {
      descMeta.content = meta.description;
    }
  }, [pathname]);

  return null;
};

const AppRoutesWithToasts: React.FC = () => {
  const { toasts, dismissToast } = useAppStore();

  return (
    <>
      <RouteHeadManager />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/product" element={<ProductPage />} />
        <Route path="/solutions" element={<SolutionsPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />

        <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="/app/dashboard" element={<DashboardPage />} />
        <Route path="/app/leads" element={<LeadsPage />} />
        <Route path="/app/inbox" element={<InboxPage />} />
        <Route path="/app/clients" element={<ClientsPage />} />
        <Route path="/app/finance" element={<FinancePage />} />
        <Route path="/app/projects" element={<ProjectsPage />} />
        <Route path="/app/support" element={<SupportPage />} />
        <Route path="/app/analytics" element={<AnalyticsPage />} />
        <Route path="/app/automation" element={<AutomationPage />} />
        <Route path="/app/team" element={<TeamPage />} />
        <Route path="/app/settings" element={<SettingsPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AppStoreProvider>
        <AppRoutesWithToasts />
      </AppStoreProvider>
    </BrowserRouter>
  );
}

export default App;
