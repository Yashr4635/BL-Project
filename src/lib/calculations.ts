import {
  ClientFeedback,
  Employee,
  Expense,
  Invoice,
  Lead,
  Payment,
  PlanId,
  SubscriptionPlan,
} from '../types/domain';

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    priceMonthlyInr: 999,
    maxEmployees: 3,
    tagline: 'Essential lead capture and follow-up discipline for small teams.',
    automationLevel: 'Limited rule-based reminders',
    features: [
      'Up to 3 employees',
      'Centralized lead management',
      'Basic client directory',
      'Basic sales reporting',
      'Follow-up reminders',
      'Limited workflow automation',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    priceMonthlyInr: 2999,
    maxEmployees: 10,
    tagline: 'Complete lead-to-delivery automation for growing service companies.',
    automationLevel: 'AI communication, handoffs & smart allocation',
    highlighted: true,
    features: [
      'Up to 10 employees',
      'AI communication assistant',
      'Advanced lead qualification & scoring',
      'Client onboarding checklists',
      'Invoicing, payments & accounting',
      'Project delivery & smart allocation',
      'Customer support & feedback loops',
      'Advanced operational analytics',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    priceMonthlyInr: 9999,
    maxEmployees: 50,
    tagline: 'Multi-department governance, custom templates & forecasting at scale.',
    automationLevel: 'Custom templates, multi-step rules & BI',
    features: [
      'Up to 50 employees',
      'Advanced workflow automation',
      'Custom industry workflow templates',
      'Granular team roles & permissions',
      'Weighted revenue forecasting',
      'Consolidated business intelligence',
      'Extended AI action queues',
      'Priority support',
    ],
  },
];

export function safeDiv(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    return 0;
  }
  return numerator / denominator;
}

export function getInvoicePaidAmount(invoiceId: string, payments: Payment[]): number {
  return payments
    .filter((p) => p.invoiceId === invoiceId)
    .reduce((sum, p) => sum + p.amount, 0);
}

export function getInvoiceOutstanding(invoice: Invoice, payments: Payment[]): number {
  const paid = getInvoicePaidAmount(invoice.id, payments);
  return Math.max(0, invoice.totalAmount - paid);
}

export interface OrgMetricsSummary {
  totalLeads: number;
  qualifiedLeads: number;
  wonLeads: number;
  leadConversionRate: number;
  openPipelineValue: number;
  weightedForecast: number;
  totalInvoiced: number;
  paymentsCollected: number;
  outstandingBalance: number;
  overdueAmount: number;
  recognizedRevenue: number;
  totalExpenses: number;
  profit: number;
  profitMarginPct: number;
  employeeUtilizationPct: number;
  csatPct: number;
  avgRating: number;
  mrrInr: number;
  arrInr: number;
}

