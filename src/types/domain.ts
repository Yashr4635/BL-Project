export type PlanId = 'starter' | 'professional' | 'enterprise';

export type RoleId =
  | 'org_admin'
  | 'sales_manager'
  | 'sales_employee'
  | 'finance_manager'
  | 'project_manager'
  | 'team_member'
  | 'support_employee'
  | 'platform_super_admin';

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  priceMonthlyInr: number;
  maxEmployees: number;
  tagline: string;
  automationLevel: string;
  features: string[];
  highlighted?: boolean;
}

export interface Organization {
  id: string;
  name: string;
  industry: string;
  city: string;
  planId: PlanId;
  maxSeats: number;
  pipelineStages: string[];
  onboardingTemplate: { title: string; category: string }[];
  createdAt: string;
}

export interface Employee {
  id: string;
  orgId: string;
  name: string;
  email: string;
  roleTitle: string;
  department: 'Leadership' | 'Sales' | 'Finance' | 'Delivery' | 'Support';
  roleId: RoleId;
  skills: string[];
  hourlyCostInr: number;
  weeklyCapacityHours: number;
  assignedHours: number;
  experienceYears: number;
  avatarInitials: string;
}

export type LeadSource =
  | 'Website Form'
  | 'Inbound Email'
  | 'LinkedIn'
  | 'Referral'
  | 'Partner';

export interface Lead {
  id: string;
  orgId: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  source: LeadSource;
  estimatedValue: number;
  stage: string;
  probability: number;
  aiScore: number;
  aiQualificationSummary: string;
  requirements: string;
  ownerId: string;
  createdAt: string;
  lastActivityAt: string;
  hoursSinceLastTouch: number;
  convertedClientId?: string;
  isFlagshipDemo?: boolean;
}

export interface Conversation {
  id: string;
  orgId: string;
  leadId?: string;
  clientId?: string;
  contactName: string;
  companyName: string;
  subject: string;
  channel: 'Email';
  status: 'Needs Reply' | 'AI Draft Ready' | 'Replied' | 'Scheduled';
  unread: boolean;
  lastMessageAt: string;
}

export interface Message {
  id: string;
  orgId: string;
  conversationId: string;
  senderType: 'customer' | 'employee' | 'ai_draft';
  senderName: string;
  body: string;
  sentAt: string;
  approved?: boolean;
}

export interface FollowUp {
  id: string;
  orgId: string;
  leadId?: string;
  clientId?: string;
  title: string;
  dueDate: string;
  completed: boolean;
  ownerId: string;
}

export interface Client {
  id: string;
  orgId: string;
  sourceLeadId?: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  industry: string;
  requirements: string;
  relationshipManagerId: string;
  agreementSigned: boolean;
  createdAt: string;
  daysInOnboarding: number;
  onboardingCompletedAt?: string;
}

