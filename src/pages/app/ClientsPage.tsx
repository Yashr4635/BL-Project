import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  FolderPlus,
  ReceiptIndianRupee,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Button, Card, EmptyState, ModalDialog, StatusBadge } from '../../components/ui/Primitives';
import { ActivityTimeline } from '../../components/domain/ActivityTimeline';
import { LifecycleStepper } from '../../components/domain/LifecycleStepper';
import { useAppStore } from '../../store/AppStoreContext';
import { formatINR } from '../../lib/formatters';
import { getRoleDefinition } from '../../lib/permissions';

export const ClientsPage: React.FC = () => {
  const {
    db,
    orgClients,
    orgLeads,
    orgOnboardingTasks,
    orgInvoices,
    orgProjects,
    orgEmployees,
    orgActivities,
    toggleOnboardingTask,
    generateInvoice,
    createProjectFromClient,
  } = useAppStore();

  const navigate = useNavigate();
  const roleDef = getRoleDefinition(db.activeRole);
  const [selectedClientId, setSelectedClientId] = useState<string>(orgClients[0]?.id ?? '');

  useEffect(() => {
    if (!orgClients.some((c) => c.id === selectedClientId)) {
      setSelectedClientId(orgClients[0]?.id ?? '');
    }
  }, [orgClients, selectedClientId]);

  const activeClient = orgClients.find((c) => c.id === selectedClientId) ?? null;

  const clientTasks = useMemo(
    () => orgOnboardingTasks.filter((t) => t.clientId === activeClient?.id),
    [orgOnboardingTasks, activeClient?.id]
  );
  const completedCount = clientTasks.filter((t) => t.completed).length;
  const onboardingPct = clientTasks.length
    ? Math.round((completedCount / clientTasks.length) * 100)
    : 100;

  const sourceLead = activeClient?.sourceLeadId
    ? orgLeads.find((l) => l.id === activeClient.sourceLeadId)
    : undefined;
  const clientInvoices = orgInvoices.filter((i) => i.clientId === activeClient?.id);
  const hasAdvanceInvoice = clientInvoices.some((i) => i.type === 'advance');
  const clientProjects = orgProjects.filter((p) => p.clientId === activeClient?.id);
  const hasDeliveredProject = clientProjects.some((p) => p.status === 'Delivered');
  const totalInvoicedForClient = clientInvoices.reduce((s, i) => s + i.totalAmount, 0);
  const expectedContractValue =
    clientProjects[0]?.budgetInr ?? sourceLead?.estimatedValue ?? 0;
  const isFullyInvoiced =
    hasAdvanceInvoice ||
    hasDeliveredProject ||
    (expectedContractValue > 0 && totalInvoicedForClient >= expectedContractValue);
  const clientEvents = orgActivities.filter(
    (a) =>
      a.clientId === activeClient?.id ||
      (activeClient?.sourceLeadId && a.rootLeadId === activeClient.sourceLeadId)
  );

  // Invoice modal state
  const [invModalOpen, setInvModalOpen] = useState(false);
  const [invTitle, setInvTitle] = useState('');
  const [invAmount, setInvAmount] = useState('60000');
  const [invDueDate, setInvDueDate] = useState('2026-12-20');

  // Project handoff modal state
  const [projModalOpen, setProjModalOpen] = useState(false);
  const [projName, setProjName] = useState('');
  const [projBudget, setProjBudget] = useState('120000');
  const [projDeadline, setProjDeadline] = useState('2027-01-20');
  const [projSkills, setProjSkills] = useState('Website Development, React, UI/UX Design, SEO');

  const openAdvanceInvoiceModal = () => {
    if (!activeClient) return;
    const defaultTotal = sourceLead?.estimatedValue ?? 120000;
    const advanceAmt = Math.round(defaultTotal * 0.5);
    setInvTitle(`${activeClient.companyName} — 50% Kickoff Advance`);
    setInvAmount(String(advanceAmt));
    setInvModalOpen(true);
  };

  const openProjectHandoffModal = () => {
    if (!activeClient) return;
    setProjName(`${activeClient.companyName} Website Development`);
    setProjBudget(String(sourceLead?.estimatedValue ?? 120000));
    setProjModalOpen(true);
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-pine">
            Clients &amp; Onboarding Handoff
          </h1>
          <p className="mt-0.5 text-xs text-slate-muted">
            Requirements transferred automatically from converted leads—complete onboarding, issue
            advance invoices, and hand off to project delivery.
          </p>
        </div>

        {orgClients.length === 0 ? (
          <EmptyState
            icon={<Building2 className="h-5 w-5" />}
            title="No converted clients yet"
            description="Convert a qualified lead from the Leads pipeline to begin client onboarding."
            action={
              <Button size="sm" onClick={() => navigate('/app/leads')}>
                Go to Leads
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Client Directory */}
            <Card className="divide-y divide-slate-100 overflow-hidden lg:col-span-4">
              <div className="bg-ivory/70 px-4 py-3 text-xs font-semibold text-pine">
                Client Directory ({orgClients.length})
              </div>
              <div className="divide-y divide-slate-100">
                {orgClients.map((cli) => {
                  const tasks = orgOnboardingTasks.filter((t) => t.clientId === cli.id);
                  const done = tasks.filter((t) => t.completed).length;
                  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 100;
                  const active = cli.id === activeClient?.id;

                  return (
                    <button
                      key={cli.id}
                      type="button"
                      onClick={() => setSelectedClientId(cli.id)}
                      className={`w-full px-4 py-3.5 text-left transition-colors ${
                        active ? 'bg-pine text-white' : 'hover:bg-ivory/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{cli.companyName}</span>
                        <StatusBadge tone={active ? 'lime' : pct === 100 ? 'emerald' : 'amber'}>
                          {pct}% onboarded
                        </StatusBadge>
                      </div>
                      <div
                        className={`mt-1 text-[11px] ${
                          active ? 'text-white/80' : 'text-slate-muted'
                        }`}
                      >
                        {cli.contactName} · {cli.email}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Client Workspace */}
            <div className="space-y-5 lg:col-span-8">
              {activeClient && (
                <>
                  <Card className="p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-bold text-pine">{activeClient.companyName}</h2>
                          {sourceLead && (
                            <StatusBadge tone="teal">
                              Converted from Lead ({formatINR(sourceLead.estimatedValue)})
                            </StatusBadge>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-slate-muted">
                          {activeClient.contactName} · {activeClient.email} · {activeClient.phone}
                        </div>
                        <div className="mt-1 text-xs text-slate-muted">
                          Relationship Manager:{' '}
                          <span className="font-medium text-pine">
                            {orgEmployees.find((e) => e.id === activeClient.relationshipManagerId)
                              ?.name ?? 'Assigned Lead'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {roleDef.canManageInvoices &&
                          (isFullyInvoiced ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate('/app/finance')}
                            >
                              <ReceiptIndianRupee className="h-3.5 w-3.5" />
                              {hasDeliveredProject || totalInvoicedForClient >= expectedContractValue
                                ? 'View Client Invoices'
                                : 'Advance Invoiced'}
                            </Button>
                          ) : (
                            <Button size="sm" variant="outline" onClick={openAdvanceInvoiceModal}>
                              <ReceiptIndianRupee className="h-3.5 w-3.5" />
                              Create Advance Invoice
                            </Button>
                          ))}
                        {clientProjects.length === 0 ? (
                          <Button size="sm" variant="primary" onClick={openProjectHandoffModal}>
                            <FolderPlus className="h-3.5 w-3.5" />
                            Hand Off to Project
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => navigate('/app/projects')}
                          >
                            Open Project ({clientProjects[0].status})
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4">
                      <LifecycleStepper clientId={activeClient.id} mode="passport" />
                    </div>

                    <div className="mt-4 rounded-xl border border-slate-200 bg-ivory/60 p-3.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-muted">
                        <FileText className="h-3.5 w-3.5" />
                        Auto-Transferred Scope &amp; Requirements
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-pine">
                        {activeClient.requirements}
                      </p>
                    </div>
                  </Card>

                  {/* Onboarding Checklist */}
                  <Card className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-pine">Onboarding Checklist</h3>
                        <p className="text-xs text-slate-muted">
                          Complete legal, technical, and discovery milestones before delivery kickoff.
                        </p>
                      </div>
                      <span className="text-sm font-bold text-pine tabular-nums">{onboardingPct}%</span>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-pine transition-all"
                        style={{ width: `${onboardingPct}%` }}
                      />
                    </div>

                    <div className="mt-4 space-y-2">
                      {clientTasks.map((task) => (
                        <label
                          key={task.id}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs hover:bg-ivory/50"
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={task.completed}
                              onChange={() => toggleOnboardingTask(task.id)}
                              className="accent-pine"
                            />
                            <span
                              className={
                                task.completed ? 'line-through text-slate-400' : 'font-medium text-pine'
                              }
                            >
                              {task.title}
                            </span>
                          </span>
                          <StatusBadge tone={task.completed ? 'emerald' : 'neutral'}>
                            {task.category}
                          </StatusBadge>
                        </label>
                      ))}
                    </div>

                    {onboardingPct === 100 && (
                      <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        <span>
                          Onboarding complete! Proceed to advance invoicing and Smart Workforce
                          Allocation.
                        </span>
                      </div>
                    )}
                  </Card>

                  {/* Linked Invoices + Handoff Timeline */}
                  <div className="grid gap-5 md:grid-cols-2">
                    <Card className="p-5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-pine">Client Invoices</h3>
                        {roleDef.canViewFinance && (
                          <button
                            type="button"
                            onClick={() => navigate('/app/finance')}
                            className="text-xs font-semibold text-pine hover:underline"
                          >
                            Manage in Finance →
                          </button>
                        )}
                      </div>
                      {!roleDef.canViewFinance ? (
                        <p className="mt-3 text-xs text-slate-muted">
                          Invoice ledger hidden for your current role.
                        </p>
                      ) : clientInvoices.length === 0 ? (
                        <p className="mt-3 text-xs text-slate-muted">
                          No invoices issued yet for {activeClient.companyName}.
                        </p>
                      ) : (
                        <div className="mt-3 space-y-2">
                          {clientInvoices.map((inv) => (
                            <div
                              key={inv.id}
                              className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5 text-xs"
                            >
                              <div>
                                <div className="font-semibold text-pine">{inv.invoiceNumber}</div>
                                <div className="text-[11px] text-slate-muted">{inv.title}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-semibold text-pine tabular-nums">
                                  {formatINR(inv.totalAmount)}
                                </div>
                                <StatusBadge tone={inv.status === 'Paid' ? 'emerald' : 'amber'}>
                                  {inv.status}
                                </StatusBadge>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </Card>

                    <Card className="p-5">
                      <h3 className="mb-3 text-sm font-semibold text-pine">
                        Connected Handoff History
                      </h3>
                      <div className="max-h-56 overflow-y-auto pr-1">
                        <ActivityTimeline events={clientEvents} />
                      </div>
                    </Card>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Generate Advance Invoice Modal */}
      <ModalDialog
        open={invModalOpen}
        onClose={() => setInvModalOpen(false)}
        title="Generate Client Advance Invoice"
        subtitle={activeClient?.companyName}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!activeClient) return;
            generateInvoice({
              clientId: activeClient.id,
              projectId: clientProjects[0]?.id,
              title: invTitle,
              type: 'advance',
              amount: Math.max(1000, Number(invAmount) || 60000),
              dueDate: invDueDate,
            });
            setInvModalOpen(false);
          }}
          className="space-y-3.5"
        >
          <label className="block">
            <span className="text-xs font-medium text-pine">Invoice Description</span>
            <input
              required
              value={invTitle}
              onChange={(e) => setInvTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-pine">Amount (₹)</span>
              <input
                type="number"
                required
                min={500}
                value={invAmount}
                onChange={(e) => setInvAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-pine">Due Date</span>
              <input
                type="date"
                required
                value={invDueDate}
                onChange={(e) => setInvDueDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setInvModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Issue Advance Invoice
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Hand Off to Project Modal */}
      <ModalDialog
        open={projModalOpen}
        onClose={() => setProjModalOpen(false)}
        title="Hand Off Requirements to Project Delivery"
        subtitle={activeClient?.companyName}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!activeClient) return;
            createProjectFromClient({
              clientId: activeClient.id,
              name: projName,
              deadline: projDeadline,
              priority: 'High',
              budgetInr: Math.max(1000, Number(projBudget) || 120000),
              requiredSkills: projSkills
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
              estimatedHours: 120,
            });
            setProjModalOpen(false);
            navigate('/app/projects');
          }}
          className="space-y-3.5"
        >
          <label className="block">
            <span className="text-xs font-medium text-pine">Project Name</span>
            <input
              required
              value={projName}
              onChange={(e) => setProjName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-pine">Contract Budget (₹)</span>
              <input
                type="number"
                required
                value={projBudget}
                onChange={(e) => setProjBudget(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-pine">Target Delivery Date</span>
              <input
                type="date"
                required
                value={projDeadline}
                onChange={(e) => setProjDeadline(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-medium text-pine">Required Skills (comma separated)</span>
            <input
              required
              value={projSkills}
              onChange={(e) => setProjSkills(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setProjModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create Project &amp; Open Allocation
            </Button>
          </div>
        </form>
      </ModalDialog>
    </AppShell>
  );
};
