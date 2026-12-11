import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedDatabase } from '../data/seedData';
import { generateSimulatedLeadReply } from '../lib/aiEngine';
import {
  ActivityEvent,
  Client,
  ClientFeedback,
  DemoDatabase,
  Employee,
  Expense,
  Invoice,
  Lead,
  LeadSource,
  Organization,
  Payment,
  PlanId,
  Project,
  RoleId,
  SupportTicket,
} from '../types/domain';
import { getInvoicePaidAmount, SUBSCRIPTION_PLANS } from '../lib/calculations';
import { formatINR } from '../lib/formatters';

const STORAGE_KEY = 'flowpilot_demo_state_v1';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning';
}

interface AppStoreValue {
  db: DemoDatabase;
  activeOrg: Organization;
  orgEmployees: Employee[];
  orgLeads: Lead[];
  orgConversations: DemoDatabase['conversations'];
  orgMessages: DemoDatabase['messages'];
  orgFollowUps: DemoDatabase['followUps'];
  orgClients: Client[];
  orgOnboardingTasks: DemoDatabase['onboardingTasks'];
  orgInvoices: Invoice[];
  orgPayments: Payment[];
  orgExpenses: Expense[];
  orgProjects: Project[];
  orgAssignments: DemoDatabase['projectAssignments'];
  orgTasks: DemoDatabase['projectTasks'];
  orgTickets: SupportTicket[];
  orgFeedbacks: ClientFeedback[];
  orgRules: DemoDatabase['automationRules'];
  orgRecommendations: DemoDatabase['aiRecommendations'];
  orgActivities: ActivityEvent[];
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, description?: string, tone?: ToastItem['tone']) => void;
  switchOrganization: (orgId: string) => void;
  switchRole: (role: RoleId) => void;
  setAuthenticated: (auth: boolean) => void;
  resetDemoWorkspace: () => void;
  createWorkspaceFromOnboarding: (params: {
    companyName: string;
    industry: string;
    city: string;
    planId: PlanId;
    pipelineStages: string[];
    ownerName: string;
    ownerEmail: string;
  }) => void;
  createLead: (input: {
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    source: LeadSource;
    estimatedValue: number;
    requirements: string;
  }) => Lead;
  updateLeadStage: (leadId: string, stage: string) => void;
  approveAndSendAiReply: (params: {
    conversationId: string;
    editedBody: string;
    recommendationId?: string;
  }) => void;
  scheduleFollowUp: (params: {
    leadId?: string;
    clientId?: string;
    title: string;
    dueDate: string;
  }) => void;
  toggleFollowUp: (followUpId: string) => void;
  convertLeadToClient: (leadId: string) => Client | null;
  toggleOnboardingTask: (taskId: string) => void;
  generateInvoice: (params: {
    clientId: string;
    projectId?: string;
    title: string;
    type: 'advance' | 'final' | 'standard';
    amount: number;
    dueDate: string;
  }) => Invoice | null;
  recordPayment: (params: {
    invoiceId: string;
    amount: number;
    method: Payment['method'];
    reference: string;
  }) => void;
  addExpense: (params: {
    projectId?: string;
    category: Expense['category'];
    description: string;
    amount: number;
  }) => void;
  createProjectFromClient: (params: {
    clientId: string;
    name: string;
    deadline: string;
    priority: Project['priority'];
    budgetInr: number;
    requiredSkills: string[];
    estimatedHours: number;
  }) => Project | null;
  assignEmployeeToProject: (params: {
    projectId: string;
    employeeId: string;
    allocatedHours: number;
    fitScore: number;
    fitReason: string;
    isOverride: boolean;
  }) => void;
  toggleProjectTask: (taskId: string) => void;
  updateProjectProgress: (projectId: string, progressPct: number) => void;
  markProjectDelivered: (projectId: string) => void;
  createSupportTicket: (params: {
    clientId: string;
    projectId?: string;
    subject: string;
    description: string;
    type: SupportTicket['type'];
    priority: SupportTicket['priority'];
  }) => void;
  updateTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;
  submitSimulatedFeedback: (params: {
    feedbackId: string;
    rating: number;
    comment: string;
  }) => void;
  handleRecommendationAction: (
    recId: string,
    status: 'approved' | 'rejected' | 'dismissed',
    editedText?: string
  ) => void;
  toggleAutomationRule: (ruleId: string) => void;
  updatePipelineStages: (stages: string[]) => void;
  updateOrgPlan: (planId: PlanId) => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

