import React, { useMemo } from 'react';
import { Lock } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '../../components/layout/AppShell';
import { Button, Card, StatCard, StatusBadge } from '../../components/ui/Primitives';
import { LeakageRadarPanel } from '../../components/domain/LeakageRadarPanel';
import { useAppStore } from '../../store/AppStoreContext';
import { computeOrgMetrics } from '../../lib/calculations';
import { deriveRevenueLeakageAlerts } from '../../lib/aiEngine';
import { formatINR, formatPct } from '../../lib/formatters';
import { getRoleDefinition } from '../../lib/permissions';

export const AnalyticsPage: React.FC = () => {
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
    switchRole,
  } = useAppStore();

  const roleDef = getRoleDefinition(db.activeRole);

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

  const sourceData = useMemo(() => {
    const map = new Map<string, number>();
    orgLeads.forEach((l) => {
      map.set(l.source, (map.get(l.source) ?? 0) + l.estimatedValue);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [orgLeads]);

  const utilizationData = useMemo(
    () =>
      orgEmployees.map((emp) => ({
        name: emp.name.split(' ')[0],
        utilization: Math.round((emp.assignedHours / emp.weeklyCapacityHours) * 100),
      })),
    [orgEmployees]
  );

  const financialMixData = [
    { name: 'Recognized Revenue', value: metrics.recognizedRevenue },
    { name: 'Total Expenses', value: metrics.totalExpenses },
    { name: 'Net Profit', value: Math.max(0, metrics.profit) },
    { name: 'Outstanding', value: metrics.outstandingBalance },
  ];

  const COLORS = ['#142C29', '#79BDA7', '#D4F5A5', '#64748B', '#0F766E'];

  const submittedFeedbackCount = orgFeedbacks.filter(
    (f) => f.status === 'Submitted' && f.rating > 0
  ).length;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-pine">
              Business Reports &amp; Analytics
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Live sales, team workload, satisfaction, and financial performance for {activeOrg.name}.
            </p>
          </div>
          <StatusBadge tone="teal">Calculated from Your Business Data</StatusBadge>
        </div>

        {/* Operational KPIs (visible to all authorized internal staff) */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Lead Conversion Rate"
            value={formatPct(metrics.leadConversionRate)}
            sublabel={`${metrics.wonLeads} won out of ${metrics.totalLeads} leads`}
          />
          <StatCard
            label="Expected Pipeline Forecast"
            value={formatINR(metrics.weightedForecast)}
            sublabel={`Total open deals: ${formatINR(metrics.openPipelineValue)}`}
          />
          <StatCard
            label="Team Workload"
            value={formatPct(metrics.employeeUtilizationPct)}
            sublabel={`Assigned vs. weekly hours across ${orgEmployees.length} staff`}
          />
          <StatCard
            label="Customer Satisfaction"
            value={metrics.avgRating > 0 ? `${metrics.avgRating.toFixed(1)} / 5` : '—'}
            sublabel={
              submittedFeedbackCount > 0
                ? `${formatPct(metrics.csatPct)} positive (${submittedFeedbackCount} ${
                    submittedFeedbackCount === 1 ? 'response' : 'responses'
                  })`
                : 'No feedback responses yet'
            }
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="text-base font-semibold text-pine">Team Workload by Employee (%)</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Assigned weekly hours compared to total weekly availability.
            </p>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={utilizationData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#334155' }} unit="%" />
                  <Tooltip formatter={(v: number) => [`${v}%`, 'Workload']} />
                  <Bar dataKey="utilization" fill="#79BDA7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-semibold text-pine">Lead Value by Source</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Total enquiry value across all captured lead sources (open, won, and lost).
            </p>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {sourceData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Role-Restricted Financial Intelligence */}
        {roleDef.canViewFullFinancialAnalytics ? (
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-pine">
                  Financial Performance &amp; Margin Breakdown
                </h2>
                <p className="mt-0.5 text-xs text-slate-muted">
                  Authorized financial view · Recognized Revenue {formatINR(metrics.recognizedRevenue)}{' '}
                  − Expenses {formatINR(metrics.totalExpenses)} = Net Profit{' '}
                  {formatINR(metrics.profit)} ({formatPct(metrics.profitMarginPct)} margin)
                </p>
              </div>
              <StatusBadge tone="lime">
                Tenant SaaS Plan: {formatINR(metrics.mrrInr)}/mo ({formatINR(metrics.arrInr)}/yr)
              </StatusBadge>
            </div>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financialMixData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#334155' }}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                  <Bar dataKey="value" fill="#142C29" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        ) : (
          <Card className="flex flex-col items-start justify-between gap-4 border-amber-200 bg-amber-50/50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-5 w-5 text-amber-700" />
              <div>
                <h2 className="text-sm font-semibold text-pine">
                  Restricted Financial Analytics ({roleDef.label})
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Profit margins, expense ledgers, and collected revenue charts are hidden for your
                  role. Switch to Organization Admin or Finance Manager to inspect.
                </p>
              </div>
            </div>
            <Button size="sm" variant="primary" onClick={() => switchRole('org_admin')}>
              Switch to Org Admin
            </Button>
          </Card>
        )}

        {/* Full Risk Insights */}
        <LeakageRadarPanel alerts={leakageAlerts} />
      </div>
    </AppShell>
  );
};
