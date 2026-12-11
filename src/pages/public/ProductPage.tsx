import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  GitMerge,
  Lock,
  Play,
  Sliders,
  Users,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button, Card, StatusBadge } from '../../components/ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';

export const ProductPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuthenticated, switchOrganization, switchRole } = useAppStore();

  const enterDemo = () => {
    switchOrganization('org_nexora');
    switchRole('org_admin');
    setAuthenticated(true);
    navigate('/app/dashboard');
  };

  const workflowSteps = [
    {
      step: '1. Enquiry & Reply',
      title: 'Respond faster with AI drafts',
      benefit: 'Customer emails arrive in one shared inbox with a draft reply ready to review and send.',
    },
    {
      step: '2. Onboarding',
      title: 'Never re-type customer details',
      benefit: 'Converting a lead carries scope notes and creates your onboarding checklist automatically.',
    },
    {
      step: '3. Billing',
      title: 'Invoice on time',
      benefit: 'Issue advance and final milestone invoices without chasing accounting spreadsheets.',
    },
    {
      step: '4. Team Delivery',
      title: 'Assign the right people',
      benefit: 'Smart Team Assignment suggests staff with matching skills and open weekly hours.',
    },
    {
      step: '5. Support & Growth',
      title: 'Keep customers happy',
      benefit: 'Collect post-delivery feedback automatically and track support requests in one timeline.',
    },
  ];

  const modules = [
    {
      title: 'Revenue Leakage Radar',
      badge: 'Early Risk Alerts',
      desc: 'Automatically spots idle leads, stalled deals, overdue invoices, delayed onboarding, and at-risk projects—explaining what needs attention and taking you straight to the record.',
      icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
    },
    {
      title: 'Intelligent Handoff Engine',
      badge: 'No Duplicate Data Entry',
      desc: 'Keeps contact details, requirements, and history connected across Customer Enquiry → Client → Onboarding → Invoice → Project → Delivery → Feedback → Support.',
      icon: <GitMerge className="h-5 w-5 text-pine" />,
    },
    {
      title: 'AI Action Centre',
      badge: 'Review Before Sending',
      desc: 'Places simulated AI reply drafts, lead scores, and payment reminders in one queue so your team always edits and approves before anything goes out.',
      icon: <Bot className="h-5 w-5 text-pine" />,
    },
    {
      title: 'Smart Team Assignment',
      badge: 'Clear Reasoning',
      desc: 'Evaluates delivery staff by matching skills, open weekly capacity, and years of experience—showing why each person is recommended and letting managers override anytime.',
      icon: <Users className="h-5 w-5 text-pine" />,
    },
    {
      title: 'Adaptive Business Workflows',
      badge: 'Works Across Industries',
      desc: 'Each company sets up its own sales stages, onboarding checklists, and automatic business rules—supporting IT agencies, consultancies, and service firms alike.',
      icon: <Sliders className="h-5 w-5 text-pine" />,
    },
    {
      title: 'Secure Employee Access',
      badge: 'Role-Based Views',
      desc: 'Shows invoices, collected cash, and profit margins only to Company Admins and Finance staff, while sales and delivery teams focus on their daily work.',
      icon: <Lock className="h-5 w-5 text-pine" />,
    },
  ];

  return (
    <PublicLayout>
      <section className="border-b border-pine/10 bg-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <StatusBadge tone="teal">Product Overview</StatusBadge>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-pine sm:text-4xl">
            One connected Sales &amp; Business Management Platform
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-700">
            Replace disconnected spreadsheets, email threads, and task boards with one clear flow
            from customer enquiry to final payment, delivery, and support.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" onClick={() => navigate('/signup')}>
              Start Free Trial
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" onClick={enterDemo}>
              <Play className="h-4 w-4 fill-pine" />
              Explore Live Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Visual Business Workflow */}
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-pine">
              How your team works inside FlowPilot AI
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Every department sees the same customer story without asking colleagues for updates.
            </p>
          </div>

          <div className="mt-8 grid overflow-hidden rounded-xl border border-slate-200 bg-ivory/40 divide-y md:grid-cols-5 md:divide-y-0 md:divide-x divide-slate-200">
            {workflowSteps.map((ws) => (
              <div key={ws.step} className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-teal-700">{ws.step}</span>
                  <CheckCircle2 className="h-4 w-4 text-pine/60" aria-hidden="true" />
                </div>
                <h3 className="mt-2.5 text-sm font-semibold text-pine">{ws.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{ws.benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="bg-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-pine">
              Built-in capabilities that prevent dropped handoffs
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((m) => (
              <Card key={m.title} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ivory">
                    {m.icon}
                  </div>
                  <StatusBadge tone="neutral">{m.badge}</StatusBadge>
                </div>
                <h3 className="mt-4 text-base font-semibold text-pine">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{m.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
