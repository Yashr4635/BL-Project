import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  ChevronRight,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  Menu,
  ReceiptIndianRupee,
  RotateCcw,
  Search,
  Settings,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { FlowPilotLogo } from '../brand/FlowPilotLogo';
import { Button, ModalDialog } from '../ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';
import {
  getRoleDefinition,
  INTERACTIVE_SWITCH_ROLES,
  ROLE_DEFINITIONS,
} from '../../lib/permissions';
import { deriveRevenueLeakageAlerts } from '../../lib/aiEngine';
import { RoleId } from '../../types/domain';
import { formatDateTimeShort, formatINR } from '../../lib/formatters';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  restricted?: boolean;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    db,
    activeOrg,
    orgLeads,
    orgClients,
    orgInvoices,
    orgPayments,
    orgOnboardingTasks,
    orgProjects,
    orgTickets,
    orgConversations,
    orgRecommendations,
    orgActivities,
    switchOrganization,
    switchRole,
    resetDemoWorkspace,
  } = useAppStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const roleDef = getRoleDefinition(db.activeRole);

  const leakageAlerts = useMemo(
    () =>
      deriveRevenueLeakageAlerts({
        orgId: activeOrg.id,
        leads: orgLeads,
        invoices: orgInvoices,
        payments: orgPayments,
        clients: orgClients,
        onboardingTasks: orgOnboardingTasks,
        projects: orgProjects,
        tickets: orgTickets,
      }),
    [
      activeOrg.id,
      orgLeads,
      orgInvoices,
      orgPayments,
      orgClients,
      orgOnboardingTasks,
      orgProjects,
      orgTickets,
    ]
  );

  const unreadInboxCount = orgConversations.filter(
    (c) => c.status === 'AI Draft Ready' || c.status === 'Needs Reply'
  ).length;
  const pendingAiCount = orgRecommendations.filter((r) => r.status === 'pending').length;
  const openTicketsCount = orgTickets.filter((t) => t.status !== 'Resolved').length;

  const navGroups: NavGroup[] = [
    {
      heading: 'Workspace',
      items: [
        { to: '/app/dashboard', label: 'Overview / Autopilot', icon: <LayoutDashboard className="h-4 w-4" /> },
      ],
    },
    {
      heading: 'Sales',
      items: [
        {
          to: '/app/leads',
          label: 'Leads',
          icon: <Briefcase className="h-4 w-4" />,
          badge: orgLeads.filter((l) => !l.convertedClientId && l.stage !== 'Lost').length,
        },
        { to: '/app/inbox', label: 'AI Inbox', icon: <Inbox className="h-4 w-4" />, badge: unreadInboxCount },
        { to: '/app/clients', label: 'Clients', icon: <Building2 className="h-4 w-4" /> },
      ],
    },
    {
      heading: 'Operations',
      items: [
        {
          to: '/app/finance',
          label: 'Finance',
          icon: <ReceiptIndianRupee className="h-4 w-4" />,
          restricted: !roleDef.canViewFinance,
        },
        { to: '/app/projects', label: 'Projects', icon: <FolderKanban className="h-4 w-4" /> },
        { to: '/app/support', label: 'Support', icon: <LifeBuoy className="h-4 w-4" />, badge: openTicketsCount },
      ],
    },
    {
      heading: 'Intelligence',
      items: [
        { to: '/app/analytics', label: 'Analytics', icon: <BarChart3 className="h-4 w-4" /> },
        { to: '/app/automation', label: 'Automation', icon: <Sparkles className="h-4 w-4" />, badge: pendingAiCount },
      ],
    },
    {
      heading: 'Management',
      items: [
        { to: '/app/team', label: 'Team', icon: <Users className="h-4 w-4" /> },
        { to: '/app/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);
  const currentNav = allNavItems.find((item) => location.pathname.startsWith(item.to));

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; sub: string; route: string }[] = [];

    orgLeads
      .filter(
        (l) =>
          l.companyName.toLowerCase().includes(q) || l.contactName.toLowerCase().includes(q)
      )
      .forEach((l) =>
        results.push({
          label: l.companyName,
          sub: `Lead · ${l.stage} · ${formatINR(l.estimatedValue)}`,
          route: '/app/leads',
        })
      );

    orgClients
      .filter((c) => c.companyName.toLowerCase().includes(q))
      .forEach((c) =>
        results.push({
          label: c.companyName,
          sub: `Client · ${c.contactName}`,
          route: '/app/clients',
        })
      );

    orgProjects
      .filter((p) => p.name.toLowerCase().includes(q))
      .forEach((p) =>
        results.push({
          label: p.name,
          sub: `Project · ${p.status} (${p.progressPct}%)`,
          route: '/app/projects',
        })
      );

    if (roleDef.canViewFinance) {
      orgInvoices
        .filter(
          (i) =>
            i.invoiceNumber.toLowerCase().includes(q) || i.title.toLowerCase().includes(q)
        )
        .forEach((i) =>
          results.push({
            label: i.invoiceNumber,
            sub: `Invoice · ${i.status} · ${formatINR(i.totalAmount)}`,
            route: '/app/finance',
          })
        );
    }

    return results.slice(0, 6);
  }, [searchQuery, orgLeads, orgClients, orgProjects, orgInvoices, roleDef.canViewFinance]);

  const SidebarContent = () => (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white text-pine">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
        <Link to="/" title="Back to FlowPilot AI public website">
          <FlowPilotLogo variant="dark" size="sm" showBadge />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded p-1 text-slate-500 hover:bg-ivory hover:text-pine lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Active Company switcher */}
      <div className="border-b border-slate-200 bg-ivory/50 px-4 py-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
          Your Company
        </div>
        <select
          aria-label="Switch company"
          value={activeOrg.id}
          onChange={(e) => switchOrganization(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] font-semibold text-pine focus:border-pine"
        >
          {db.organizations.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name} ({org.industry})
            </option>
          ))}
        </select>
        <div className="mt-1.5 flex items-center justify-between text-xs text-slate-muted">
          <span className="capitalize">{activeOrg.planId} plan</span>
          <span className="tabular-nums">{activeOrg.maxSeats} seats max</span>
        </div>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4" aria-label="Application modules">
        {navGroups.map((group) => (
          <div key={group.heading}>
            <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-muted">
              {group.heading}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-pine text-white font-semibold shadow-subtle'
                        : 'text-slate-700 hover:bg-ivory hover:text-pine'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5">
                        <span className={isActive ? 'text-lime-brand' : 'text-slate-500'}>
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        {item.restricted && (
                          <Lock
                            className={`h-3 w-3 ${isActive ? 'text-white/75' : 'text-slate-400'}`}
                            aria-label="Restricted for current role"
                          />
                        )}
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                              isActive
                                ? 'bg-lime-brand text-pine font-semibold'
                                : 'bg-ivory text-pine'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3 space-y-1.5 bg-ivory/40">
        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-pine transition-colors hover:bg-ivory"
        >
          <RotateCcw className="h-3.5 w-3.5 text-slate-600" />
          Reset Demo Workspace
        </button>
        <Link
          to="/"
          className="flex w-full items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white hover:text-pine"
        >
          ← Public Website
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-ivory text-pine">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-pine focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-lime-brand"
      >
        Skip to main content
      </a>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-pine/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-pine hover:bg-ivory lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav className="flex items-center gap-1.5 text-xs text-slate-muted" aria-label="Breadcrumb">
              <span className="hidden sm:inline">{activeOrg.name}</span>
              <ChevronRight className="hidden h-3.5 w-3.5 sm:inline" />
              <span className="font-semibold text-pine">
                {currentNav?.label ?? 'Workspace'}
              </span>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Global Search */}
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search leads, clients, projects..."
                className="w-56 rounded-lg border border-slate-200 bg-ivory/60 py-1.5 pl-8 pr-3 text-xs text-pine placeholder:text-slate-400 focus:border-pine focus:bg-white focus:outline-none"
              />
              {searchResults.length > 0 && (
                <div className="absolute right-0 top-9 z-40 w-72 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  {searchResults.map((res, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        navigate(res.route);
                      }}
                      className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-ivory"
                    >
                      <span className="text-xs font-semibold text-pine">{res.label}</span>
                      <span className="text-[11px] text-slate-muted">{res.sub}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Interactive Role Switcher */}
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-ivory/80 px-2.5 py-1">
              <Shield className="h-3.5 w-3.5 text-pine" />
              <span className="hidden text-[11px] text-slate-muted sm:inline">Role:</span>
              <select
                aria-label="Switch demo role"
                value={db.activeRole}
                onChange={(e) => switchRole(e.target.value as RoleId)}
                className="bg-transparent text-xs font-semibold text-pine focus:outline-none"
              >
                {INTERACTIVE_SWITCH_ROLES.map((rId) => (
                  <option key={rId} value={rId}>
                    {ROLE_DEFINITIONS[rId].shortLabel}
                  </option>
                ))}
              </select>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                aria-expanded={notifOpen}
                className="relative rounded-lg border border-slate-200 p-1.5 text-pine hover:bg-ivory"
                aria-label="Notification centre"
              >
                <Bell className="h-4 w-4" />
                {leakageAlerts.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                    {leakageAlerts.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-10 z-40 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-semibold text-pine">Workspace Activity &amp; Alerts</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-slate-muted hover:text-pine"
                    >
                      Close
                    </button>
                  </div>
                  <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                    {orgActivities.slice(0, 5).map((ev) => (
                      <div key={ev.id} className="rounded-lg bg-ivory/60 p-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-pine">{ev.stageTag}</span>
                          <span className="text-[10px] text-slate-muted">
                            {formatDateTimeShort(ev.timestamp)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-600">{ev.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User badge */}
            <Link
              to="/app/settings"
              className="hidden items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1 text-xs hover:bg-ivory sm:flex"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-pine text-[10px] font-semibold text-lime-brand">
                <Activity className="h-3 w-3" />
              </span>
              <span className="font-medium text-pine">{roleDef.shortLabel}</span>
            </Link>
          </div>
        </header>

        {/* Page body */}
        <main id="main-content" className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7">{children}</main>
      </div>

      <ModalDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset Demo Workspace?"
        subtitle="Restores Nexora Digital and Kinetix Advisory to their clean starting states."
      >
        <div className="space-y-4 text-xs text-slate-600">
          <p>
            This clears all LocalStorage edits and returns Nexora Digital to Step 1 (incoming
            ₹1,20,000 Crestline Interiors enquiry).
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setResetConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                resetDemoWorkspace();
                setResetConfirmOpen(false);
              }}
            >
              Confirm Demo Reset
            </Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
};
