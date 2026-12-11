import { RoleId } from '../types/domain';

export interface RoleDefinition {
  id: RoleId;
  label: string;
  shortLabel: string;
  description: string;
  canViewFinance: boolean;
  canManageInvoices: boolean;
  canViewFullFinancialAnalytics: boolean;
  canManageProjects: boolean;
  canManageLeads: boolean;
  canManageSettings: boolean;
  canManageSupport: boolean;
}

export const ROLE_DEFINITIONS: Record<RoleId, RoleDefinition> = {
  org_admin: {
    id: 'org_admin',
    label: 'Company Admin / Owner',
    shortLabel: 'Company Admin',
    description: 'Full access to financial reports, sales, delivery, team permissions, and billing.',
    canViewFinance: true,
    canManageInvoices: true,
    canViewFullFinancialAnalytics: true,
    canManageProjects: true,
    canManageLeads: true,
    canManageSettings: true,
    canManageSupport: true,
  },
  sales_employee: {
    id: 'sales_employee',
    label: 'Sales Employee',
    shortLabel: 'Sales',
    description: 'Manages assigned leads, AI inbox replies, follow-ups, and client conversion. Finance analytics restricted.',
    canViewFinance: false,
    canManageInvoices: false,
    canViewFullFinancialAnalytics: false,
    canManageProjects: false,
    canManageLeads: true,
    canManageSettings: false,
    canManageSupport: false,
  },
  project_manager: {
    id: 'project_manager',
    label: 'Project Manager',
    shortLabel: 'Project Mgr',
    description: 'Manages onboarding handoffs, smart employee allocation, milestones, and delivery. Finance analytics restricted.',
    canViewFinance: false,
    canManageInvoices: false,
    canViewFullFinancialAnalytics: false,
    canManageProjects: true,
    canManageLeads: false,
    canManageSettings: false,
    canManageSupport: true,
  },
  finance_manager: {
    id: 'finance_manager',
    label: 'Finance Manager',
    shortLabel: 'Finance',
    description: 'Authorized access to invoices, payments, expenses, and financial analytics.',
    canViewFinance: true,
    canManageInvoices: true,
    canViewFullFinancialAnalytics: true,
    canManageProjects: false,
    canManageLeads: false,
    canManageSettings: false,
    canManageSupport: false,
  },
  sales_manager: {
    id: 'sales_manager',
    label: 'Sales Manager',
    shortLabel: 'Sales Mgr',
    description: 'Pipeline oversight, lead assignment, and sales team conversion tracking.',
    canViewFinance: false,
    canManageInvoices: false,
    canViewFullFinancialAnalytics: false,
    canManageProjects: false,
    canManageLeads: true,
    canManageSettings: false,
    canManageSupport: false,
  },
  team_member: {
    id: 'team_member',
    label: 'Team Member',
    shortLabel: 'Member',
    description: 'Views assigned projects, tasks, and delivery progress.',
    canViewFinance: false,
    canManageInvoices: false,
    canViewFullFinancialAnalytics: false,
    canManageProjects: false,
    canManageLeads: false,
    canManageSettings: false,
    canManageSupport: false,
  },
  support_employee: {
    id: 'support_employee',
    label: 'Support Employee',
    shortLabel: 'Support',
    description: 'Handles client support tickets, maintenance requests, and feedback.',
    canViewFinance: false,
    canManageInvoices: false,
    canViewFullFinancialAnalytics: false,
    canManageProjects: false,
    canManageLeads: false,
    canManageSettings: false,
    canManageSupport: true,
  },
  platform_super_admin: {
    id: 'platform_super_admin',
    label: 'Platform Super Admin',
    shortLabel: 'Super Admin',
    description: 'SaaS platform operator overseeing tenant subscriptions and system health.',
    canViewFinance: true,
    canManageInvoices: true,
    canViewFullFinancialAnalytics: true,
    canManageProjects: true,
    canManageLeads: true,
    canManageSettings: true,
    canManageSupport: true,
  },
};

export const INTERACTIVE_SWITCH_ROLES: RoleId[] = [
  'org_admin',
  'sales_employee',
  'project_manager',
  'finance_manager',
  'support_employee',
];

export function getRoleDefinition(role: RoleId): RoleDefinition {
  return ROLE_DEFINITIONS[role] ?? ROLE_DEFINITIONS.org_admin;
}
