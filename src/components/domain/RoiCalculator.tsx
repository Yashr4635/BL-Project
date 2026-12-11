import React, { useState } from 'react';
import { Calculator } from 'lucide-react';
import { computeRoiProjection, SUBSCRIPTION_PLANS } from '../../lib/calculations';
import { formatINR, formatNumberIN } from '../../lib/formatters';
import { PlanId } from '../../types/domain';
import { Card, StatusBadge } from '../ui/Primitives';

export const RoiCalculator: React.FC = () => {
  const [employees, setEmployees] = useState(10);
  const [hoursSavedPerDay, setHoursSavedPerDay] = useState(1);
  const [workingDaysPerMonth, setWorkingDaysPerMonth] = useState(22);
  const [hourlyCostInr, setHourlyCostInr] = useState(250);
  const [planId, setPlanId] = useState<PlanId>('professional');

  const selectedPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === planId) ?? SUBSCRIPTION_PLANS[1];

  const result = computeRoiProjection({
    employees,
    hoursSavedPerDay,
    workingDaysPerMonth,
    hourlyCostInr,
    monthlySubscriptionInr: selectedPlan.priceMonthlyInr,
  });

  return (
    <Card className="overflow-hidden border-pine/15">
      <div className="grid lg:grid-cols-12">
        <div className="space-y-5 p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pine text-lime-brand">
                <Calculator className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-pine">
                  Interactive Productivity &amp; ROI Estimator
                </h3>
                <p className="text-xs text-slate-muted">
                  Adjust operational inputs to model capacity reclaimed from manual handoffs.
                </p>
              </div>
            </div>
            <StatusBadge tone="teal">Illustrative Assumptions</StatusBadge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <div className="flex justify-between text-xs font-medium text-pine">
                <span>Team Size (Employees)</span>
                <span className="tabular-nums font-semibold">{employees}</span>
              </div>
              <input
                type="range"
                min={1}
                max={50}
                value={employees}
                onChange={(e) => setEmployees(Number(e.target.value))}
                className="mt-2 w-full accent-pine"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs font-medium text-pine">
                <span>Hours Saved / Employee / Day</span>
                <span className="tabular-nums font-semibold">{hoursSavedPerDay} hr</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.5}
                value={hoursSavedPerDay}
                onChange={(e) => setHoursSavedPerDay(Number(e.target.value))}
                className="mt-2 w-full accent-pine"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-pine">Working Days / Month</span>
              <input
                type="number"
                min={1}
                max={31}
                value={workingDaysPerMonth}
                onChange={(e) => setWorkingDaysPerMonth(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-pine tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-pine">Est. Employee Hourly Cost (₹)</span>
              <input
                type="number"
                min={50}
                step={25}
                value={hourlyCostInr}
                onChange={(e) => setHourlyCostInr(Math.max(50, Number(e.target.value) || 50))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-pine tabular-nums"
              />
            </label>
          </div>

          <div>
            <span className="block text-xs font-medium text-pine">FlowPilot AI Plan</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const active = plan.id === planId;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setPlanId(plan.id)}
                    className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-pine bg-pine text-white'
                        : 'border-slate-200 bg-ivory/60 text-pine hover:border-pine/40'
                    }`}
                  >
                    <div className="font-semibold">{plan.name}</div>
                    <div className={`tabular-nums ${active ? 'text-lime-brand' : 'text-slate-muted'}`}>
                      {formatINR(plan.priceMonthlyInr)}/mo
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between bg-pine p-6 text-white sm:p-8 lg:col-span-5">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-teal-brand">
              Illustrative Monthly Projection
            </div>
            <div className="mt-4 space-y-4">
              <div className="border-b border-white/10 pb-3">
                <div className="text-xs text-white/70">Monthly Productivity Capacity Reclaimed</div>
                <div className="mt-1 text-2xl font-semibold text-white tabular-nums">
                  {formatNumberIN(result.monthlyHoursSaved)} hours
                </div>
              </div>
              <div className="border-b border-white/10 pb-3">
                <div className="text-xs text-white/70">Estimated Monthly Productivity Value</div>
                <div className="mt-1 text-2xl font-semibold text-white tabular-nums">
                  {formatINR(result.monthlyProductivityValueInr)}
                </div>
              </div>
              <div className="border-b border-white/10 pb-3">
                <div className="text-xs text-white/70">
                  Potential Net Monthly Benefit (after {formatINR(selectedPlan.priceMonthlyInr)} plan)
                </div>
                <div className="mt-1 text-3xl font-bold text-lime-brand tabular-nums">
                  {formatINR(result.netMonthlyBenefitInr)}
                </div>
              </div>
              <div>
                <div className="text-xs text-white/70">Potential Annual Benefit (before additional costs)</div>
                <div className="mt-1 text-xl font-semibold text-white tabular-nums">
                  {formatINR(result.annualBenefitInr)}
                </div>
              </div>
            </div>
          </div>

          <p className="mt-6 rounded-lg border border-white/15 bg-white/5 p-3 text-[11px] leading-relaxed text-white/75">
            Disclaimer: Figures represent hypothetical productivity capacity based on user-entered
            assumptions ({employees} staff × {hoursSavedPerDay}h × {workingDaysPerMonth} days ×{' '}
            {formatINR(hourlyCostInr)}/hr), not guaranteed cash savings or audited customer results.
          </p>
        </div>
      </div>
    </Card>
  );
};
