import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Check, Clock, Compass } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext';
import { getRoleDefinition } from '../../lib/permissions';
import { formatINR } from '../../lib/formatters';
import { Button, StatusBadge } from '../ui/Primitives';

interface LifecycleStepperProps {
  leadId?: string;
  clientId?: string;
  compact?: boolean;
  mode?: 'compact' | 'passport';
}

const COMPACT_MILESTONES = [
  'Enquiry',
  'Sales & Reply',
  'Onboarding',
  'Invoices',
  'Project',
  'Delivery',
  'Feedback & Support',
] as const;

export const LifecycleStepper: React.FC<LifecycleStepperProps> = ({
  leadId,
  clientId,
  compact = false,
  mode = 'compact',
}) => {
  const {
    db,
    orgLeads,
    orgConversations,
    orgClients,
    orgOnboardingTasks,
    orgInvoices,
    orgPayments,
    orgProjects,
    orgAssignments,
    orgFeedbacks,
    orgTickets,
  } = useAppStore();
  const navigate = useNavigate();
  const roleDef = getRoleDefinition(db.activeRole);

  const client = clientId
    ? orgClients.find((c) => c.id === clientId)
    : orgClients.find((c) => c.sourceLeadId === leadId);

  const lead = leadId
    ? orgLeads.find((l) => l.id === leadId)
    : client?.sourceLeadId
    ? orgLeads.find((l) => l.id === client.sourceLeadId)
    : undefined;

  if (!lead && !client) return null;

  const conv = lead ? orgConversations.find((c) => c.leadId === lead.id) : undefined;
  const tasks = client ? orgOnboardingTasks.filter((t) => t.clientId === client.id) : [];
  const pendingTasksCount = tasks.filter((t) => !t.completed).length;
  const onboardingDone = tasks.length > 0 && pendingTasksCount === 0;
  const invoices = client ? orgInvoices.filter((i) => i.clientId === client.id) : [];
  const invoiceIds = new Set(invoices.map((i) => i.id));
  const payments = orgPayments.filter((p) => invoiceIds.has(p.invoiceId));
  const project = client ? orgProjects.find((p) => p.clientId === client.id) : undefined;
  const assignments = project
    ? orgAssignments.filter((a) => a.projectId === project.id)
    : [];
  const feedback = client ? orgFeedbacks.find((f) => f.clientId === client.id) : undefined;
  const clientTickets = client ? orgTickets.filter((t) => t.clientId === client.id) : [];
  const openTickets = clientTickets.filter((t) => t.status !== 'Resolved');

  const totalPaid = payments.reduce((s, p) => s + p.amount, 0);

  // Determine next recommended action from live connected data
  let nextAction: { label: string; route: string } = {
    label: 'Review Suggested Reply',
    route: '/app/inbox',
  };

  if (!client) {
    nextAction =
      conv?.status === 'Replied' || lead?.stage === 'Contacted'
        ? { label: 'Convert to Client', route: '/app/leads' }
        : { label: 'Review AI Reply', route: '/app/inbox' };
  } else if (!onboardingDone) {
    nextAction = { label: `Complete Onboarding (${pendingTasksCount} left)`, route: '/app/clients' };
  } else if (invoices.length === 0) {
    nextAction = roleDef.canManageInvoices
      ? { label: 'Create Advance Invoice', route: '/app/clients' }
      : { label: 'Assign Project', route: '/app/clients' };
  } else if (!project) {
    nextAction = { label: 'Assign Project', route: '/app/clients' };
  } else if (assignments.length === 0) {
    nextAction = { label: 'Assign Team Members', route: '/app/projects' };
  } else if (project.status !== 'Delivered') {
    nextAction = { label: 'Track & Complete Delivery', route: '/app/projects' };
  } else if (!project.finalInvoiceGenerated && !invoices.some((i) => i.type === 'standard' && i.status === 'Paid')) {
    nextAction = roleDef.canManageInvoices
      ? { label: 'Create Final Invoice', route: '/app/projects' }
      : { label: 'View Support & Feedback', route: '/app/support' };
  } else if (feedback?.status !== 'Submitted') {
    nextAction = { label: 'Collect Client Feedback', route: '/app/support' };
  } else if (openTickets.length > 0) {
    nextAction = {
      label: `Resolve Open Ticket (${openTickets.length})`,
      route: '/app/support',
    };
  } else {
    nextAction = { label: 'View Business Analytics', route: '/app/analytics' };
  }

  // Compute statuses for the 7 visual milestones (covering all 13 underlying lifecycle stages)
  const enquiryDone = Boolean(lead || client) && Boolean((lead && lead.aiScore >= 70) || client);
  const salesDone = Boolean(client);
  const salesActive = Boolean(conv?.status === 'Replied') && !client;
  const onboardingActive = Boolean(client) && !onboardingDone;
  const invoicesDone = invoices.length > 0 && payments.length > 0;
  const invoicesActive = invoices.length > 0 && payments.length === 0;
  const projectDelivered = Boolean(project?.status === 'Delivered');
  const projectActive = Boolean(project) && !projectDelivered;
  const finalDeliveryDone =
    projectDelivered &&
    (Boolean(project?.finalInvoiceGenerated) ||
      invoices.some((i) => i.type === 'standard' && i.status === 'Paid'));
  const finalDeliveryActive = projectDelivered && !finalDeliveryDone;
  const feedbackSubmitted = feedback?.status === 'Submitted';
  const supportHasOpen = openTickets.length > 0;
  const feedbackAndSupportDone =
    feedbackSubmitted && !supportHasOpen;
  const feedbackAndSupportActive =
    projectDelivered && (!feedbackSubmitted || supportHasOpen);

  type MilestoneState = 'completed' | 'in_progress' | 'attention' | 'pending';

  const milestones: {
    title: string;
    detail: string;
    state: MilestoneState;
    stateLabel: string;
  }[] = [
    {
      title: '1. Customer enquiry',
      detail: lead
        ? `Enquiry received · AI score ${lead.aiScore}/100`
        : 'Enquiry received & qualified',
      state: enquiryDone ? 'completed' : 'in_progress',
      stateLabel: enquiryDone ? 'Completed' : 'In Progress',
    },
    {
      title: '2. Sales & communication',
      detail: salesDone
        ? 'Reply sent · Deal confirmed'
        : salesActive
        ? 'Reply sent · Ready to convert'
        : 'Awaiting email review',
      state: salesDone ? 'completed' : salesActive ? 'in_progress' : 'pending',
      stateLabel: salesDone ? 'Completed' : salesActive ? 'Ready' : 'Pending',
    },
    {
      title: '3. Client onboarding',
      detail: !client
        ? 'Starts after deal conversion'
        : onboardingDone
        ? 'All onboarding steps completed'
        : `${pendingTasksCount} onboarding ${pendingTasksCount === 1 ? 'task' : 'tasks'} left`,
      state: onboardingDone ? 'completed' : onboardingActive ? 'in_progress' : 'pending',
      stateLabel: onboardingDone ? 'Completed' : onboardingActive ? 'In Progress' : 'Pending',
    },
    {
      title: '4. Invoices & payments',
      detail: !roleDef.canViewFinance
        ? invoices.length > 0
          ? 'Invoice status active (amounts restricted)'
          : 'No invoices created yet'
        : invoicesDone
        ? `${invoices.length} invoice(s) · ${formatINR(totalPaid)} recorded`
        : invoicesActive
        ? `${invoices.length} invoice issued · Payment pending`
        : 'No invoices created yet',
      state: invoicesDone ? 'completed' : invoicesActive ? 'in_progress' : 'pending',
      stateLabel: invoicesDone ? 'Completed' : invoicesActive ? 'Awaiting Pay' : 'Pending',
    },
    {
      title: '5. Project execution',
      detail: !project
        ? 'Awaiting project handoff'
        : projectDelivered
        ? `Team assigned (${assignments.length}) · 100% built`
        : assignments.length > 0
        ? `${assignments.length} assigned · ${project.progressPct}% progress`
        : 'Created · Needs team assignment',
      state: projectDelivered ? 'completed' : projectActive ? 'in_progress' : 'pending',
      stateLabel: projectDelivered ? 'Completed' : projectActive ? 'In Progress' : 'Pending',
    },
    {
      title: '6. Final delivery',
      detail: finalDeliveryDone
        ? 'Delivered & final billing issued'
        : finalDeliveryActive
        ? 'Delivered · Final invoice pending'
        : 'Awaiting project delivery',
      state: finalDeliveryDone ? 'completed' : finalDeliveryActive ? 'in_progress' : 'pending',
      stateLabel: finalDeliveryDone ? 'Completed' : finalDeliveryActive ? 'Next Step' : 'Pending',
    },
    {
      title: '7. Feedback & support',
      detail: supportHasOpen
        ? `${feedbackSubmitted ? 'Feedback received · ' : ''}${openTickets.length} open support/maintenance ticket`
        : feedbackSubmitted
        ? `Rated ${feedback?.rating}/5 · No open support issues`
        : projectDelivered
        ? 'Feedback survey requested'
        : 'Starts after final delivery',
      state: supportHasOpen
        ? 'attention'
        : feedbackAndSupportDone
        ? 'completed'
        : feedbackAndSupportActive
        ? 'in_progress'
        : 'pending',
      stateLabel: supportHasOpen
        ? 'Open Ticket'
        : feedbackAndSupportDone
        ? 'Completed'
        : feedbackAndSupportActive
        ? 'Active'
        : 'Pending',
    },
  ];

  if (mode === 'passport') {
    const completedCount = milestones.filter((m) => m.state === 'completed').length;
    const currentMilestone =
      milestones.find((m) => m.state === 'attention' || m.state === 'in_progress') ??
      milestones.find((m) => m.state === 'pending');

    return (
      <div className="rounded-xl border border-pine/20 bg-ivory/80 p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Compass className="h-4 w-4 text-pine" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wide text-pine">
                Customer Passport
              </span>
              <StatusBadge tone="lime">
                {completedCount} of 7 milestones complete
              </StatusBadge>
              {supportHasOpen && (
                <StatusBadge tone="amber">Ongoing Support Active</StatusBadge>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-700">
              {currentMilestone
                ? `Current focus: ${currentMilestone.title.replace(/^\d+\.\s*/, '')} — ${currentMilestone.detail}`
                : 'All delivery and post-delivery milestones completed with zero open support tickets.'}
            </p>
          </div>
          <Button size="sm" variant="primary" className="shrink-0" onClick={() => navigate(nextAction.route)}>
            Next: {nextAction.label}
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {milestones.map((m) => {
            const rowStyle =
              m.state === 'attention'
                ? 'bg-amber-50/50'
                : m.state === 'in_progress'
                ? 'bg-ivory/50'
                : 'bg-white';

            const icon =
              m.state === 'completed' ? (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-soft text-pine">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
              ) : m.state === 'attention' ? (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                  <AlertCircle className="h-3 w-3" aria-hidden="true" />
                </span>
              ) : (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                </span>
              );

            return (
              <div
                key={m.title}
                className={`flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center ${rowStyle}`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{icon}</div>
                  <div>
                    <div className="text-xs font-semibold text-pine">{m.title}</div>
                    <p className="text-xs text-slate-600">{m.detail}</p>
                  </div>
                </div>
                <span
                  className={`inline-block w-fit shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                    m.state === 'completed'
                      ? 'bg-teal-soft text-pine'
                      : m.state === 'attention'
                      ? 'bg-amber-100 text-amber-900'
                      : m.state === 'in_progress'
                      ? 'bg-pine text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {m.stateLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-ivory/70 p-3.5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Customer Journey Progress
        </span>
        {!compact && (
          <Button size="sm" variant="outline" onClick={() => navigate(nextAction.route)}>
            Next: {nextAction.label}
            <ArrowRight className="h-3 w-3" />
          </Button>
        )}
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
        {COMPACT_MILESTONES.map((label, idx) => {
          const m = milestones[idx];
          return (
            <React.Fragment key={label}>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                  m.state === 'completed'
                    ? 'border-pine/20 bg-pine text-lime-brand'
                    : m.state === 'attention'
                    ? 'border-amber-300 bg-amber-50 text-amber-900 font-semibold'
                    : m.state === 'in_progress'
                    ? 'border-pine bg-white text-pine font-semibold'
                    : 'border-slate-200 bg-white/70 text-slate-500'
                }`}
              >
                {m.state === 'completed' && <Check className="h-3 w-3" aria-hidden="true" />}
                {m.state === 'attention' && <AlertCircle className="h-3 w-3" aria-hidden="true" />}
                {label}
              </span>
              {idx < COMPACT_MILESTONES.length - 1 && (
                <span className="text-xs text-slate-300" aria-hidden="true">
                  →
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
