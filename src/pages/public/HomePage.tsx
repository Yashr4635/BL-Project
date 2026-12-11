import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  Check,
  ChevronDown,
  FolderKanban,
  GitMerge,
  Layers,
  Play,
  ReceiptIndianRupee,
  Sliders,
  Users,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button, Card, StatusBadge } from '../../components/ui/Primitives';
import { RoiCalculator } from '../../components/domain/RoiCalculator';
import { SUBSCRIPTION_PLANS } from '../../lib/calculations';
import { formatINR } from '../../lib/formatters';
import { useAppStore } from '../../store/AppStoreContext';

const PREVIEW_STEPS = [
  {
    id: 'lead',
    step: '01',
    label: 'Lead Captured & AI Scored',
    title: 'Crestline Interiors — Website Development',
    metric: '₹1,20,000 · Score 94/100',
    detail: 'Inbound website enquiry qualified automatically; AI drafted a milestone reply for human approval.',
  },
  {
    id: 'handoff',
    step: '02',
    label: 'Client Onboarding & Advance Invoice',
    title: 'Requirements Transferred Without Re-Entry',
    metric: '₹60,000 Advance Issued',
    detail: 'Legal agreement, sitemap brief, and 50% advance invoice link directly back to the original enquiry.',
  },
  {
    id: 'delivery',
    step: '03',
    label: 'Smart Allocation & Final Settlement',
    title: 'Priya Sharma & Arjun Menon (Skill + Capacity Fit)',
    metric: 'Delivered → ₹60,000 Balance + CSAT',
    detail: 'Staff recommended by skill and open weekly hours; delivery triggers balance billing and feedback.',
  },
];

const FAQS = [
  {
    q: 'How is FlowPilot AI different from a standard CRM?',
    a: 'Traditional CRMs stop once a deal is marked Won. FlowPilot AI carries the exact customer context through onboarding checklists, milestone invoicing, smart employee allocation, delivery tracking, post-delivery feedback, and support tickets.',
  },
  {
    q: 'Does FlowPilot AI send emails or assign staff without human approval?',
    a: 'No. The AI Action Centre and Smart Workforce Allocation operate on a human-in-the-loop model. Teams review, edit, approve, or override recommendations before actions are executed.',
  },
  {
    q: 'Can companies from different industries configure their own workflows?',
    a: 'Yes. Each tenant workspace configures its own pipeline stages, onboarding checklists, departments, roles, and automation rules. The live demo includes both an IT/Digital Agency (Nexora Digital) and a Management Consultancy (Kinetix Advisory).',
  },
  {
    q: 'What is simulated in this demonstration prototype?',
    a: 'AI scoring, email drafting/sending, payment settlement, and workspace persistence run locally using deterministic rules and LocalStorage so the product can be demonstrated reliably without external API keys.',
  },
];

