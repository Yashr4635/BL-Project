import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FolderKanban,
  Lock,
  ReceiptIndianRupee,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../../components/layout/AppShell';
import { Button, Card, StatCard, StatusBadge } from '../../components/ui/Primitives';
import { LeakageRadarPanel } from '../../components/domain/LeakageRadarPanel';
import { AiActionQueue } from '../../components/domain/AiActionQueue';
import { ActivityTimeline } from '../../components/domain/ActivityTimeline';
import { useAppStore } from '../../store/AppStoreContext';
import { computeOrgMetrics } from '../../lib/calculations';
import { deriveRevenueLeakageAlerts } from '../../lib/aiEngine';
import { formatINR, formatPct } from '../../lib/formatters';
import { getRoleDefinition } from '../../lib/permissions';

const GUIDE_STORAGE_KEY = 'flowpilot_guide_dismissed_v1';

export const DashboardPage: React.FC = () => {
  const {
    db,
    activeOrg,
    orgEmployees,
    orgLeads,
    orgClients,
    orgOnboardingTasks,
    orgInvoices,
    orgPayments,
    orgExpenses,
    orgProjects,
    orgTickets,
    orgFeedbacks,
    orgFollowUps,
    orgRecommendations,
    orgActivities,
    orgConversations,
    toggleFollowUp,
  } = useAppStore();

  const navigate = useNavigate();
  const roleDef = getRoleDefinition(db.activeRole);
  const [bottomTab, setBottomTab] = useState<'activity' | 'followups'>('activity');
  const [guideDismissed, setGuideDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(GUIDE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleGuide = (dismiss: boolean) => {
    setGuideDismissed(dismiss);
    try {
      localStorage.setItem(GUIDE_STORAGE_KEY, String(dismiss));
    } catch {
      // Ignore storage errors
    }
  };

  const metrics = useMemo(
    () =>
      computeOrgMetrics({
        planId: activeOrg.planId,
        leads: orgLeads,
        invoices: orgInvoices,
        payments: orgPayments,
        expenses: orgExpenses,
        employees: orgEmployees,
        feedbacks: orgFeedbacks,
      }),
    [activeOrg.planId, orgLeads, orgInvoices, orgPayments, orgExpenses, orgEmployees, orgFeedbacks]
  );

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

  const pipelineChartData = useMemo(() => {
    return activeOrg.pipelineStages
      .filter((s) => s !== 'Lost')
      .map((stage) => {
        const stageLeads = orgLeads.filter((l) => l.stage === stage);
        return {
          stage,
          value: stageLeads.reduce((sum, l) => sum + l.estimatedValue, 0),
          count: stageLeads.length,
        };
      });
  }, [activeOrg.pipelineStages, orgLeads]);

  const flagshipLead = orgLeads.find((l) => l.isFlagshipDemo);
  const flagshipConv = orgConversations.find((c) => c.leadId === flagshipLead?.id);
  const flagshipClient = flagshipLead?.convertedClientId
    ? orgClients.find((c) => c.id === flagshipLead.convertedClientId)
    : undefined;
  const flagshipTasks = flagshipClient
    ? orgOnboardingTasks.filter((t) => t.clientId === flagshipClient.id)
    : [];
  const flagshipOnboarded =
    flagshipTasks.length > 0 && flagshipTasks.every((t) => t.completed);
  const flagshipProject = flagshipClient
    ? orgProjects.find((p) => p.clientId === flagshipClient.id)
    : undefined;
  const flagshipInvoices = flagshipClient
    ? orgInvoices.filter((i) => i.clientId === flagshipClient.id)
    : [];

  const demoSteps = flagshipLead
    ? [
        {
          label: '1. Review AI Reply',
          done: flagshipConv?.status === 'Replied' || Boolean(flagshipClient),
          route: '/app/inbox',
        },
        {
          label: '2. Convert to Client',
          done: Boolean(flagshipClient),
          route: '/app/leads',
        },
        {
          label: '3. Complete Onboarding',
          done: flagshipOnboarded,
          route: '/app/clients',
        },
        {
          label: '4. Create Advance Invoice',
          done: flagshipInvoices.some((i) => i.type === 'advance'),
          route: '/app/clients',
        },
        {
          label: '5. Assign Project',
          done: Boolean(flagshipProject && flagshipProject.status !== 'Planning'),
          route: '/app/projects',
        },
        {
          label: '6. Deliver & Final Invoice',
          done: Boolean(
            flagshipProject?.status === 'Delivered' && flagshipProject?.finalInvoiceGenerated
          ),
          route: '/app/projects',
        },
      ]
    : [];

  const nextDemoStep = demoSteps.find((c) => !c.done);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header + Prominent Recommended Next Action */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-pine">
                {activeOrg.name} — Business Autopilot
              </h1>
              <StatusBadge tone="lime">{activeOrg.industry}</StatusBadge>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              See how your business is doing, what needs attention, and what to do next.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {guideDismissed && (
              <Button variant="outline" size="sm" onClick={() => toggleGuide(false)}>
                Show Walkthrough Guide
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(nextDemoStep?.route ?? '/app/inbox')}
            >
              {nextDemoStep ? `Next: ${nextDemoStep.label}` : 'Open AI Inbox'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Unified Optional Guided Experience (calm, light & scannable) */}
        {!guideDismissed && (
          <Card className="border-slate-200 border-l-4 border-l-pine bg-white p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-pine">
                    Guided Walkthrough
                  </span>
                  {flagshipLead && (
                    <StatusBadge tone="lime">
                      Example: Crestline Interiors (₹1,20,000 Website)
                    </StatusBadge>
                  )}
                </div>
                <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
                  Follow one customer from first enquiry to payment, delivery, and support—no
                  duplicate data entry. Click any step to jump straight there.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="shrink-0"
                onClick={() => toggleGuide(true)}
              >
                Hide Guide
              </Button>
            </div>

            {demoSteps.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {demoSteps.map((cp) => (
                  <button
                    key={cp.label}
                    type="button"
                    onClick={() => navigate(cp.route)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      cp.done
                        ? 'border-teal-brand/40 bg-teal-soft/60 text-pine'
                        : cp === nextDemoStep
                        ? 'border-pine bg-pine text-white font-semibold'
                        : 'border-slate-200 bg-ivory/60 text-slate-700 hover:border-pine/40'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${
                        cp.done
                          ? 'text-teal-700'
                          : cp === nextDemoStep
                          ? 'text-lime-brand'
                          : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    {cp.label}
                  </button>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* 4 Meaningful Business KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Leads & Conversion"
            value={`${metrics.totalLeads} (${formatPct(metrics.leadConversionRate)})`}
            sublabel={`${metrics.qualifiedLeads} qualified · ${metrics.wonLeads} won`}
            icon={<Briefcase className="h-4 w-4" />}
          />
          <StatCard
            label="Open Sales Pipeline"
            value={formatINR(metrics.openPipelineValue)}
            sublabel={`Expected forecast: ${formatINR(metrics.weightedForecast)}`}
            icon={<TrendingUp className="h-4 w-4" />}
          />
          {roleDef.canViewFinance ? (
            <StatCard
              label="Recognized Revenue"
              value={formatINR(metrics.recognizedRevenue)}
              sublabel={`Unpaid invoices: ${formatINR(metrics.outstandingBalance)} · Margin ${formatPct(metrics.profitMarginPct)}`}
              icon={<ReceiptIndianRupee className="h-4 w-4" />}
              highlight
            />
          ) : (
            <Card className="bg-ivory/70 p-4">
              <div className="flex items-start justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-600">
                  Financial Summary
                </span>
                <Lock className="h-4 w-4 text-amber-600" aria-hidden="true" />
              </div>
              <div className="mt-2 text-base font-semibold text-pine">
                Hidden for {roleDef.shortLabel}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                Switch role to Company Admin or Finance to view revenue and invoices.
              </div>
            </Card>
          )}
          <StatCard
            label="Active Projects & Team Load"
            value={`${orgProjects.filter((p) => p.status !== 'Delivered').length} Active`}
            sublabel={`Team workload: ${formatPct(metrics.employeeUtilizationPct)} · ${orgClients.length} clients`}
            icon={<FolderKanban className="h-4 w-4" />}
          />
        </div>

        {/* Priority Action Zone: Leakage Radar + Pending AI Approvals */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <LeakageRadarPanel alerts={leakageAlerts} compact />
          </div>
          <div className="lg:col-span-5">
            <AiActionQueue recommendations={orgRecommendations} compact />
          </div>
        </div>

        {/* 2-Column Bottom Overview: Sales Chart + Activity/Follow-ups */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="p-5 lg:col-span-6">
            <h2 className="text-base font-semibold text-pine">Sales Value by Pipeline Stage</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Calculated from active {activeOrg.name} leads.
            </p>
            <div className="mt-4 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineChartData} margin={{ top: 8, right: 8, left: 4, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#334155' }} />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#334155' }}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(value: number) => [formatINR(value), 'Lead Value']}
                    contentStyle={{
                      fontSize: '12px',
                      borderRadius: '8px',
                      borderColor: '#E2E8F0',
                    }}
                  />
                  <Bar dataKey="value" fill="#142C29" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-pine">
                  {bottomTab === 'activity' ? 'Recent Activity' : 'Follow-up Tasks'}
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  {bottomTab === 'activity'
                    ? 'Latest updates shared across sales, finance, and delivery.'
                    : 'Scheduled calls and reminders.'}
                </p>
              </div>
              <div className="flex rounded-lg border border-slate-200 bg-ivory p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setBottomTab('activity')}
                  className={`rounded-md px-3 py-1 font-medium ${
                    bottomTab === 'activity' ? 'bg-pine text-white' : 'text-slate-600 hover:text-pine'
                  }`}
                >
                  Recent Activity
                </button>
                <button
                  type="button"
                  onClick={() => setBottomTab('followups')}
                  className={`rounded-md px-3 py-1 font-medium ${
                    bottomTab === 'followups' ? 'bg-pine text-white' : 'text-slate-600 hover:text-pine'
                  }`}
                >
                  Follow-ups ({orgFollowUps.filter((f) => !f.completed).length})
                </button>
              </div>
            </div>

            {bottomTab === 'activity' ? (
              <div className="mt-4 max-h-60 overflow-y-auto pr-1">
                <ActivityTimeline events={orgActivities} maxItems={5} />
              </div>
            ) : (
              <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto pr-1">
                {orgFollowUps.length === 0 ? (
                  <p className="text-sm text-slate-600">No follow-ups scheduled.</p>
                ) : (
                  orgFollowUps.map((fu) => (
                    <label
                      key={fu.id}
                      className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 p-3 text-sm hover:bg-ivory/50"
                    >
                      <input
                        type="checkbox"
                        checked={fu.completed}
                        onChange={() => toggleFollowUp(fu.id)}
                        className="mt-1 accent-pine"
                      />
                      <div className="flex-1">
                        <div
                          className={
                            fu.completed ? 'line-through text-slate-400' : 'font-medium text-pine'
                          }
                        >
                          {fu.title}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-600">Due {fu.dueDate}</div>
                      </div>
                    </label>
                  ))
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
};
