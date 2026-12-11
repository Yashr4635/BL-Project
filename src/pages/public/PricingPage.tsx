import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Minus } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button, Card, StatusBadge } from '../../components/ui/Primitives';
import { SUBSCRIPTION_PLANS } from '../../lib/calculations';
import { formatINR } from '../../lib/formatters';
import { RoiCalculator } from '../../components/domain/RoiCalculator';

const COMPARISON_ROWS = [
  { label: 'Employee Limit', starter: 'Up to 3', pro: 'Up to 10', ent: 'Up to 50' },
  { label: 'Centralized Lead Management', starter: true, pro: true, ent: true },
  { label: 'Basic Client Management & Reminders', starter: true, pro: true, ent: true },
  { label: 'AI Communication Assistant', starter: false, pro: true, ent: true },
  { label: 'Client Onboarding Checklists', starter: false, pro: true, ent: true },
  { label: 'Invoices, Payments & Accounting', starter: false, pro: true, ent: true },
  { label: 'Project Delivery & Smart Allocation', starter: false, pro: true, ent: true },
  { label: 'Customer Support & Feedback', starter: false, pro: true, ent: true },
  { label: 'Custom Industry Workflow Templates', starter: false, pro: false, ent: true },
  { label: 'Granular Team Permissions & Forecasting', starter: false, pro: false, ent: true },
  { label: 'Priority Support', starter: false, pro: false, ent: true },
];

export const PricingPage: React.FC = () => {
  const navigate = useNavigate();

  const renderCell = (val: boolean | string) => {
    if (typeof val === 'string') return <span className="font-semibold text-pine">{val}</span>;
    return val ? (
      <Check className="mx-auto h-4 w-4 text-emerald-700" />
    ) : (
      <Minus className="mx-auto h-4 w-4 text-slate-300" />
    );
  };

  return (
    <PublicLayout>
      <section className="border-b border-pine/10 bg-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <StatusBadge tone="teal">Proposed SaaS Membership Tiers</StatusBadge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-pine sm:text-4xl">
            Predictable monthly plans scaled to your team
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
            Select a plan to simulate workspace registration, or explore the pre-seeded Nexora
            Digital organization running on the Professional tier (₹2,999/month).
          </p>

          <div className="mt-10 grid gap-6 text-left lg:grid-cols-3">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <Card
                key={plan.id}
                className={`flex flex-col justify-between p-6 ${
                  plan.highlighted ? 'border-2 border-pine shadow-lg' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-pine">{plan.name}</h2>
                    {plan.highlighted && <StatusBadge tone="lime">Recommended</StatusBadge>}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-pine tabular-nums">
                      {formatINR(plan.priceMonthlyInr)}
                    </span>
                    <span className="text-xs text-slate-muted">/ month</span>
                  </div>
                  <div className="mt-2 rounded-md bg-ivory px-2.5 py-1.5 text-xs font-medium text-pine">
                    Automation: {plan.automationLevel}
                  </div>
                  <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  className="mt-7 w-full"
                  variant={plan.highlighted ? 'primary' : 'outline'}
                  onClick={() => navigate(`/signup?plan=${plan.id}`)}
                >
                  Select {plan.name} Plan
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-pine">Detailed Feature Comparison</h2>
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-ivory">
                <tr>
                  <th className="px-4 py-3 font-semibold text-pine">Capability</th>
                  <th className="px-4 py-3 text-center font-semibold text-pine">Starter (₹999)</th>
                  <th className="px-4 py-3 text-center font-semibold text-pine">Professional (₹2,999)</th>
                  <th className="px-4 py-3 text-center font-semibold text-pine">Enterprise (₹9,999)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-ivory/40">
                    <td className="px-4 py-3 font-medium text-pine">{row.label}</td>
                    <td className="px-4 py-3 text-center">{renderCell(row.starter)}</td>
                    <td className="px-4 py-3 text-center bg-ivory/30">{renderCell(row.pro)}</td>
                    <td className="px-4 py-3 text-center">{renderCell(row.ent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="bg-ivory py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RoiCalculator />
        </div>
      </section>
    </PublicLayout>
  );
};