const RevealBlock: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const HomePage: React.FC = () => {
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewPaused, setPreviewPaused] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthenticated, switchOrganization, switchRole } = useAppStore();

  useEffect(() => {
    if (previewPaused) return;
    const timer = window.setInterval(() => {
      setPreviewIdx((prev) => (prev + 1) % PREVIEW_STEPS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [previewPaused]);

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  const enterLiveDemo = () => {
    switchOrganization('org_nexora');
    switchRole('org_admin');
    setAuthenticated(true);
    navigate('/app/dashboard');
  };

  const activePreview = PREVIEW_STEPS[previewIdx];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="border-b border-pine/10 bg-ivory py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="animate-fp-hero lg:col-span-6">
            <StatusBadge tone="teal">Every lead. Every handoff. Nothing falls through.</StatusBadge>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-pine sm:text-5xl sm:leading-[1.12]">
              Run your entire sales process in one place.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg">
              Manage customer enquiries, AI-assisted replies, payments, projects and support without
              switching between multiple applications.
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
              Built for agencies, consultancies, and service businesses that want every lead,
              handoff, and invoice connected from first conversation to final delivery.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" variant="primary" onClick={() => navigate('/signup')}>
                Start Free Trial
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="secondary" onClick={enterLiveDemo}>
                <Play className="h-4 w-4 fill-pine" />
                Explore Live Demo
              </Button>
            </div>
            <p className="mt-4 text-xs text-slate-muted">
              Plans starting at ₹999/month · Interactive demo pre-loaded with Nexora Digital (₹1,20,000 walkthrough)
            </p>
          </div>

          {/* Interactive Product Preview */}
          <div
            className="animate-fp-hero-delayed lg:col-span-6"
            onMouseEnter={() => setPreviewPaused(true)}
            onMouseLeave={() => setPreviewPaused(false)}
          >
            <Card className="overflow-hidden border-pine/20 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-200 bg-pine px-4 py-3 text-white">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span className="h-2.5 w-2.5 rounded-full bg-lime-brand" />
                  <span>Nexora Digital — Live Handoff Preview</span>
                </div>
                <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] text-lime-brand">
                  Professional Plan
                </span>
              </div>

              <div className="p-5">
                <div className="grid grid-cols-3 gap-2">
                  {PREVIEW_STEPS.map((s, idx) => {
                    const active = previewIdx === idx;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setPreviewIdx(idx)}
                        className={`relative overflow-hidden rounded-lg border px-3 py-2 text-left transition-colors duration-200 ${
                          active
                            ? 'border-pine bg-pine text-white'
                            : 'border-slate-200 bg-ivory/60 text-pine hover:border-pine/40'
                        }`}
                      >
                        <div
                          className={`text-[10px] font-semibold uppercase ${
                            active ? 'text-lime-brand' : 'text-slate-muted'
                          }`}
                        >
                          Stage {s.step}
                        </div>
                        <div className="mt-0.5 truncate text-xs font-medium">{s.label}</div>
                        {active && !previewPaused && (
                          <span
                            key={`prog-${previewIdx}`}
                            className="animate-fp-progress absolute bottom-0 left-0 h-0.5 w-full bg-lime-brand"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div
                  key={activePreview.id}
                  className="animate-fp-fade-slide mt-4 rounded-xl border border-slate-200 bg-ivory/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-muted">
                      {activePreview.label}
                    </span>
                    <StatusBadge tone="lime">{activePreview.metric}</StatusBadge>
                  </div>
                  <h2 className="mt-2 text-base font-semibold text-pine">{activePreview.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {activePreview.detail}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-muted">
                    Connected Chain: Lead → Client → Invoice → Project → CSAT
                  </span>
                  <button
                    type="button"
                    onClick={enterLiveDemo}
                    className="inline-flex items-center gap-1 font-semibold text-pine hover:underline"
                  >
                    Open Full Workspace <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Problem Comparison */}
      <section className="border-b border-slate-200 bg-white py-16">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              The Operational Gap
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-pine sm:text-3xl">
              Why disconnected tools quietly leak revenue
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              When leads sit in spreadsheets, emails live in personal inboxes, invoices wait in
              accounting software, and projects run in separate task boards, every handoff breaks.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Card className="border-red-200/80 bg-red-50/30 p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-red-800">
                Fragmented Tool Stack
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                {[
                  'Missed enquiries & slow first responses across personal email threads',
                  'Sales, finance, and delivery re-entering the same client details manually',
                  'Delayed advance/final invoices and unmonitored overdue balances',
                  'Guesswork project staffing without live workload or skill visibility',
                  'Zero unified view linking pipeline conversion to delivery profit',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="border-pine/20 bg-pine p-6 text-white">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-lime-brand">
                The FlowPilot AI Operating Model
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/90">
                {[
                  'Centralized lead capture with AI qualification and human-reviewed reply drafts',
                  'Intelligent Handoff Engine preserving requirements from Lead through Support',
                  'Milestone invoicing tied directly to onboarding and project delivery events',
                  'Explainable Smart Workforce Allocation based on skills & open weekly hours',
                  'Revenue Leakage Radar highlighting stalled deals, overdue cash, and delivery risks',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-lime-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </RevealBlock>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-b border-slate-200 bg-ivory py-16">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              End-to-End Lifecycle
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-pine sm:text-3xl">
              One continuous thread from first enquiry to retention
            </h2>
          </div>

          <div className="relative mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {/* Subtle horizontal connected data-flow indicator */}
            <div className="relative h-0.5 w-full overflow-hidden bg-slate-100" aria-hidden="true">
              <div className="animate-fp-flow-beam h-full w-1/3 bg-gradient-to-r from-transparent via-teal-brand to-lime-brand" />
            </div>
            <div className="grid divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {[
              {
                step: '01',
                title: 'Capture & Qualify',
                desc: 'Incoming enquiries are scored by simulated AI and paired with editable reply drafts.',
                icon: <Bot className="h-4 w-4" />,
              },
              {
                step: '02',
                title: 'Onboard & Invoice',
                desc: 'Converting a lead auto-generates onboarding checklists and advance milestone invoices.',
                icon: <ReceiptIndianRupee className="h-4 w-4" />,
              },
              {
                step: '03',
                title: 'Allocate & Deliver',
                desc: 'Smart Workforce Allocation recommends best-fit staff; delivery triggers balance billing.',
                icon: <FolderKanban className="h-4 w-4" />,
              },
              {
                step: '04',
                title: 'Support & Optimize',
                desc: 'Automated CSAT feedback, SLA-tracked maintenance tickets, and unified BI reporting.',
                icon: <Building2 className="h-4 w-4" />,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="group p-6 transition-colors duration-200 hover:bg-ivory/60"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-teal-700 tabular-nums">{item.step}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ivory text-pine transition-colors duration-200 group-hover:bg-pine group-hover:text-lime-brand">
                    {item.icon}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-pine">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
            </div>
          </div>
        </RevealBlock>
      </section>

      {/* 5 Signature Features */}
      <section className="border-b border-slate-200 bg-white py-16">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Signature Capabilities
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-pine sm:text-3xl">
                Five capabilities built to stop revenue leakage
              </h2>
            </div>
            <Link to="/product" className="text-sm font-semibold text-pine hover:underline">
              Explore full product architecture →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'Revenue Leakage Radar',
                desc: 'Flags idle leads, stalled deals, overdue invoices, stalled onboarding, and at-risk projects with financial exposure and direct drill-down links.',
                icon: <AlertTriangle className="h-4 w-4 text-amber-600" />,
              },
              {
                title: 'Intelligent Handoff Engine',
                desc: 'Transfers requirements, contacts, and history automatically across Lead → Client → Invoice → Project → Support.',
                icon: <GitMerge className="h-4 w-4 text-pine" />,
              },
              {
                title: 'AI Action Centre',
                desc: 'Review before sending: approve, edit, or dismiss AI-drafted customer replies and payment reminders in one place.',
                icon: <Bot className="h-4 w-4 text-pine" />,
              },
              {
                title: 'Smart Team Assignment',
                desc: 'Ranks delivery staff by matching skills, open weekly hours, and experience with clear reasons and manager override.',
                icon: <Users className="h-4 w-4 text-pine" />,
              },
              {
                title: 'Adaptive Business Workflows',
                desc: 'Let each company customize its own sales stages, onboarding checklists, and automatic business rules.',
                icon: <Sliders className="h-4 w-4 text-pine" />,
              },
              {
                title: 'Secure Employee Access',
                desc: 'Keep invoices, collected cash, and profit reports visible only to Company Admins and Finance staff.',
                icon: <Layers className="h-4 w-4 text-pine" />,
              },
            ].map((feat) => (
              <Card
                key={feat.title}
                className="p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-pine/35"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-ivory">
                  {feat.icon}
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-pine">{feat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
              </Card>
            ))}
          </div>
        </RevealBlock>
      </section>

      {/* ROI Calculator */}
      <section id="resources" className="border-b border-slate-200 bg-ivory py-16">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Commercial Value Model
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-pine sm:text-3xl">
              Estimate reclaimed operational capacity
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Model how eliminating manual status chasing and duplicate handoff entry affects team
              capacity across your organization.
            </p>
          </div>
          <RoiCalculator />
        </RevealBlock>
      </section>

      {/* Pricing Preview */}
      <section className="border-b border-slate-200 bg-white py-16">
        <RevealBlock className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Transparent SaaS Plans
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-pine sm:text-3xl">
                Consistent monthly pricing for growing teams
              </h2>
            </div>
            <Link to="/pricing" className="text-sm font-semibold text-pine hover:underline">
              Compare full plan matrix →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <Card
                key={plan.id}
                className={`flex flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-0.5 ${
                  plan.highlighted ? 'border-2 border-pine ring-1 ring-pine/10' : 'hover:border-pine/35'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-pine">{plan.name}</h3>
                    {plan.highlighted && <StatusBadge tone="lime">Most Popular</StatusBadge>}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-pine tabular-nums">
                      {formatINR(plan.priceMonthlyInr)}
                    </span>
                    <span className="text-xs text-slate-muted">/ month</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">{plan.tagline}</p>
                  <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                    {plan.features.slice(0, 6).map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Button
                  className="mt-6 w-full"
                  variant={plan.highlighted ? 'primary' : 'outline'}
                  onClick={() => navigate(`/signup?plan=${plan.id}`)}
                >
                  Choose {plan.name}
                </Button>
              </Card>
            ))}
          </div>
        </RevealBlock>
      </section>

      {/* FAQ + Final CTA */}
      <section className="bg-ivory py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold tracking-tight text-pine">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <Card key={faq.q} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-pine"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="animate-fp-fade-slide border-t border-slate-100 px-5 py-3.5 text-xs leading-relaxed text-slate-600">
                      {faq.a}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          <div className="mt-14 rounded-2xl bg-pine p-8 text-center text-white sm:p-10">
            <h2 className="text-2xl font-bold tracking-tight">
              Experience the complete ₹1,20,000 lead-to-delivery flow live
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-white/80">
              Jump straight into the preconfigured Nexora Digital workspace—no registration
              required—or start a simulated trial workspace for your own industry.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button size="lg" variant="secondary" onClick={enterLiveDemo}>
                <Play className="h-4 w-4 fill-pine" />
                Explore Live Demo
              </Button>
              <Button
                size="lg"
                variant="outlineDark"
                onClick={() => navigate('/signup')}
              >
                Start Free Trial
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