function loadInitialDb(): DemoDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedDatabase();
    const parsed = JSON.parse(raw) as DemoDatabase;
    if (!parsed || !Array.isArray(parsed.organizations) || parsed.organizations.length === 0) {
      return createSeedDatabase();
    }
    return parsed;
  } catch {
    return createSeedDatabase();
  }
}

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<DemoDatabase>(() => loadInitialDb());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors in restricted browser environments
    }
  }, [db]);

  const pushToast = (title: string, description?: string, tone: ToastItem['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const activeOrg = useMemo(() => {
    return db.organizations.find((o) => o.id === db.activeOrganizationId) ?? db.organizations[0];
  }, [db.organizations, db.activeOrganizationId]);

  const orgId = activeOrg.id;

  const orgEmployees = useMemo(() => db.employees.filter((e) => e.orgId === orgId), [db.employees, orgId]);
  const orgLeads = useMemo(() => db.leads.filter((l) => l.orgId === orgId), [db.leads, orgId]);
  const orgConversations = useMemo(
    () => db.conversations.filter((c) => c.orgId === orgId),
    [db.conversations, orgId]
  );
  const orgMessages = useMemo(() => db.messages.filter((m) => m.orgId === orgId), [db.messages, orgId]);
  const orgFollowUps = useMemo(() => db.followUps.filter((f) => f.orgId === orgId), [db.followUps, orgId]);
  const orgClients = useMemo(() => db.clients.filter((c) => c.orgId === orgId), [db.clients, orgId]);
  const orgOnboardingTasks = useMemo(
    () => db.onboardingTasks.filter((t) => t.orgId === orgId),
    [db.onboardingTasks, orgId]
  );
  const orgInvoices = useMemo(() => db.invoices.filter((i) => i.orgId === orgId), [db.invoices, orgId]);
  const orgPayments = useMemo(() => db.payments.filter((p) => p.orgId === orgId), [db.payments, orgId]);
  const orgExpenses = useMemo(() => db.expenses.filter((e) => e.orgId === orgId), [db.expenses, orgId]);
  const orgProjects = useMemo(() => db.projects.filter((p) => p.orgId === orgId), [db.projects, orgId]);
  const orgAssignments = useMemo(
    () => db.projectAssignments.filter((a) => a.orgId === orgId),
    [db.projectAssignments, orgId]
  );
  const orgTasks = useMemo(() => db.projectTasks.filter((t) => t.orgId === orgId), [db.projectTasks, orgId]);
  const orgTickets = useMemo(() => db.supportTickets.filter((t) => t.orgId === orgId), [db.supportTickets, orgId]);
  const orgFeedbacks = useMemo(() => db.feedbacks.filter((f) => f.orgId === orgId), [db.feedbacks, orgId]);
  const orgRules = useMemo(() => db.automationRules.filter((r) => r.orgId === orgId), [db.automationRules, orgId]);
  const orgRecommendations = useMemo(
    () => db.aiRecommendations.filter((r) => r.orgId === orgId),
    [db.aiRecommendations, orgId]
  );
  const orgActivities = useMemo(
    () =>
      db.activityEvents
        .filter((a) => a.orgId === orgId)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    [db.activityEvents, orgId]
  );

  const switchOrganization = (nextOrgId: string) => {
    const target = db.organizations.find((o) => o.id === nextOrgId);
    if (!target) return;
    setDb((prev) => ({ ...prev, activeOrganizationId: nextOrgId }));
    pushToast(`Switched workspace to ${target.name}`, `${target.industry} · Tenant isolated view`, 'info');
  };

  const switchRole = (role: RoleId) => {
    setDb((prev) => ({ ...prev, activeRole: role }));
    pushToast('Demo role updated', 'Navigation and financial visibility adjusted.', 'info');
  };

  const setAuthenticated = (auth: boolean) => {
    setDb((prev) => ({ ...prev, isAuthenticated: auth }));
  };

  const resetDemoWorkspace = () => {
    const fresh = createSeedDatabase();
    setDb(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    pushToast(
      'Demo workspace reset',
      'Nexora Digital restored to Step 1 (₹1,20,000 Crestline Interiors enquiry).',
      'info'
    );
  };

  const createWorkspaceFromOnboarding: AppStoreValue['createWorkspaceFromOnboarding'] = (params) => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === params.planId) ?? SUBSCRIPTION_PLANS[1];
    const newOrgId = `org_${Date.now()}`;
    const ownerEmpId = `emp_${Date.now()}`;
    const initials = params.ownerName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newOrg: Organization = {
      id: newOrgId,
      name: params.companyName,
      industry: params.industry,
      city: params.city || 'Mumbai',
      planId: params.planId,
      maxSeats: plan.maxEmployees,
      pipelineStages: params.pipelineStages,
      onboardingTemplate: [
        { title: 'Signed engagement agreement', category: 'Legal' },
        { title: 'Collect client brief & credentials', category: 'Discovery' },
        { title: 'Issue kickoff advance invoice', category: 'Finance' },
      ],
      createdAt: new Date().toISOString(),
    };

    const ownerEmp: Employee = {
      id: ownerEmpId,
      orgId: newOrgId,
      name: params.ownerName,
      email: params.ownerEmail,
      roleTitle: 'Founder / Admin',
      department: 'Leadership',
      roleId: 'org_admin',
      skills: ['Management', 'Sales', 'Delivery'],
      hourlyCostInr: 350,
      weeklyCapacityHours: 40,
      assignedHours: 10,
      experienceYears: 6,
      avatarInitials: initials || 'OW',
    };

    const starterLeadId = `lead_${Date.now()}`;
    const starterLead: Lead = {
      id: starterLeadId,
      orgId: newOrgId,
      companyName: 'Meridian Commerce',
      contactName: 'Ritu Verma',
      email: 'ritu@meridiancommerce.in',
      phone: '+91 98200 12345',
      source: 'Website Form',
      estimatedValue: 85000,
      stage: params.pipelineStages[1] ?? params.pipelineStages[0] ?? 'New Enquiry',
      probability: 65,
      aiScore: 86,
      aiQualificationSummary: 'Sample incoming enquiry seeded for your new workspace.',
      requirements: 'End-to-end digital storefront & workflow automation setup.',
      ownerId: ownerEmpId,
      createdAt: new Date().toISOString(),
      lastActivityAt: new Date().toISOString(),
      hoursSinceLastTouch: 1,
    };

    setDb((prev) => ({
      ...prev,
      activeOrganizationId: newOrgId,
      activeRole: 'org_admin',
      isAuthenticated: true,
      organizations: [...prev.organizations, newOrg],
      employees: [...prev.employees, ownerEmp],
      leads: [...prev.leads, starterLead],
      activityEvents: [
        ...prev.activityEvents,
        {
          id: `act_${Date.now()}`,
          orgId: newOrgId,
          actorName: params.ownerName,
          actorType: 'human',
          stageTag: 'Workspace Created',
          summary: `${params.companyName} initialized on ${plan.name} plan (${formatINR(plan.priceMonthlyInr)}/mo).`,
          timestamp: new Date().toISOString(),
          entityType: 'lead',
          entityId: starterLeadId,
        },
      ],
    }));

    pushToast(`Workspace "${params.companyName}" is ready`, `${plan.name} plan activated (simulated).`);
  };

  const createLead: AppStoreValue['createLead'] = (input) => {
    const id = `lead_${Date.now()}`;
    const owner = orgEmployees.find((e) => e.department === 'Sales') ?? orgEmployees[0];
    const score = input.estimatedValue >= 100000 ? 89 : input.estimatedValue >= 50000 ? 78 : 65;
    const now = new Date().toISOString();

    const newLead: Lead = {
      id,
      orgId,
      companyName: input.companyName,
      contactName: input.contactName,
      email: input.email,
      phone: input.phone,
      source: input.source,
      estimatedValue: input.estimatedValue,
      stage: activeOrg.pipelineStages[1] ?? activeOrg.pipelineStages[0],
      probability: score >= 85 ? 70 : 50,
      aiScore: score,
      aiQualificationSummary: `Simulated AI evaluated ${input.source} enquiry worth ${formatINR(input.estimatedValue)} with strong scope fit.`,
      requirements: input.requirements,
      ownerId: owner?.id ?? '',
      createdAt: now,
      lastActivityAt: now,
      hoursSinceLastTouch: 0,
    };

    const convId = `conv_${Date.now()}`;
    const draftBody = generateSimulatedLeadReply(newLead, activeOrg.name);

    setDb((prev) => ({
      ...prev,
      leads: [newLead, ...prev.leads],
      conversations: [
        {
          id: convId,
          orgId,
          leadId: id,
          contactName: input.contactName,
          companyName: input.companyName,
          subject: `${input.companyName} — New Enquiry (${formatINR(input.estimatedValue)})`,
          channel: 'Email',
          status: 'AI Draft Ready',
          unread: true,
          lastMessageAt: now,
        },
        ...prev.conversations,
      ],
      messages: [
        ...prev.messages,
        {
          id: `msg_${Date.now()}_c`,
          orgId,
          conversationId: convId,
          senderType: 'customer',
          senderName: `${input.contactName} (${input.companyName})`,
          body: `Hi ${activeOrg.name} team,\n\nWe are looking for support with: ${input.requirements}\nEstimated budget: ${formatINR(input.estimatedValue)}.`,
          sentAt: now,
        },
        {
          id: `msg_${Date.now()}_ai`,
          orgId,
          conversationId: convId,
          senderType: 'ai_draft',
          senderName: 'FlowPilot AI Draft (Pending Review)',
          body: draftBody,
          sentAt: now,
          approved: false,
        },
      ],
      aiRecommendations: [
        {
          id: `rec_${Date.now()}`,
          orgId,
          kind: 'email_reply',
          title: `Approve AI reply for ${input.companyName} (${formatINR(input.estimatedValue)})`,
          summary: newLead.aiQualificationSummary,
          suggestedActionLabel: 'Approve & Send Reply',
          draftText: draftBody,
          entityType: 'conversation',
          entityId: convId,
          status: 'pending',
          createdAt: now,
        },
        ...prev.aiRecommendations,
      ],
      activityEvents: [
        {
          id: `act_${Date.now()}`,
          orgId,
          actorName: 'FlowPilot AI (Simulated)',
          actorType: 'ai',
          stageTag: 'Lead Qualified',
          summary: `Captured & scored ${input.companyName} (${score}/100) and prepared AI email draft.`,
          timestamp: now,
          entityType: 'lead',
          entityId: id,
          rootLeadId: id,
        },
        ...prev.activityEvents,
      ],
    }));

    pushToast(`Lead "${input.companyName}" added`, `AI scored ${score}/100 and drafted an email reply.`);
    return newLead;
  };

  const updateLeadStage = (leadId: string, stage: string) => {
    const probMap: Record<string, number> = {
      'New Enquiry': 25,
      'AI Qualified': 50,
      Contacted: 60,
      'Proposal Sent': 75,
      Won: 100,
      Lost: 0,
    };
    setDb((prev) => ({
      ...prev,
      leads: prev.leads.map((l) =>
        l.id === leadId
          ? {
              ...l,
              stage,
              probability: probMap[stage] ?? l.probability,
              hoursSinceLastTouch: 0,
              lastActivityAt: new Date().toISOString(),
            }
          : l
      ),
    }));
    pushToast('Pipeline stage updated', `Lead moved to ${stage}.`, 'info');
  };

  const approveAndSendAiReply: AppStoreValue['approveAndSendAiReply'] = ({
    conversationId,
    editedBody,
    recommendationId,
  }) => {
    const conv = db.conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    const now = new Date().toISOString();
    const salesActor =
      orgEmployees.find((e) => e.department === 'Sales' || e.roleId === 'sales_employee')?.name ??
      orgEmployees[0]?.name ??
      'Sales Team';

    setDb((prev) => {
      const updatedMessages = prev.messages
        .filter((m) => !(m.conversationId === conversationId && m.senderType === 'ai_draft' && !m.approved))
        .concat({
          id: `msg_sent_${Date.now()}`,
          orgId,
          conversationId,
          senderType: 'employee',
          senderName: `${salesActor} (Approved & Sent)`,
          body: editedBody,
          sentAt: now,
          approved: true,
        });

      const updatedLeads = prev.leads.map((l) =>
        l.id === conv.leadId
          ? {
              ...l,
              stage: l.stage === 'New Enquiry' || l.stage === 'AI Qualified' ? 'Contacted' : l.stage,
              probability: Math.max(l.probability, 80),
              hoursSinceLastTouch: 0,
              lastActivityAt: now,
            }
          : l
      );

      const updatedRecs = prev.aiRecommendations.map((r) =>
        r.id === recommendationId || (r.entityType === 'conversation' && r.entityId === conversationId)
          ? { ...r, status: 'approved' as const }
          : r
      );

      return {
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId ? { ...c, status: 'Replied', unread: false, lastMessageAt: now } : c
        ),
        messages: updatedMessages,
        leads: updatedLeads,
        aiRecommendations: updatedRecs,
        activityEvents: [
          {
            id: `act_${Date.now()}`,
            orgId,
            actorName: salesActor,
            actorType: 'human',
            stageTag: 'AI Reply Approved',
            summary: `Reviewed, approved & sent simulated email reply to ${conv.contactName} (${conv.companyName}).`,
            timestamp: now,
            entityType: 'conversation',
            entityId: conversationId,
            rootLeadId: conv.leadId,
            clientId: conv.clientId,
          },
          ...prev.activityEvents,
        ],
      };
    });

    pushToast('Email reply approved & sent (simulated)', `Logged in ${conv.companyName} timeline.`);
  };

  const scheduleFollowUp: AppStoreValue['scheduleFollowUp'] = (params) => {
    const now = new Date().toISOString();
    const owner = orgEmployees.find((e) => e.department === 'Sales') ?? orgEmployees[0];
    setDb((prev) => ({
      ...prev,
      followUps: [
        {
          id: `fu_${Date.now()}`,
          orgId,
          leadId: params.leadId,
          clientId: params.clientId,
          title: params.title,
          dueDate: params.dueDate,
          completed: false,
          ownerId: owner?.id ?? '',
        },
        ...prev.followUps,
      ],
      leads: prev.leads.map((l) =>
        l.id === params.leadId ? { ...l, hoursSinceLastTouch: 0, lastActivityAt: now } : l
      ),
      activityEvents: [
        {
          id: `act_${Date.now()}`,
          orgId,
          actorName: owner?.name ?? 'Sales Team',
          actorType: 'human',
          stageTag: 'Follow-up Scheduled',
          summary: `Scheduled follow-up "${params.title}" for ${params.dueDate}.`,
          timestamp: now,
          entityType: 'lead',
          entityId: params.leadId ?? params.clientId ?? '',
          rootLeadId: params.leadId,
          clientId: params.clientId,
        },
        ...prev.activityEvents,
      ],
    }));
    pushToast('Follow-up scheduled', `Reminder set for ${params.dueDate}.`);
  };

  const toggleFollowUp = (followUpId: string) => {
    setDb((prev) => ({
      ...prev,
      followUps: prev.followUps.map((f) => (f.id === followUpId ? { ...f, completed: !f.completed } : f)),
    }));
  };

  const convertLeadToClient: AppStoreValue['convertLeadToClient'] = (leadId) => {
    const lead = db.leads.find((l) => l.id === leadId);
    if (!lead) return null;
    if (lead.convertedClientId) {
      return db.clients.find((c) => c.id === lead.convertedClientId) ?? null;
    }

    const now = new Date().toISOString();
    const clientId = `cli_${Date.now()}`;
    const pm = orgEmployees.find((e) => e.roleId === 'project_manager') ?? orgEmployees[0];

    const newClient: Client = {
      id: clientId,
      orgId,
      sourceLeadId: lead.id,
      companyName: lead.companyName,
      contactName: lead.contactName,
      email: lead.email,
      phone: lead.phone,
      industry: 'Client Engagement',
      requirements: lead.requirements,
      relationshipManagerId: pm?.id ?? '',
      agreementSigned: false,
      createdAt: now,
      daysInOnboarding: 0,
    };

    const seededTasks = activeOrg.onboardingTemplate.map((tpl, idx) => ({
      id: `onb_${Date.now()}_${idx}`,
      orgId,
      clientId,
      title: tpl.title,
      category: tpl.category,
      completed: false,
    }));

    setDb((prev) => ({
      ...prev,
      leads: prev.leads.map((l) =>
        l.id === leadId
          ? {
              ...l,
              stage: 'Won',
              probability: 100,
              convertedClientId: clientId,
              hoursSinceLastTouch: 0,
              lastActivityAt: now,
            }
          : l
      ),
      clients: [newClient, ...prev.clients],
      onboardingTasks: [...seededTasks, ...prev.onboardingTasks],
      activityEvents: [
        {
          id: `act_${Date.now()}`,
          orgId,
          actorName: 'Intelligent Handoff Engine',
          actorType: 'system',
          stageTag: 'Lead → Client',
          summary: `Converted ${lead.companyName} (${formatINR(lead.estimatedValue)}) into a Client. Requirements & ${seededTasks.length} onboarding tasks auto-transferred.`,
          timestamp: now,
          entityType: 'client',
          entityId: clientId,
          rootLeadId: lead.id,
          clientId,
        },
        ...prev.activityEvents,
      ],
    }));

    pushToast(
      `${lead.companyName} converted to Client`,
      'Contact details, requirements, and onboarding checklist transferred automatically.'
    );
    return newClient;
  };

  const toggleOnboardingTask = (taskId: string) => {
    const task = db.onboardingTasks.find((t) => t.id === taskId);
    if (!task) return;
    const nextCompleted = !task.completed;
    const now = new Date().toISOString();

    setDb((prev) => {
      const updatedTasks = prev.onboardingTasks.map((t) =>
        t.id === taskId
          ? { ...t, completed: nextCompleted, completedAt: nextCompleted ? now : undefined }
          : t
      );

      const clientTasks = updatedTasks.filter((t) => t.clientId === task.clientId);
      const allDone = clientTasks.length > 0 && clientTasks.every((t) => t.completed);

      const updatedClients = prev.clients.map((c) =>
        c.id === task.clientId
          ? {
              ...c,
              agreementSigned:
                task.category === 'Legal' ? nextCompleted : c.agreementSigned,
              onboardingCompletedAt: allDone ? now : undefined,
            }
          : c
      );

      const client = prev.clients.find((c) => c.id === task.clientId);
      const extraEvents: ActivityEvent[] = allDone
        ? [
            {
              id: `act_${Date.now()}`,
              orgId,
              actorName: 'Onboarding Automation',
              actorType: 'system',
              stageTag: 'Onboarding Complete',
              summary: `All onboarding tasks completed for ${client?.companyName ?? 'Client'}. Ready for advance invoicing & project handoff.`,
              timestamp: now,
              entityType: 'client',
              entityId: task.clientId,
              rootLeadId: client?.sourceLeadId,
              clientId: task.clientId,
            },
          ]
        : [];

      return {
        ...prev,
        onboardingTasks: updatedTasks,
        clients: updatedClients,
        activityEvents: [...extraEvents, ...prev.activityEvents],
      };
    });
  };

  const generateInvoice: AppStoreValue['generateInvoice'] = (params) => {
    const client = db.clients.find((c) => c.id === params.clientId);
    if (!client) return null;

    if (params.type === 'advance') {
      const hasAdvance = db.invoices.some(
        (i) => i.orgId === orgId && i.clientId === params.clientId && i.type === 'advance'
      );
      if (hasAdvance) {
        pushToast(
          'Advance invoice already exists',
          `${client.companyName} already has an advance invoice issued.`,
          'warning'
        );
        return null;
      }
    }

    if (params.type === 'final' && params.projectId) {
      const hasFinal = db.invoices.some(
        (i) => i.orgId === orgId && i.projectId === params.projectId && i.type === 'final'
      );
      if (hasFinal) {
        pushToast(
          'Final invoice already generated',
          'A final settlement invoice has already been issued for this project.',
          'warning'
        );
        return null;
      }
    }

    const now = new Date().toISOString();
    const prefix = activeOrg.id === 'org_kinetix' ? 'KX' : 'NX';
    const nextNum = 101 + orgInvoices.length;
    const invoiceNumber = `${prefix}-2026-${nextNum}`;
    const financeActor =
      orgEmployees.find((e) => e.department === 'Finance' || e.roleId === 'finance_manager')?.name ??
      orgEmployees[0]?.name ??
      'Finance Team';

    const invoice: Invoice = {
      id: `inv_${Date.now()}`,
      orgId,
      clientId: params.clientId,
      projectId: params.projectId,
      invoiceNumber,
      title: params.title,
      type: params.type,
      items: [{ description: params.title, quantity: 1, unitPrice: params.amount }],
      totalAmount: params.amount,
      status: 'Sent',
      issuedAt: now.slice(0, 10),
      dueDate: params.dueDate,
      daysOverdue: 0,
      recognized: params.type !== 'advance',
    };

    setDb((prev) => ({
      ...prev,
      invoices: [invoice, ...prev.invoices],
      projects: params.projectId
        ? prev.projects.map((p) =>
            p.id === params.projectId && params.type === 'final'
              ? { ...p, finalInvoiceGenerated: true }
              : p
          )
        : prev.projects,
      activityEvents: [
        {
          id: `act_${Date.now()}`,
          orgId,
          actorName: financeActor,
          actorType: 'human',
          stageTag: params.type === 'advance' ? 'Advance Invoice' : params.type === 'final' ? 'Final Invoice' : 'Invoice Issued',
          summary: `Generated ${invoiceNumber} (${formatINR(params.amount)}) for ${client.companyName}.`,
          timestamp: now,
          entityType: 'invoice',
          entityId: invoice.id,
          rootLeadId: client.sourceLeadId,
          clientId: client.id,
          projectId: params.projectId,
          invoiceId: invoice.id,
        },
        ...prev.activityEvents,
      ],
    }));

    pushToast(`Invoice ${invoiceNumber} generated`, `${formatINR(params.amount)} issued to ${client.companyName}.`);
    return invoice;
  };

  const recordPayment: AppStoreValue['recordPayment'] = (params) => {
    const invoice = db.invoices.find((i) => i.id === params.invoiceId);
    if (!invoice || params.amount <= 0) return;

    const alreadyPaid = getInvoicePaidAmount(invoice.id, db.payments);
    const remaining = Math.max(0, invoice.totalAmount - alreadyPaid);
    const appliedAmount = Math.min(params.amount, remaining);
    if (appliedAmount <= 0) return;

    const newTotalPaid = alreadyPaid + appliedAmount;
    const nextStatus: Invoice['status'] =
      newTotalPaid >= invoice.totalAmount ? 'Paid' : 'Partially Paid';
    const now = new Date().toISOString();
    const client = db.clients.find((c) => c.id === invoice.clientId);
    const financeActor =
      orgEmployees.find((e) => e.department === 'Finance' || e.roleId === 'finance_manager')?.name ??
      orgEmployees[0]?.name ??
      'Finance Team';

    setDb((prev) => ({
      ...prev,
      payments: [
        {
          id: `pay_${Date.now()}`,
          orgId,
          invoiceId: invoice.id,
          amount: appliedAmount,
          paidAt: now.slice(0, 10),
          method: params.method,
          reference: params.reference || `TXN-${Date.now().toString().slice(-5)}`,
        },
        ...prev.payments,
      ],
      invoices: prev.invoices.map((i) =>
        i.id === invoice.id
          ? {
              ...i,
              status: nextStatus,
              daysOverdue: nextStatus === 'Paid' ? 0 : i.daysOverdue,
              recognized: nextStatus === 'Paid' ? true : i.recognized,
            }
          : i
      ),
      aiRecommendations:
        nextStatus === 'Paid'
          ? prev.aiRecommendations.map((r) =>
              r.entityType === 'invoice' && r.entityId === invoice.id
                ? { ...r, status: 'dismissed' as const }
                : r
            )
          : prev.aiRecommendations,
      activityEvents: [
        {
          id: `act_${Date.now()}`,
          orgId,
          actorName: financeActor,
          actorType: 'human',
          stageTag: 'Payment Recorded',
          summary: `Recorded ${formatINR(appliedAmount)} via ${params.method} for ${invoice.invoiceNumber} (${nextStatus}).`,
          timestamp: now,
          entityType: 'invoice',
          entityId: invoice.id,
          rootLeadId: client?.sourceLeadId,
          clientId: invoice.clientId,
          projectId: invoice.projectId,
          invoiceId: invoice.id,
        },
        ...prev.activityEvents,
      ],
    }));

    pushToast(`Payment of ${formatINR(appliedAmount)} recorded`, `${invoice.invoiceNumber} is now ${nextStatus}.`);
  };

  const addExpense: AppStoreValue['addExpense'] = (params) => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      expenses: [
        {
          id: `exp_${Date.now()}`,
          orgId,
          projectId: params.projectId,
          category: params.category,
          description: params.description,
          amount: params.amount,
          incurredAt: now.slice(0, 10),
        },
        ...prev.expenses,
      ],
    }));
    pushToast('Expense logged', `${formatINR(params.amount)} recorded under ${params.category}.`, 'info');
  };

  const createProjectFromClient: AppStoreValue['createProjectFromClient'] = (params) => {
    const client = db.clients.find((c) => c.id === params.clientId);
    if (!client) return null;

    const existingProject = db.projects.find(
      (p) => p.orgId === orgId && p.clientId === params.clientId
    );
    if (existingProject) {
      pushToast(
        'Project already created',
        `${client.companyName} already has an active project handoff.`,
        'info'
      );
      return existingProject;
    }

    const now = new Date().toISOString();
    const projectId = `proj_${Date.now()}`;

    const project: Project = {
      id: projectId,
      orgId,
      clientId: client.id,
      sourceLeadId: client.sourceLeadId,
      name: params.name,
      status: 'Planning',
      priority: params.priority,
      startDate: now.slice(0, 10),
      deadline: params.deadline,
      progressPct: 15,
      budgetInr: params.budgetInr,
      requiredSkills: params.requiredSkills,
      estimatedHours: params.estimatedHours,
      requirements: client.requirements,
    };

    const defaultTasks = [
      {
        id: `pt_${Date.now()}_1`,
        orgId,
        projectId,
        title: 'UI architecture & sitemap approval',
        status: 'In Progress' as const,
        dueDate: params.deadline,
      },
      {
        id: `pt_${Date.now()}_2`,
        orgId,
        projectId,
        title: 'Core website & CMS build',
        status: 'Todo' as const,
        dueDate: params.deadline,
      },
      {
        id: `pt_${Date.now()}_3`,
        orgId,
        projectId,
        title: 'SEO, QA testing & production launch',
        status: 'Todo' as const,
        dueDate: params.deadline,
      },
    ];

    setDb((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
      projectTasks: [...defaultTasks, ...prev.projectTasks],
      invoices: prev.invoices.map((inv) =>
        inv.clientId === client.id && !inv.projectId ? { ...inv, projectId } : inv
      ),
      activityEvents: [
        {
          id: `act_${Date.now()}`,
          orgId,
          actorName: 'Intelligent Handoff Engine',
          actorType: 'system',
          stageTag: 'Client → Project',
          summary: `Created project "${params.name}" (${formatINR(params.budgetInr)}) with transferred requirements from ${client.companyName}.`,
          timestamp: now,
          entityType: 'project',
          entityId: projectId,
          rootLeadId: client.sourceLeadId,
          clientId: client.id,
          projectId,
        },
        ...prev.activityEvents,
      ],
    }));

    pushToast(`Project "${params.name}" created`, 'Smart Workforce Allocation is ready to recommend team members.');
    return project;
  };

  const assignEmployeeToProject: AppStoreValue['assignEmployeeToProject'] = (params) => {
    const emp = db.employees.find((e) => e.id === params.employeeId);
    const project = db.projects.find((p) => p.id === params.projectId);
    if (!emp || !project) return;

    const alreadyAssigned = db.projectAssignments.some(
      (a) => a.projectId === params.projectId && a.employeeId === params.employeeId
    );
    if (alreadyAssigned) {
      pushToast(`${emp.name} is already assigned to this project`, undefined, 'info');
      return;
    }

    const now = new Date().toISOString();
    const client = db.clients.find((c) => c.id === project.clientId);

    setDb((prev) => ({
      ...prev,
      projectAssignments: [
        ...prev.projectAssignments,
        {
          id: `pa_${Date.now()}`,
          orgId,
          projectId: params.projectId,
          employeeId: params.employeeId,
          allocatedHours: params.allocatedHours,
          fitScore: params.fitScore,
          fitReason: params.fitReason,
          isOverride: params.isOverride,
        },
      ],
      employees: prev.employees.map((e) =>
        e.id === params.employeeId
          ? { ...e, assignedHours: Math.min(e.weeklyCapacityHours, e.assignedHours + params.allocatedHours) }
          : e
      ),
      projects: prev.projects.map((p) =>
        p.id === params.projectId && p.status === 'Planning'
          ? { ...p, status: 'In Progress', progressPct: Math.max(p.progressPct, 35) }
          : p
      ),
      projectTasks: prev.projectTasks.map((t) =>
        t.projectId === params.projectId && !t.assigneeId ? { ...t, assigneeId: params.employeeId } : t
      ),
      activityEvents: [
        {
          id: `act_${Date.now()}`,
          orgId,
          actorName: params.isOverride ? 'Project Manager (Manual Override)' : 'Smart Workforce Allocation',
          actorType: params.isOverride ? 'human' : 'ai',
          stageTag: 'Team Allocated',
          summary: `Assigned ${emp.name} (${params.allocatedHours}h/wk, ${params.fitScore}% fit) to "${project.name}".`,
          timestamp: now,
          entityType: 'project',
          entityId: project.id,
          rootLeadId: project.sourceLeadId,
          clientId: client?.id,
          projectId: project.id,
        },
        ...prev.activityEvents,
      ],
    }));

    pushToast(`Assigned ${emp.name}`, `Workload updated (+${params.allocatedHours}h/wk) and project moved In Progress.`);
  };

  const toggleProjectTask = (taskId: string) => {
    const task = db.projectTasks.find((t) => t.id === taskId);
    if (!task) return;
    const nextStatus: 'Todo' | 'In Progress' | 'Done' =
      task.status === 'Todo' ? 'In Progress' : task.status === 'In Progress' ? 'Done' : 'Todo';

    setDb((prev) => {
      const updatedTasks = prev.projectTasks.map((t) =>
        t.id === taskId ? { ...t, status: nextStatus } : t
      );
      const projTasks = updatedTasks.filter((t) => t.projectId === task.projectId);
      const doneCount = projTasks.filter((t) => t.status === 'Done').length;
      const inProgCount = projTasks.filter((t) => t.status === 'In Progress').length;
      const pct = projTasks.length
        ? Math.min(95, Math.max(20, Math.round(((doneCount + inProgCount * 0.4) / projTasks.length) * 100)))
        : 50;

      return {
        ...prev,
        projectTasks: updatedTasks,
        projects: prev.projects.map((p) =>
          p.id === task.projectId && p.status !== 'Delivered' ? { ...p, progressPct: pct } : p
        ),
      };
    });
  };

  const updateProjectProgress = (projectId: string, progressPct: number) => {
    setDb((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              progressPct: Math.min(100, Math.max(0, progressPct)),
              status: p.status === 'Planning' ? 'In Progress' : p.status,
            }
          : p
      ),
    }));
  };

  const markProjectDelivered = (projectId: string) => {
    const project = db.projects.find((p) => p.id === projectId);
    if (!project || project.status === 'Delivered') return;
    const client = db.clients.find((c) => c.id === project.clientId);
    const now = new Date().toISOString();
    const pmActor =
      orgEmployees.find((e) => e.roleId === 'project_manager' || e.department === 'Delivery')?.name ??
      orgEmployees[0]?.name ??
      'Project Manager';

    const feedbackId = `fb_${Date.now()}`;
    const alreadyHasFeedback = db.feedbacks.some((f) => f.projectId === projectId);

    setDb((prev) => {
      const releasedHoursByEmp = new Map<string, number>();
      prev.projectAssignments
        .filter((a) => a.projectId === projectId)
        .forEach((a) => {
          releasedHoursByEmp.set(a.employeeId, (releasedHoursByEmp.get(a.employeeId) ?? 0) + a.allocatedHours);
        });

      return {
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                status: 'Delivered',
                progressPct: 100,
                deliveredAt: now.slice(0, 10),
                feedbackTriggered: true,
              }
            : p
        ),
        projectTasks: prev.projectTasks.map((t) =>
          t.projectId === projectId ? { ...t, status: 'Done' } : t
        ),
        employees: prev.employees.map((e) => {
          const release = releasedHoursByEmp.get(e.id) ?? 0;
          return release > 0 ? { ...e, assignedHours: Math.max(0, e.assignedHours - release) } : e;
        }),
        feedbacks: alreadyHasFeedback
          ? prev.feedbacks
          : [
              {
                id: feedbackId,
                orgId,
                clientId: project.clientId,
                projectId: project.id,
                rating: 0,
                sentiment: 'Positive',
                comment: '',
                status: 'Requested',
                requestedAt: now,
              },
              ...prev.feedbacks,
            ],
        activityEvents: [
          {
            id: `act_${Date.now()}_fb`,
            orgId,
            actorName: 'Feedback Automation (Simulated)',
            actorType: 'ai',
            stageTag: 'Feedback Requested',
            summary: `Triggered automated post-delivery satisfaction survey to ${client?.contactName ?? 'Client'}.`,
            timestamp: now,
            entityType: 'feedback',
            entityId: feedbackId,
            rootLeadId: project.sourceLeadId,
            clientId: project.clientId,
            projectId: project.id,
          },
          {
            id: `act_${Date.now()}_del`,
            orgId,
            actorName: pmActor,
            actorType: 'human',
            stageTag: 'Project Delivered',
            summary: `Marked "${project.name}" Delivered (100%). Ready for remaining milestone invoicing.`,
            timestamp: now,
            entityType: 'project',
            entityId: project.id,
            rootLeadId: project.sourceLeadId,
            clientId: project.clientId,
            projectId: project.id,
          },
          ...prev.activityEvents,
        ],
      };
    });

    pushToast(
      `"${project.name}" marked Delivered`,
      'Automated client feedback request triggered. You can now issue the final balance invoice.'
    );
  };

  const createSupportTicket: AppStoreValue['createSupportTicket'] = (params) => {
    const now = new Date().toISOString();
    const client = db.clients.find((c) => c.id === params.clientId);
    const supportEmp =
      orgEmployees.find((e) => e.roleId === 'support_employee') ?? orgEmployees[0];
    const ticketId = `tkt_${Date.now()}`;

    setDb((prev) => ({
      ...prev,
      supportTickets: [
        {
          id: ticketId,
          orgId,
          clientId: params.clientId,
          projectId: params.projectId,
          subject: params.subject,
          description: params.description,
          type: params.type,
          priority: params.priority,
          status: 'Open',
          assigneeId: supportEmp?.id ?? '',
          createdAt: now,
          firstResponseMinutes: 14,
        },
        ...prev.supportTickets,
      ],
      activityEvents: [
        {
          id: `act_${Date.now()}`,
          orgId,
          actorName: client?.contactName ?? 'Client',
          actorType: 'system',
          stageTag: `${params.type} Ticket`,
          summary: `Logged ${params.priority} ${params.type.toLowerCase()} ticket "${params.subject}" for ${client?.companyName ?? 'Client'}.`,
          timestamp: now,
          entityType: 'ticket',
          entityId: ticketId,
          rootLeadId: client?.sourceLeadId,
          clientId: params.clientId,
          projectId: params.projectId,
          ticketId,
        },
        ...prev.activityEvents,
      ],
    }));

    pushToast('Support ticket created', `Assigned to ${supportEmp?.name ?? 'Support Team'}.`);
  };

  const updateTicketStatus = (ticketId: string, status: SupportTicket['status']) => {
    const ticket = db.supportTickets.find((t) => t.id === ticketId);
    if (!ticket || ticket.status === status) return;
    const now = new Date().toISOString();
    const client = db.clients.find((c) => c.id === ticket.clientId);
    const supportActor =
      orgEmployees.find((e) => e.id === ticket.assigneeId || e.roleId === 'support_employee')?.name ??
      orgEmployees[0]?.name ??
      'Support Team';

    setDb((prev) => ({
      ...prev,
      supportTickets: prev.supportTickets.map((t) =>
        t.id === ticketId
          ? { ...t, status, resolvedAt: status === 'Resolved' ? now : undefined }
          : t
      ),
      activityEvents: [
        {
          id: `act_${Date.now()}`,
          orgId,
          actorName: supportActor,
          actorType: 'human',
          stageTag: `Ticket ${status}`,
          summary: `Updated "${ticket.subject}" to ${status}.`,
          timestamp: now,
          entityType: 'ticket',
          entityId: ticketId,
          rootLeadId: client?.sourceLeadId,
          clientId: ticket.clientId,
          projectId: ticket.projectId,
          ticketId,
        },
        ...prev.activityEvents,
      ],
    }));
    pushToast(`Ticket marked ${status}`, ticket.subject, 'info');
  };

  const submitSimulatedFeedback: AppStoreValue['submitSimulatedFeedback'] = ({
    feedbackId,
    rating,
    comment,
  }) => {
    const fb = db.feedbacks.find((f) => f.id === feedbackId);
    if (!fb || fb.status === 'Submitted') return;
    const now = new Date().toISOString();
    const client = db.clients.find((c) => c.id === fb.clientId);
    const sentiment: ClientFeedback['sentiment'] =
      rating >= 4 ? 'Positive' : rating === 3 ? 'Neutral' : 'Attention Needed';

    setDb((prev) => ({
      ...prev,
      feedbacks: prev.feedbacks.map((f) =>
        f.id === feedbackId
          ? { ...f, rating, sentiment, comment, status: 'Submitted', submittedAt: now }
          : f
      ),
      activityEvents: [
        {
          id: `act_${Date.now()}`,
          orgId,
          actorName: client?.contactName ?? 'Client',
          actorType: 'system',
          stageTag: 'CSAT Submitted',
          summary: `${client?.companyName ?? 'Client'} rated delivery ${rating}/5 (${sentiment}).`,
          timestamp: now,
          entityType: 'feedback',
          entityId: feedbackId,
          rootLeadId: client?.sourceLeadId,
          clientId: fb.clientId,
          projectId: fb.projectId,
        },
        ...prev.activityEvents,
      ],
    }));

    pushToast('Client feedback recorded', `CSAT & sentiment analytics updated (${rating}/5).`);
  };

  const handleRecommendationAction: AppStoreValue['handleRecommendationAction'] = (
    recId,
    status,
    editedText
  ) => {
    const rec = db.aiRecommendations.find((r) => r.id === recId);
    if (!rec) return;

    if (status === 'approved' && rec.entityType === 'conversation') {
      approveAndSendAiReply({
        conversationId: rec.entityId,
        editedBody: editedText ?? rec.draftText ?? '',
        recommendationId: rec.id,
      });
      return;
    }

    if (status === 'approved' && rec.entityType === 'lead') {
      scheduleFollowUp({
        leadId: rec.entityId,
        title: rec.title,
        dueDate: new Date().toISOString().slice(0, 10),
      });
    }

    setDb((prev) => ({
      ...prev,
      aiRecommendations: prev.aiRecommendations.map((r) =>
        r.id === recId ? { ...r, status } : r
      ),
    }));

    pushToast(`AI recommendation ${status}`, rec.title, status === 'approved' ? 'success' : 'info');
  };

  const toggleAutomationRule = (ruleId: string) => {
    setDb((prev) => ({
      ...prev,
      automationRules: prev.automationRules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const updatePipelineStages = (stages: string[]) => {
    setDb((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId ? { ...o, pipelineStages: stages } : o
      ),
    }));
    pushToast('Pipeline stages updated', `${activeOrg.name} workflow template saved.`);
  };

  const updateOrgPlan = (planId: PlanId) => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
    if (!plan) return;
    if (orgEmployees.length > plan.maxEmployees) {
      pushToast(
        `Cannot switch to ${plan.name} plan`,
        `${activeOrg.name} has ${orgEmployees.length} active employees, but ${plan.name} supports up to ${plan.maxEmployees}. Reduce active seats first.`,
        'warning'
      );
      return;
    }
    setDb((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId ? { ...o, planId, maxSeats: plan.maxEmployees } : o
      ),
    }));
    pushToast(`Subscription updated to ${plan.name}`, `${formatINR(plan.priceMonthlyInr)}/month (simulated).`);
  };

  return (
    <AppStoreContext.Provider
      value={{
        db,
        activeOrg,
        orgEmployees,
        orgLeads,
        orgConversations,
        orgMessages,
        orgFollowUps,
        orgClients,
        orgOnboardingTasks,
        orgInvoices,
        orgPayments,
        orgExpenses,
        orgProjects,
        orgAssignments,
        orgTasks,
        orgTickets,
        orgFeedbacks,
        orgRules,
        orgRecommendations,
        orgActivities,
        toasts,
        dismissToast,
        pushToast,
        switchOrganization,
        switchRole,
        setAuthenticated,
        resetDemoWorkspace,
        createWorkspaceFromOnboarding,
        createLead,
        updateLeadStage,
        approveAndSendAiReply,
        scheduleFollowUp,
        toggleFollowUp,
        convertLeadToClient,
        toggleOnboardingTask,
        generateInvoice,
        recordPayment,
        addExpense,
        createProjectFromClient,
        assignEmployeeToProject,
        toggleProjectTask,
        updateProjectProgress,
        markProjectDelivered,
        createSupportTicket,
        updateTicketStatus,
        submitSimulatedFeedback,
        handleRecommendationAction,
        toggleAutomationRule,
        updatePipelineStages,
        updateOrgPlan,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
};

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}
