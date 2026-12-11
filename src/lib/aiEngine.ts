import {
  Client,
  Employee,
  Invoice,
  Lead,
  LeakageAlert,
  OnboardingTask,
  Payment,
  Project,
  SupportTicket,
} from '../types/domain';
import { getInvoiceOutstanding } from './calculations';
import { formatINR } from './formatters';

export interface AllocationRecommendation {
  employee: Employee;
  fitScore: number;
  availableHours: number;
  matchedSkills: string[];
  reason: string;
}

export function recommendEmployeesForProject(
  project: Project,
  employees: Employee[]
): AllocationRecommendation[] {
  const required = project.requiredSkills.map((s) => s.toLowerCase());

  const candidates = employees
    .filter((e) => e.department === 'Delivery' || e.skills.some((s) => required.includes(s.toLowerCase())))
    .map((emp) => {
      const empSkillsLower = emp.skills.map((s) => s.toLowerCase());
      const matchedSkills = emp.skills.filter((s) => required.includes(s.toLowerCase()));
      const skillRatio = required.length > 0 ? matchedSkills.length / required.length : 0.5;

      const availableHours = Math.max(0, emp.weeklyCapacityHours - emp.assignedHours);
      const utilization = emp.weeklyCapacityHours > 0 ? emp.assignedHours / emp.weeklyCapacityHours : 1;
      const availabilityScore = Math.max(0, 1 - utilization);
      const expScore = Math.min(1, emp.experienceYears / 7);

      const rawScore = skillRatio * 55 + availabilityScore * 30 + expScore * 15;
      const fitScore = Math.min(98, Math.max(25, Math.round(rawScore)));

      const reasonParts: string[] = [];
      if (matchedSkills.length > 0) {
        reasonParts.push(`Matches ${matchedSkills.join(', ')}`);
      } else {
        reasonParts.push(`Generalist (${empSkillsLower.slice(0, 2).join(', ')})`);
      }
      reasonParts.push(`${availableHours}h/wk open capacity`);
      reasonParts.push(`${emp.experienceYears} yrs exp`);

      return {
        employee: emp,
        fitScore,
        availableHours,
        matchedSkills,
        reason: reasonParts.join(' · '),
      };
    });

  return candidates.sort((a, b) => b.fitScore - a.fitScore);
}

export function deriveRevenueLeakageAlerts(params: {
  orgId: string;
  leads: Lead[];
  invoices: Invoice[];
  payments: Payment[];
  clients: Client[];
  onboardingTasks: OnboardingTask[];
  projects: Project[];
  tickets: SupportTicket[];
}): LeakageAlert[] {
  const { orgId, leads, invoices, payments, clients, onboardingTasks, projects, tickets } = params;
  const alerts: LeakageAlert[] = [];

  // 1. Overdue invoices
  for (const inv of invoices) {
    if (inv.status === 'Overdue') {
      const outstanding = getInvoiceOutstanding(inv, payments);
      if (outstanding > 0) {
        const client = clients.find((c) => c.id === inv.clientId);
        alerts.push({
          id: `leak-inv-${inv.id}`,
          orgId,
          severity: 'High',
          category: 'Overdue Invoice',
          title: `${inv.invoiceNumber} overdue by ${inv.daysOverdue} days (${client?.companyName ?? 'Client'})`,
          whyItMatters: `${formatINR(outstanding)} remains uncollected past the due date, reducing cash liquidity.`,
          recommendedAction: 'Send payment reminder & review in Finance',
          financialImpactInr: outstanding,
          targetRoute: '/app/finance',
          entityId: inv.id,
        });
      }
    }
  }

  // 2. Leads awaiting follow-up or stalled deals
  for (const lead of leads) {
    if (lead.convertedClientId || lead.stage === 'Won' || lead.stage === 'Lost') continue;
    if (lead.hoursSinceLastTouch >= 48) {
      alerts.push({
        id: `leak-lead-${lead.id}`,
        orgId,
        severity: lead.estimatedValue >= 100000 ? 'High' : 'Medium',
        category: lead.stage === 'Proposal Sent' ? 'Stalled Deal' : 'Lead Follow-up',
        title: `${lead.companyName} awaiting reply (${lead.hoursSinceLastTouch}h idle)`,
        whyItMatters: `High-intent ${lead.source} enquiry worth ${formatINR(lead.estimatedValue)} risks dropping off without timely follow-up.`,
        recommendedAction: 'Review & approve AI response in Inbox',
        financialImpactInr: lead.estimatedValue,
        targetRoute: '/app/inbox',
        entityId: lead.id,
      });
    }
  }

  // 3. Delayed onboarding
  for (const client of clients) {
    const tasks = onboardingTasks.filter((t) => t.clientId === client.id);
    const incomplete = tasks.filter((t) => !t.completed);
    if (incomplete.length > 0 && client.daysInOnboarding >= 5) {
      alerts.push({
        id: `leak-onb-${client.id}`,
        orgId,
        severity: 'Medium',
        category: 'Onboarding',
        title: `${client.companyName} onboarding stalled (${incomplete.length} items pending)`,
        whyItMatters: `Project kickoff is delayed after ${client.daysInOnboarding} days in onboarding without completed requirements/agreement.`,
        recommendedAction: 'Complete onboarding checklist',
        targetRoute: '/app/clients',
        entityId: client.id,
      });
    }
  }

  // 4. Projects at risk
  for (const project of projects) {
    if (project.status === 'At Risk') {
      alerts.push({
        id: `leak-proj-${project.id}`,
        orgId,
        severity: 'High',
        category: 'Project Risk',
        title: `${project.name} flagged At Risk (${project.progressPct}% complete)`,
        whyItMatters: `Delivery deadline (${project.deadline}) is approaching with milestone slippage on a ${formatINR(project.budgetInr)} engagement.`,
        recommendedAction: 'Rebalance team workload in Projects',
        financialImpactInr: project.budgetInr,
        targetRoute: '/app/projects',
        entityId: project.id,
      });
    }
  }

  // 5. Unresolved urgent/high support tickets
  for (const ticket of tickets) {
    if (ticket.status !== 'Resolved' && (ticket.priority === 'Urgent' || ticket.priority === 'High')) {
      alerts.push({
        id: `leak-tkt-${ticket.id}`,
        orgId,
        severity: ticket.priority === 'Urgent' ? 'High' : 'Medium',
        category: 'Support SLA',
        title: `${ticket.priority} ${ticket.type.toLowerCase()} open: ${ticket.subject}`,
        whyItMatters: 'Unresolved post-delivery issues erode client satisfaction and future retainer renewals.',
        recommendedAction: 'Respond and resolve ticket',
        targetRoute: '/app/support',
        entityId: ticket.id,
      });
    }
  }

  const severityOrder = { High: 0, Medium: 1, Low: 2 };
  return alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
}

export function generateSimulatedLeadReply(lead: Lead, orgName: string): string {
  return `Hi ${lead.contactName},

Thank you for reaching out to ${orgName} regarding ${lead.companyName}'s requirements (${lead.requirements}).

Based on your scope and target budget of ${formatINR(lead.estimatedValue)}, our team can deliver a structured implementation covering discovery, design, build, QA, and post-launch maintenance.

To keep momentum moving, could we schedule a 25-minute scoping call tomorrow at 11:30 AM IST? Once confirmed, we will share our milestone plan and 50% advance kickoff schedule.

Best regards,
${orgName} Solutions Team`;
}