export function computeOrgMetrics(params: {
  planId: PlanId;
  leads: Lead[];
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
  employees: Employee[];
  feedbacks: ClientFeedback[];
}): OrgMetricsSummary {
  const { planId, leads, invoices, payments, expenses, employees, feedbacks } = params;

  const totalLeads = leads.length;
  const eligibleLeads = leads.filter((l) => l.stage !== 'Disqualified').length;
  const wonLeads = leads.filter((l) => l.stage === 'Won' || Boolean(l.convertedClientId)).length;
  const qualifiedLeads = leads.filter(
    (l) => l.aiScore >= 70 && l.stage !== 'Disqualified'
  ).length;

  const leadConversionRate = safeDiv(wonLeads, eligibleLeads) * 100;

  const openLeads = leads.filter(
    (l) => l.stage !== 'Won' && l.stage !== 'Lost' && l.stage !== 'Disqualified' && !l.convertedClientId
  );
  const openPipelineValue = openLeads.reduce((s, l) => s + l.estimatedValue, 0);
  const weightedForecast = openLeads.reduce(
    (s, l) => s + l.estimatedValue * (l.probability / 100),
    0
  );

  const totalInvoiced = invoices.reduce((s, inv) => s + inv.totalAmount, 0);
  const invoiceIds = new Set(invoices.map((i) => i.id));
  const paymentsCollected = payments
    .filter((p) => invoiceIds.has(p.invoiceId))
    .reduce((s, p) => s + p.amount, 0);

  const outstandingBalance = Math.max(0, totalInvoiced - paymentsCollected);
  const overdueAmount = invoices
    .filter((inv) => inv.status === 'Overdue')
    .reduce((s, inv) => s + getInvoiceOutstanding(inv, payments), 0);

  // Recognized revenue reflects earned/recognized invoices (distinct from uncollected or draft amounts)
  const recognizedRevenue = invoices
    .filter((inv) => inv.recognized)
    .reduce((s, inv) => s + inv.totalAmount, 0);

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const profit = recognizedRevenue - totalExpenses;
  const profitMarginPct = safeDiv(profit, recognizedRevenue) * 100;

  const totalAssigned = employees.reduce((s, e) => s + e.assignedHours, 0);
  const totalCapacity = employees.reduce((s, e) => s + e.weeklyCapacityHours, 0);
  const employeeUtilizationPct = safeDiv(totalAssigned, totalCapacity) * 100;

  const submittedFeedbacks = feedbacks.filter((f) => f.status === 'Submitted' && f.rating > 0);
  const satisfiedCount = submittedFeedbacks.filter((f) => f.rating >= 4).length;
  const csatPct = safeDiv(satisfiedCount, submittedFeedbacks.length) * 100;
  const avgRating = safeDiv(
    submittedFeedbacks.reduce((s, f) => s + f.rating, 0),
    submittedFeedbacks.length
  );

  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId) ?? SUBSCRIPTION_PLANS[1];
  const mrrInr = plan.priceMonthlyInr;
  const arrInr = mrrInr * 12;

  return {
    totalLeads,
    qualifiedLeads,
    wonLeads,
    leadConversionRate,
    openPipelineValue,
    weightedForecast,
    totalInvoiced,
    paymentsCollected,
    outstandingBalance,
    overdueAmount,
    recognizedRevenue,
    totalExpenses,
    profit,
    profitMarginPct,
    employeeUtilizationPct,
    csatPct,
    avgRating,
    mrrInr,
    arrInr,
  };
}

export interface RoiInput {
  employees: number;
  hoursSavedPerDay: number;
  workingDaysPerMonth: number;
  hourlyCostInr: number;
  monthlySubscriptionInr: number;
}

export interface RoiResult {
  monthlyHoursSaved: number;
  monthlyProductivityValueInr: number;
  netMonthlyBenefitInr: number;
  annualBenefitInr: number;
  roiMultiple: number;
}

export function computeRoiProjection(input: RoiInput): RoiResult {
  const employees = Math.max(1, Number.isFinite(input.employees) ? input.employees : 0);
  const hours = Math.max(0, Number.isFinite(input.hoursSavedPerDay) ? input.hoursSavedPerDay : 0);
  const days = Math.max(1, Number.isFinite(input.workingDaysPerMonth) ? input.workingDaysPerMonth : 0);
  const cost = Math.max(0, Number.isFinite(input.hourlyCostInr) ? input.hourlyCostInr : 0);
  const sub = Math.max(0, Number.isFinite(input.monthlySubscriptionInr) ? input.monthlySubscriptionInr : 0);

  const monthlyHoursSaved = employees * hours * days;
  const monthlyProductivityValueInr = monthlyHoursSaved * cost;
  const netMonthlyBenefitInr = monthlyProductivityValueInr - sub;
  const annualBenefitInr = netMonthlyBenefitInr * 12;
  const roiMultiple = safeDiv(monthlyProductivityValueInr, sub);

  return {
    monthlyHoursSaved,
    monthlyProductivityValueInr,
    netMonthlyBenefitInr,
    annualBenefitInr,
    roiMultiple,
  };
}
