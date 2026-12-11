import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Play } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button, Card, StatusBadge } from '../../components/ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';
import { SUBSCRIPTION_PLANS } from '../../lib/calculations';
import { formatINR } from '../../lib/formatters';
import { PlanId } from '../../types/domain';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('rohan@nexoradigital.in');
  const [password, setPassword] = useState('demo-workspace');
  const navigate = useNavigate();
  const { setAuthenticated, switchOrganization, switchRole, pushToast } = useAppStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    switchOrganization('org_nexora');
    switchRole('org_admin');
    setAuthenticated(true);
    pushToast('Signed in to Nexora Digital', 'Simulated authentication complete.');
    navigate('/app/dashboard');
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-16">
        <Card className="p-7">
          <StatusBadge tone="teal">Simulated Authentication</StatusBadge>
          <h1 className="mt-3 text-xl font-bold text-pine">Sign in to FlowPilot AI</h1>
          <p className="mt-1 text-xs text-slate-muted">
            Access your company workspace or jump directly into the Nexora Digital demo.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-pine">Work Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-pine"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-pine">Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-pine"
              />
            </label>
            <Button type="submit" className="w-full" variant="primary">
              Sign In to Workspace
            </Button>
          </form>

          <div className="mt-4 border-t border-slate-200 pt-4">
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => {
                switchOrganization('org_nexora');
                switchRole('org_admin');
                setAuthenticated(true);
                navigate('/app/dashboard');
              }}
            >
              <Play className="h-3.5 w-3.5 fill-pine" />
              1-Click Enter Nexora Digital Demo
            </Button>
          </div>

          <p className="mt-4 text-center text-xs text-slate-muted">
            New company?{' '}
            <Link to="/signup" className="font-semibold text-pine hover:underline">
              Create a trial workspace
            </Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
};

export const SignupPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialPlan = (searchParams.get('plan') as PlanId) || 'professional';
  const [planId, setPlanId] = useState<PlanId>(
    SUBSCRIPTION_PLANS.some((p) => p.id === initialPlan) ? initialPlan : 'professional'
  );
  const [companyName, setCompanyName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams({
      company: companyName || 'NovaEdge Solutions',
      owner: ownerName || 'Siddharth Kapoor',
      email: ownerEmail || 'founder@novaedge.in',
      plan: planId,
    });
    navigate(`/onboarding?${qs.toString()}`);
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-14">
        <Card className="p-7">
          <StatusBadge tone="lime">Simulated Trial Registration</StatusBadge>
          <h1 className="mt-3 text-xl font-bold text-pine">Create your FlowPilot AI workspace</h1>
          <p className="mt-1 text-xs text-slate-muted">
            Set up an isolated multi-tenant workspace and configure your industry workflow.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-pine">Company Name</span>
              <input
                type="text"
                required
                placeholder="e.g., NovaEdge Solutions"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-pine"
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-pine">Your Full Name</span>
                <input
                  type="text"
                  required
                  placeholder="e.g., Aditi Kulkarni"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-pine"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-pine">Work Email</span>
                <input
                  type="email"
                  required
                  placeholder="aditi@company.in"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-pine"
                />
              </label>
            </div>

            <div>
              <span className="text-xs font-medium text-pine">Selected Subscription Plan</span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {SUBSCRIPTION_PLANS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlanId(p.id)}
                    className={`rounded-lg border p-2.5 text-left text-xs ${
                      planId === p.id
                        ? 'border-pine bg-pine text-white'
                        : 'border-slate-200 bg-ivory/60 text-pine'
                    }`}
                  >
                    <div className="font-semibold">{p.name}</div>
                    <div className={planId === p.id ? 'text-lime-brand' : 'text-slate-muted'}>
                      {formatINR(p.priceMonthlyInr)}/mo
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full" variant="primary">
              Continue to Workspace Setup
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </Card>
      </div>
    </PublicLayout>
  );
};

const INDUSTRY_PRESETS: Record<string, string[]> = {
  'IT & Digital Agency': ['New Enquiry', 'AI Qualified', 'Contacted', 'Proposal Sent', 'Won', 'Lost'],
  'Management Consulting': ['Discovery', 'Diagnostic Scope', 'Retainer Proposed', 'Won', 'Lost'],
  'Creative & Marketing': ['Brief Received', 'Concept Review', 'Quote Sent', 'Won', 'Lost'],
  'B2B Professional Services': ['Lead Captured', 'Qualification', 'Proposal', 'Won', 'Lost'],
};

export const OnboardingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const companyName = searchParams.get('company') || 'NovaEdge Solutions';
  const ownerName = searchParams.get('owner') || 'Aditi Kulkarni';
  const ownerEmail = searchParams.get('email') || 'aditi@novaedge.in';
  const planId = (searchParams.get('plan') as PlanId) || 'professional';

  const [industry, setIndustry] = useState('IT & Digital Agency');
  const [city, setCity] = useState('Mumbai');
  const { createWorkspaceFromOnboarding } = useAppStore();
  const navigate = useNavigate();

  const stages = INDUSTRY_PRESETS[industry] ?? INDUSTRY_PRESETS['IT & Digital Agency'];

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    createWorkspaceFromOnboarding({
      companyName,
      industry,
      city,
      planId,
      pipelineStages: stages,
      ownerName,
      ownerEmail,
    });
    navigate('/app/dashboard');
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-xl px-4 py-14">
        <Card className="p-7">
          <StatusBadge tone="teal">Adaptive Workspace Configuration</StatusBadge>
          <h1 className="mt-3 text-xl font-bold text-pine">
            Configure {companyName}
          </h1>
          <p className="mt-1 text-xs text-slate-muted">
            FlowPilot AI adapts pipeline stages and onboarding checklists to your industry.
          </p>

          <form onSubmit={handleLaunch} className="mt-5 space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-pine">Industry Template</span>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-pine"
                >
                  {Object.keys(INDUSTRY_PRESETS).map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-pine">Headquarters City</span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-pine"
                />
              </label>
            </div>

            <div className="rounded-xl border border-slate-200 bg-ivory/60 p-4">
              <div className="text-xs font-semibold text-pine">
                Configured Sales Pipeline Stages
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {stages.map((st, idx) => (
                  <span
                    key={st}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-pine"
                  >
                    <span className="text-[10px] text-slate-muted">{idx + 1}.</span>
                    {st}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                Ready to provision multi-tenant workspace
              </div>
              <p className="mt-1">
                Includes an initial sample enquiry so you can test lead scoring, onboarding, and
                invoicing immediately. You can also switch back to Nexora Digital anytime from the
                sidebar.
              </p>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full">
              Launch {companyName} Workspace
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </Card>
      </div>
    </PublicLayout>
  );
};
