import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, Code2, LineChart } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button, Card, StatusBadge } from '../../components/ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';

export const SolutionsPage: React.FC = () => {
  const navigate = useNavigate();
  const { switchOrganization, switchRole, setAuthenticated } = useAppStore();

  const launchTenant = (orgId: string) => {
    switchOrganization(orgId);
    switchRole('org_admin');
    setAuthenticated(true);
    navigate('/app/dashboard');
  };

  const industries = [
    {
      title: 'IT Services & Digital Agencies',
      sampleOrg: 'Featured in Demo: Nexora Digital (10 Employees)',
      orgId: 'org_nexora',
      icon: <Code2 className="h-5 w-5 text-pine" />,
      pipeline: 'New Enquiry → AI Qualified → Contacted → Proposal Sent → Won',
      workflow:
        'Captures website/app enquiries, automates 50% advance + 50% delivery milestone invoices, allocates React/Node/QA engineers by workload, and manages post-launch maintenance SLAs.',
    },
    {
      title: 'Management & Operations Consulting',
      sampleOrg: 'Featured in Demo: Kinetix Advisory (Enterprise)',
      orgId: 'org_kinetix',
      icon: <LineChart className="h-5 w-5 text-pine" />,
      pipeline: 'Discovery → Diagnostic Scope → Retainer Proposed → Won',
      workflow:
        'Tracks advisory retainers, NDA/compliance onboarding checklists, principal consultant allocation across client plants, and executive KPI reviews.',
    },
    {
      title: 'Creative, Marketing & B2B Service Teams',
      sampleOrg: 'Configurable Template',
      orgId: 'org_nexora',
      icon: <Briefcase className="h-5 w-5 text-pine" />,
      pipeline: 'Brief Received → Scope Review → Quote Sent → Approved',
      workflow:
        'Unifies campaign briefs, client asset collection checklists, recurring retainer invoicing, creative capacity planning, and structured CSAT surveys.',
    },
  ];

  return (
    <PublicLayout>
      <section className="border-b border-pine/10 bg-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <StatusBadge tone="teal">Multi-Industry SaaS Architecture</StatusBadge>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-pine sm:text-4xl">
            Built for multiple companies and industries—configured without custom code
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            FlowPilot AI isolates every company inside its own multi-tenant workspace while letting
            each business customize pipeline stages, onboarding checklists, and role permissions.
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          {industries.map((ind) => (
            <Card key={ind.title} className="flex flex-col justify-between p-6">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ivory">
                  {ind.icon}
                </div>
                <h2 className="mt-4 text-lg font-semibold text-pine">{ind.title}</h2>
                <div className="mt-1 text-xs font-medium text-teal-700">{ind.sampleOrg}</div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">{ind.workflow}</p>
                <div className="mt-4 rounded-lg border border-slate-200 bg-ivory/60 p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-muted">
                    Configured Pipeline
                  </div>
                  <div className="mt-1 text-xs font-medium text-pine">{ind.pipeline}</div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-6 w-full"
                onClick={() => launchTenant(ind.orgId)}
              >
                Inspect Live Tenant Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
};
