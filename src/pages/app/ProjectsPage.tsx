import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  FolderKanban,
  ReceiptIndianRupee,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import {
  Button,
  Card,
  EmptyState,
  ModalDialog,
  StatusBadge,
  toneForStatus,
} from '../../components/ui/Primitives';
import { ActivityTimeline } from '../../components/domain/ActivityTimeline';
import { LifecycleStepper } from '../../components/domain/LifecycleStepper';
import { useAppStore } from '../../store/AppStoreContext';
import { recommendEmployeesForProject } from '../../lib/aiEngine';
import { formatDateShort, formatINR } from '../../lib/formatters';
import { getRoleDefinition } from '../../lib/permissions';

export const ProjectsPage: React.FC = () => {
  const {
    db,
    orgProjects,
    orgClients,
    orgEmployees,
    orgAssignments,
    orgTasks,
    orgInvoices,
    orgActivities,
    assignEmployeeToProject,
    toggleProjectTask,
    updateProjectProgress,
    markProjectDelivered,
    generateInvoice,
  } = useAppStore();

  const navigate = useNavigate();
  const roleDef = getRoleDefinition(db.activeRole);
  const [selectedProjId, setSelectedProjId] = useState<string>(orgProjects[0]?.id ?? '');
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [overrideEmpId, setOverrideEmpId] = useState(orgEmployees[0]?.id ?? '');
  const [overrideHours, setOverrideHours] = useState('16');

  useEffect(() => {
    if (!orgProjects.some((p) => p.id === selectedProjId)) {
      setSelectedProjId(orgProjects[0]?.id ?? '');
    }
  }, [orgProjects, selectedProjId]);

  const activeProject = orgProjects.find((p) => p.id === selectedProjId) ?? null;
  const activeClient = activeProject
    ? orgClients.find((c) => c.id === activeProject.clientId)
    : undefined;

  const projectAssignments = useMemo(
    () => orgAssignments.filter((a) => a.projectId === activeProject?.id),
    [orgAssignments, activeProject?.id]
  );

  const projectTasks = useMemo(
    () => orgTasks.filter((t) => t.projectId === activeProject?.id),
    [orgTasks, activeProject?.id]
  );

  const projectInvoices = useMemo(
    () =>
      orgInvoices.filter(
        (i) => i.projectId === activeProject?.id || i.clientId === activeProject?.clientId
      ),
    [orgInvoices, activeProject?.id, activeProject?.clientId]
  );

  const alreadyInvoicedForClient = projectInvoices.reduce((s, i) => s + i.totalAmount, 0);
  const remainingBillable = activeProject
    ? Math.max(0, activeProject.budgetInr - alreadyInvoicedForClient)
    : 0;

  const recommendations = useMemo(() => {
    if (!activeProject) return [];
    const assignedIds = new Set(projectAssignments.map((a) => a.employeeId));
    return recommendEmployeesForProject(activeProject, orgEmployees).filter(
      (rec) => !assignedIds.has(rec.employee.id)
    );
  }, [activeProject, orgEmployees, projectAssignments]);

  const projectEvents = useMemo(() => {
    if (!activeProject) return [];
    return orgActivities.filter(
      (a) =>
        a.projectId === activeProject.id ||
        a.clientId === activeProject.clientId ||
        (activeProject.sourceLeadId && a.rootLeadId === activeProject.sourceLeadId)
    );
  }, [orgActivities, activeProject]);

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-pine">
            Projects &amp; Smart Team Assignment
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Assign the right employees using clear skill and availability scores, track milestones, and trigger final invoices on delivery.
          </p>
        </div>

        {orgProjects.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="h-5 w-5" />}
            title="No projects active"
            description="Hand off a client from the Clients & Onboarding module to create a project."
            action={
              <Button size="sm" onClick={() => navigate('/app/clients')}>
                Open Clients &amp; Onboarding
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Project List */}
            <Card className="divide-y divide-slate-100 overflow-hidden lg:col-span-4">
              <div className="bg-ivory/70 px-4 py-3 text-xs font-semibold text-pine">
                Projects ({orgProjects.length})
              </div>
              <div className="divide-y divide-slate-100">
                {orgProjects.map((proj) => {
                  const client = orgClients.find((c) => c.id === proj.clientId);
                  const active = proj.id === activeProject?.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setSelectedProjId(proj.id)}
                      className={`w-full px-4 py-3.5 text-left transition-colors ${
                        active ? 'bg-pine text-white' : 'hover:bg-ivory/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold">{proj.name}</span>
                        <StatusBadge tone={active ? 'lime' : toneForStatus(proj.status)}>
                          {proj.status}
                        </StatusBadge>
                      </div>
                      <div
                        className={`mt-1 flex items-center justify-between text-[11px] ${
                          active ? 'text-white/75' : 'text-slate-muted'
                        }`}
                      >
                        <span>{client?.companyName ?? 'Client'}</span>
                        <span className="tabular-nums">{proj.progressPct}%</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Active Project Details */}
            {activeProject && (
              <div className="space-y-5 lg:col-span-8">
                <Card className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-pine">{activeProject.name}</h2>
                        <StatusBadge tone={toneForStatus(activeProject.status)}>
                          {activeProject.status}
                        </StatusBadge>
                        <StatusBadge tone="neutral">{activeProject.priority} Priority</StatusBadge>
                      </div>
                      <div className="mt-1 text-xs text-slate-muted">
                        Client: <strong className="text-pine">{activeClient?.companyName}</strong> ·
                        Deadline: {formatDateShort(activeProject.deadline)} · Budget:{' '}
                        <span className="font-semibold text-pine tabular-nums">
                          {formatINR(activeProject.budgetInr)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {activeProject.status !== 'Delivered' ? (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => markProjectDelivered(activeProject.id)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Project Delivered
                        </Button>
                      ) : (
                        roleDef.canManageInvoices &&
                        remainingBillable > 0 && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              generateInvoice({
                                clientId: activeProject.clientId,
                                projectId: activeProject.id,
                                title: `${activeProject.name} — Final Delivery Settlement`,
                                type: 'final',
                                amount: remainingBillable,
                                dueDate: '2026-12-28',
                              })
                            }
                          >
                            <ReceiptIndianRupee className="h-3.5 w-3.5" />
                            Generate Remaining {formatINR(remainingBillable)} Invoice
                          </Button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <LifecycleStepper clientId={activeProject.clientId} />
                  </div>

                  {/* Progress & Slider */}
                  <div className="mt-4 rounded-xl border border-slate-200 bg-ivory/60 p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-pine">Delivery Progress</span>
                      <span className="font-bold text-pine tabular-nums">
                        {activeProject.progressPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      disabled={activeProject.status === 'Delivered'}
                      value={activeProject.progressPct}
                      onChange={(e) =>
                        updateProjectProgress(activeProject.id, Number(e.target.value))
                      }
                      className="mt-2 w-full accent-pine"
                    />
                    <p className="mt-2 text-xs text-slate-600">{activeProject.requirements}</p>
                  </div>
                </Card>

                {/* Smart Workforce Allocation */}
                <Card className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-pine" />
                        <h3 className="text-base font-semibold text-pine">
                          Smart Team Assignment
                        </h3>
                        <StatusBadge tone="teal">Skill &amp; Capacity Fit</StatusBadge>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-muted">
                        Required skills: {activeProject.requiredSkills.join(', ')}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setOverrideEmpId(orgEmployees[0]?.id ?? '');
                        setOverrideOpen(true);
                      }}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Manual Override
                    </Button>
                  </div>

                  {/* Current Team */}
                  {projectAssignments.length > 0 && (
                    <div className="mt-4">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-muted">
                        Assigned Team
                      </div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {projectAssignments.map((pa) => {
                          const emp = orgEmployees.find((e) => e.id === pa.employeeId);
                          if (!emp) return null;
                          return (
                            <div
                              key={pa.id}
                              className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-xs"
                            >
                              <div>
                                <div className="font-semibold text-pine">
                                  {emp.name}{' '}
                                  {pa.isOverride && (
                                    <span className="text-[10px] font-normal text-slate-muted">
                                      (Manual Override)
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-muted">
                                  {emp.roleTitle} · {pa.allocatedHours}h/wk allocated
                                </div>
                              </div>
                              <StatusBadge tone="emerald">{pa.fitScore}% fit</StatusBadge>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* AI Recommendations */}
                  {activeProject.status !== 'Delivered' && recommendations.length > 0 && (
                    <div className="mt-4">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-muted">
                        Recommended Candidates
                      </div>
                      <div className="mt-2 space-y-2">
                        {recommendations.slice(0, 3).map((rec) => (
                          <div
                            key={rec.employee.id}
                            className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 text-xs sm:flex-row sm:items-center"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-pine">{rec.employee.name}</span>
                                <StatusBadge tone="lime">{rec.fitScore}% Match</StatusBadge>
                                <span className="text-[11px] text-slate-muted">
                                  {rec.employee.roleTitle}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] text-slate-600">
                                Recommended based on skills and open weekly capacity: {rec.reason}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant="primary"
                              className="shrink-0"
                              onClick={() =>
                                assignEmployeeToProject({
                                  projectId: activeProject.id,
                                  employeeId: rec.employee.id,
                                  allocatedHours: Math.min(16, Math.max(8, rec.availableHours)),
                                  fitScore: rec.fitScore,
                                  fitReason: rec.reason,
                                  isOverride: false,
                                })
                              }
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              Confirm Assignment
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>

                {/* Tasks + Timeline */}
                <div className="grid gap-5 md:grid-cols-2">
                  <Card className="p-5">
                    <h3 className="text-sm font-semibold text-pine">
                      Milestones &amp; Tasks ({projectTasks.length})
                    </h3>
                    <div className="mt-3 space-y-2">
                      {projectTasks.map((task) => {
                        const assignee = orgEmployees.find((e) => e.id === task.assigneeId);
                        return (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => toggleProjectTask(task.id)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-left text-xs hover:bg-ivory/50"
                          >
                            <div>
                              <div
                                className={
                                  task.status === 'Done'
                                    ? 'line-through text-slate-400'
                                    : 'font-medium text-pine'
                                }
                              >
                                {task.title}
                              </div>
                              <div className="text-[11px] text-slate-muted">
                                {assignee ? assignee.name : 'Unassigned'} · Due{' '}
                                {formatDateShort(task.dueDate)}
                              </div>
                            </div>
                            <StatusBadge tone={toneForStatus(task.status)}>
                              {task.status}
                            </StatusBadge>
                          </button>
                        );
                      })}
                    </div>
                  </Card>

                  <Card className="p-5">
                    <h3 className="mb-3 text-sm font-semibold text-pine">
                      End-to-End Handoff Trail
                    </h3>
                    <div className="max-h-60 overflow-y-auto pr-1">
                      <ActivityTimeline events={projectEvents} />
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Manual Override Modal */}
      <ModalDialog
        open={overrideOpen}
        onClose={() => setOverrideOpen(false)}
        title="Manual Workforce Allocation Override"
        subtitle="Override Smart Allocation recommendation and assign any employee."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!activeProject) return;
            assignEmployeeToProject({
              projectId: activeProject.id,
              employeeId: overrideEmpId,
              allocatedHours: Math.max(4, Number(overrideHours) || 12),
              fitScore: 75,
              fitReason: 'Manually assigned by Project Manager override',
              isOverride: true,
            });
            setOverrideOpen(false);
          }}
          className="space-y-3.5"
        >
          <label className="block">
            <span className="text-xs font-medium text-pine">Select Employee</span>
            <select
              value={overrideEmpId}
              onChange={(e) => setOverrideEmpId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-pine"
            >
              {orgEmployees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.roleTitle} · {emp.assignedHours}/{emp.weeklyCapacityHours}h)
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-medium text-pine">Weekly Allocated Hours</span>
            <input
              type="number"
              min={4}
              max={40}
              value={overrideHours}
              onChange={(e) => setOverrideHours(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine tabular-nums"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setOverrideOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Confirm Override Assignment
            </Button>
          </div>
        </form>
      </ModalDialog>
    </AppShell>
  );
};
