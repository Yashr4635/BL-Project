import React, { useState } from 'react';
import { Building2, RotateCcw, ShieldCheck } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Button, Card, ModalDialog, StatusBadge } from '../../components/ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';
import { SUBSCRIPTION_PLANS } from '../../lib/calculations';
import { formatINR } from '../../lib/formatters';
import { getRoleDefinition } from '../../lib/permissions';

export const SettingsPage: React.FC = () => {
  const {
    db,
    activeOrg,
    orgEmployees,
    updateOrgPlan,
    switchOrganization,
    resetDemoWorkspace,
  } = useAppStore();

  const roleDef = getRoleDefinition(db.activeRole);
  const [superAdminOpen, setSuperAdminOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const totalPlatformMrr = db.organizations.reduce((sum, org) => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === org.planId);
    return sum + (plan?.priceMonthlyInr ?? 0);
  }, 0);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-pine">
              Company &amp; Plan Settings
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage your company details, subscription plan, and demo reset controls.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {roleDef.canManageSettings && (
              <Button variant="outline" size="sm" onClick={() => setSuperAdminOpen(true)}>
                <ShieldCheck className="h-3.5 w-3.5" />
                Platform Admin Overview
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={() => setResetConfirmOpen(true)}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Workspace
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="p-5 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-pine" aria-hidden="true" />
              <h2 className="text-base font-semibold text-pine">Company Profile</h2>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <dt className="text-slate-600">Company Name</dt>
                <dd className="font-semibold text-pine">{activeOrg.name}</dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <dt className="text-slate-600">Industry</dt>
                <dd className="text-pine">{activeOrg.industry}</dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <dt className="text-slate-600">Location</dt>
                <dd className="text-pine">{activeOrg.city}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Active Employees</dt>
                <dd className="font-semibold text-pine tabular-nums">
                  {orgEmployees.length} of {activeOrg.maxSeats} seats used
                </dd>
              </div>
            </dl>

            <details className="mt-4 rounded-lg border border-slate-200 bg-ivory/60 px-3 py-2 text-xs">
              <summary className="cursor-pointer font-medium text-slate-600 hover:text-pine">
                Technical details
              </summary>
              <div className="mt-2 flex justify-between text-slate-600">
                <span>Organization ID:</span>
                <span className="font-mono font-semibold text-pine">{activeOrg.id}</span>
              </div>
            </details>
          </Card>

          <Card className="p-5 lg:col-span-7">
            <h2 className="text-base font-semibold text-pine">
              Subscription Plan (Simulated Billing)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Plans enforce employee seat limits automatically.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const current = activeOrg.planId === plan.id;
                const exceedsSeats = orgEmployees.length > plan.maxEmployees;

                return (
                  <div
                    key={plan.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-xs ${
                      current ? 'border-pine bg-pine text-white' : 'border-slate-200 bg-ivory/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-semibold">{plan.name}</span>
                        {current && <StatusBadge tone="lime">Current</StatusBadge>}
                      </div>
                      <div className="mt-2 text-xl font-bold tabular-nums">
                        {formatINR(plan.priceMonthlyInr)}/mo
                      </div>
                      <div
                        className={`mt-1 text-xs ${
                          current ? 'text-white/80' : 'text-slate-600'
                        }`}
                      >
                        Up to {plan.maxEmployees} employees
                      </div>
                    </div>

                    {!current && (
                      <div className="mt-4">
                        {!roleDef.canManageSettings ? (
                          <span className="block text-xs text-slate-600">
                            Company Admin required
                          </span>
                        ) : exceedsSeats ? (
                          <div className="space-y-1.5">
                            <Button size="sm" variant="outline" className="w-full" disabled>
                              Switch to {plan.name}
                            </Button>
                            <p className="text-[11px] leading-snug text-amber-800">
                              Unavailable: {orgEmployees.length} active staff exceeds the{' '}
                              {plan.maxEmployees}-seat limit.
                            </p>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full"
                            onClick={() => updateOrgPlan(plan.id)}
                          >
                            Switch to {plan.name}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <Card className="border-amber-200 bg-amber-50/40 p-5">
          <h2 className="text-base font-semibold text-pine">Demo Data &amp; Reset</h2>
          <p className="mt-1 text-sm text-slate-700">
            Changes you make during a demo are saved locally in your browser. Restore the starting
            Nexora Digital walkthrough anytime using the button below.
          </p>
          <div className="mt-3">
            <Button variant="primary" size="sm" onClick={() => setResetConfirmOpen(true)}>
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Starting Demo State
            </Button>
          </div>
        </Card>
      </div>

      {/* Confirm Demo Reset */}
      <ModalDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Confirm Demo Workspace Reset"
        subtitle="Restores Nexora Digital and Kinetix Advisory to Step 1."
      >
        <div className="space-y-4 text-sm text-slate-600">
          <p>
            Are you sure you want to clear all saved browser edits and restore the initial
            ₹1,20,000 Crestline Interiors demonstration state?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setResetConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                resetDemoWorkspace();
                setResetConfirmOpen(false);
              }}
            >
              Restore Demo State
            </Button>
          </div>
        </div>
      </ModalDialog>

      {/* Platform Admin Preview Modal */}
      <ModalDialog
        open={superAdminOpen}
        onClose={() => setSuperAdminOpen(false)}
        title="Platform Admin — All Subscribing Companies"
        subtitle="Conceptual SaaS operator view across isolated company workspaces."
      >
        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-3 rounded-lg bg-ivory p-3.5">
            <div>
              <div className="text-xs text-slate-600">Monthly Recurring Revenue (MRR)</div>
              <div className="text-lg font-bold text-pine tabular-nums">
                {formatINR(totalPlatformMrr)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-600">Annual Recurring Revenue (ARR)</div>
              <div className="text-lg font-bold text-pine tabular-nums">
                {formatINR(totalPlatformMrr * 12)}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {db.organizations.map((org) => {
              const plan = SUBSCRIPTION_PLANS.find((p) => p.id === org.planId);
              return (
                <div
                  key={org.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-3"
                >
                  <div>
                    <div className="font-semibold text-pine">{org.name}</div>
                    <div className="text-xs text-slate-600">
                      {org.industry} · {plan?.name} ({formatINR(plan?.priceMonthlyInr ?? 0)}/mo)
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      switchOrganization(org.id);
                      setSuperAdminOpen(false);
                    }}
                  >
                    Open Company
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </ModalDialog>
    </AppShell>
  );
};
