import React, { useState } from 'react';
import { Shield, Users } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Card, StatusBadge } from '../../components/ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';
import { INTERACTIVE_SWITCH_ROLES, ROLE_DEFINITIONS } from '../../lib/permissions';

export const TeamPage: React.FC = () => {
  const { db, activeOrg, orgEmployees, switchRole } = useAppStore();
  const [deptFilter, setDeptFilter] = useState('All');

  const filtered = orgEmployees.filter(
    (e) => deptFilter === 'All' || e.department === deptFilter
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-pine">
              Team, Workload &amp; Role Governance
            </h1>
            <p className="mt-0.5 text-xs text-slate-muted">
              {activeOrg.name} uses {orgEmployees.length} of {activeOrg.maxSeats} seats on the{' '}
              <span className="capitalize font-semibold text-pine">{activeOrg.planId}</span> plan.
            </p>
          </div>

          <select
            aria-label="Filter employees by department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-pine"
          >
            <option value="All">All Departments</option>
            {['Leadership', 'Sales', 'Finance', 'Delivery', 'Support'].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-ivory/80 text-[11px] uppercase tracking-wide text-slate-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Department &amp; Role</th>
                  <th className="px-4 py-3 font-semibold">Skills</th>
                  <th className="px-4 py-3 font-semibold">Weekly Workload</th>
                  <th className="px-4 py-3 text-right font-semibold">Experience</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((emp) => {
                  const pct = Math.round((emp.assignedHours / emp.weeklyCapacityHours) * 100);
                  return (
                    <tr key={emp.id} className="hover:bg-ivory/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pine text-[11px] font-semibold text-lime-brand">
                            {emp.avatarInitials}
                          </span>
                          <div>
                            <div className="font-semibold text-pine">{emp.name}</div>
                            <div className="text-[11px] text-slate-muted">{emp.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-pine">{emp.roleTitle}</div>
                        <div className="text-[11px] text-slate-muted">{emp.department}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {emp.skills.slice(0, 3).map((s) => (
                            <StatusBadge key={s}>{s}</StatusBadge>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 w-48">
                        <div className="flex justify-between text-[11px] tabular-nums">
                          <span>
                            {emp.assignedHours}h / {emp.weeklyCapacityHours}h
                          </span>
                          <span className="font-semibold text-pine">{pct}%</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              pct >= 85 ? 'bg-amber-500' : 'bg-pine'
                            }`}
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                        {emp.experienceYears} yrs
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Interactive Role Matrix */}
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-pine" />
            <h2 className="text-sm font-semibold text-pine">
              Role-Based Access Control (Interactive Demo Switcher)
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-muted">
            Click any role below to preview its workspace visibility. In production, authorization is
            enforced server-side per Organization ID.
          </p>

          <div className="mt-4 grid gap-3 md:grid-cols-3 lg:grid-cols-5">
            {INTERACTIVE_SWITCH_ROLES.map((rId) => {
              const def = ROLE_DEFINITIONS[rId];
              const active = db.activeRole === rId;
              return (
                <button
                  key={rId}
                  type="button"
                  onClick={() => switchRole(rId)}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-pine bg-pine text-white'
                      : 'border-slate-200 bg-ivory/50 text-pine hover:border-pine/40'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <Users className="h-3.5 w-3.5 opacity-75" />
                      {active && <StatusBadge tone="lime">Active</StatusBadge>}
                    </div>
                    <div className="mt-2 text-xs font-semibold">{def.label}</div>
                    <p
                      className={`mt-1 text-[11px] leading-relaxed ${
                        active ? 'text-white/75' : 'text-slate-muted'
                      }`}
                    >
                      {def.description}
                    </p>
                  </div>
                  <div
                    className={`mt-3 border-t pt-2 text-[11px] font-medium ${
                      active ? 'border-white/15 text-lime-brand' : 'border-slate-200 text-pine'
                    }`}
                  >
                    Finance Access: {def.canViewFinance ? 'Authorized' : 'Restricted'}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    </AppShell>
  );
};