export interface OnboardingTask {
  id: string;
  orgId: string;
  clientId: string;
  title: string;
  category: string;
  completed: boolean;
  completedAt?: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Partially Paid' | 'Paid' | 'Overdue';

export interface Invoice {
  id: string;
  orgId: string;
  clientId: string;
  projectId?: string;
  invoiceNumber: string;
  title: string;
  type: 'advance' | 'final' | 'standard';
  items: InvoiceItem[];
  totalAmount: number;
  status: InvoiceStatus;
  issuedAt: string;
  dueDate: string;
  daysOverdue: number;
  recognized: boolean;
}

export interface Payment {
  id: string;
  orgId: string;
  invoiceId: string;
  amount: number;
  paidAt: string;
  method: 'Bank Transfer (NEFT/RTGS)' | 'UPI' | 'Corporate Card';
  reference: string;
}

export interface Expense {
  id: string;
  orgId: string;
  projectId?: string;
  category: 'Delivery Labour' | 'Cloud & Software' | 'Contractor' | 'Operations';
  description: string;
  amount: number;
  incurredAt: string;
}

export type ProjectStatus = 'Planning' | 'In Progress' | 'At Risk' | 'Delivered';

export interface Project {
  id: string;
  orgId: string;
  clientId: string;
  sourceLeadId?: string;
  name: string;
  status: ProjectStatus;
  priority: 'Low' | 'Medium' | 'High';
  startDate: string;
  deadline: string;
  progressPct: number;
  budgetInr: number;
  requiredSkills: string[];
  estimatedHours: number;
  requirements: string;
  deliveredAt?: string;
  finalInvoiceGenerated?: boolean;
  feedbackTriggered?: boolean;
}

export interface ProjectAssignment {
  id: string;
  orgId: string;
  projectId: string;
  employeeId: string;
  allocatedHours: number;
  fitScore: number;
  fitReason: string;
  isOverride: boolean;
}

export interface ProjectTask {
  id: string;
  orgId: string;
  projectId: string;
  title: string;
  assigneeId?: string;
  status: 'Todo' | 'In Progress' | 'Done';
  dueDate: string;
}

export interface SupportTicket {
  id: string;
  orgId: string;
  clientId: string;
  projectId?: string;
  subject: string;
  description: string;
  type: 'Support' | 'Bug' | 'Maintenance';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Open' | 'In Progress' | 'Resolved';
  assigneeId: string;
  createdAt: string;
  firstResponseMinutes: number;
  resolvedAt?: string;
}

export interface ClientFeedback {
  id: string;
  orgId: string;
  clientId: string;
  projectId: string;
  rating: number;
  sentiment: 'Positive' | 'Neutral' | 'Attention Needed';
  comment: string;
  status: 'Requested' | 'Submitted';
  requestedAt: string;
  submittedAt?: string;
}

export interface AutomationRule {
  id: string;
  orgId: string;
  name: string;
  trigger: string;
  condition: string;
  action: string;
  enabled: boolean;
  executionCount: number;
}

export interface AIRecommendation {
  id: string;
  orgId: string;
  kind:
    | 'email_reply'
    | 'follow_up'
    | 'lead_qualification'
    | 'payment_reminder'
    | 'allocation'
    | 'risk_alert';
  title: string;
  summary: string;
  suggestedActionLabel: string;
  draftText?: string;
  entityType: 'lead' | 'conversation' | 'invoice' | 'project' | 'client' | 'ticket';
  entityId: string;
  status: 'pending' | 'approved' | 'rejected' | 'dismissed';
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  orgId: string;
  actorName: string;
  actorType: 'human' | 'ai' | 'system';
  stageTag: string;
  summary: string;
  timestamp: string;
  entityType: 'lead' | 'conversation' | 'client' | 'invoice' | 'project' | 'ticket' | 'feedback';
  entityId: string;
  rootLeadId?: string;
  clientId?: string;
  projectId?: string;
  invoiceId?: string;
  ticketId?: string;
}

export interface LeakageAlert {
  id: string;
  orgId: string;
  severity: 'High' | 'Medium' | 'Low';
  category: 'Lead Follow-up' | 'Stalled Deal' | 'Overdue Invoice' | 'Onboarding' | 'Project Risk' | 'Support SLA';
  title: string;
  whyItMatters: string;
  recommendedAction: string;
  financialImpactInr?: number;
  targetRoute: string;
  entityId: string;
}

export interface DemoDatabase {
  activeOrganizationId: string;
  activeRole: RoleId;
  isAuthenticated: boolean;
  organizations: Organization[];
  employees: Employee[];
  leads: Lead[];
  conversations: Conversation[];
  messages: Message[];
  followUps: FollowUp[];
  clients: Client[];
  onboardingTasks: OnboardingTask[];
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
  projects: Project[];
  projectAssignments: ProjectAssignment[];
  projectTasks: ProjectTask[];
  supportTickets: SupportTicket[];
  feedbacks: ClientFeedback[];
  automationRules: AutomationRule[];
  aiRecommendations: AIRecommendation[];
  activityEvents: ActivityEvent[];
}
