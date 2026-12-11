import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CalendarPlus,
  LayoutGrid,
  List,
  MessageSquare,
  Plus,
  Search,
  UserCheck,
} from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import {
  Button,
  Card,
  DetailDrawer,
  EmptyState,
  ModalDialog,
  StatusBadge,
  toneForStatus,
} from '../../components/ui/Primitives';
import { ActivityTimeline } from '../../components/domain/ActivityTimeline';
import { LifecycleStepper } from '../../components/domain/LifecycleStepper';
import { useAppStore } from '../../store/AppStoreContext';
import { formatDateShort, formatINR } from '../../lib/formatters';
import { Lead, LeadSource } from '../../types/domain';

export const LeadsPage: React.FC = () => {
  const {
    activeOrg,
    orgLeads,
    orgEmployees,
    orgActivities,
    createLead,
    updateLeadStage,
    convertLeadToClient,
    scheduleFollowUp,
  } = useAppStore();

  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newCompany, setNewCompany] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('+91 98200 ');
  const [newSource, setNewSource] = useState<LeadSource>('Website Form');
  const [newValue, setNewValue] = useState('120000');
  const [newReqs, setNewReqs] = useState('');

  const [followUpDate, setFollowUpDate] = useState('2026-12-11');

  const filteredLeads = useMemo(() => {
    return orgLeads.filter((lead) => {
      const q = search.trim().toLowerCase();
      const matchesQ =
        !q ||
        lead.companyName.toLowerCase().includes(q) ||
        lead.contactName.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q);
      const matchesStage = stageFilter === 'All' || lead.stage === stageFilter;
      const matchesSource = sourceFilter === 'All' || lead.source === sourceFilter;
      return matchesQ && matchesStage && matchesSource;
    });
  }, [orgLeads, search, stageFilter, sourceFilter]);

  const selectedLead: Lead | null = useMemo(
    () => orgLeads.find((l) => l.id === selectedLeadId) ?? null,
    [orgLeads, selectedLeadId]
  );

  const selectedLeadEvents = useMemo(() => {
    if (!selectedLead) return [];
    return orgActivities.filter(
      (a) => a.rootLeadId === selectedLead.id || a.entityId === selectedLead.id
    );
  }, [orgActivities, selectedLead]);

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createLead({
      companyName: newCompany,
      contactName: newContact,
      email: newEmail,
      phone: newPhone,
      source: newSource,
      estimatedValue: Math.max(1000, Number(newValue) || 50000),
      requirements: newReqs,
    });
    setCreateOpen(false);
    setNewCompany('');
    setNewContact('');
    setNewEmail('');
    setNewReqs('');
    setSelectedLeadId(created.id);
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-pine">Leads &amp; Sales Pipeline</h1>
            <p className="mt-0.5 text-xs text-slate-muted">
              Centralized enquiries with simulated AI scoring, follow-ups, and 1-click client conversion.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  viewMode === 'table' ? 'bg-pine text-white' : 'text-slate-muted hover:text-pine'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  viewMode === 'kanban' ? 'bg-pine text-white' : 'text-slate-muted hover:text-pine'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Pipeline
              </button>
            </div>
            <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              New Enquiry
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="flex flex-wrap items-center gap-3 p-3.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, contact, or email..."
              className="w-full rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-xs text-pine"
            />
          </div>
          <select
            aria-label="Filter by stage"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-pine"
          >
            <option value="All">All Stages</option>
            {activeOrg.pipelineStages.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-pine"
          >
            <option value="All">All Sources</option>
            {['Website Form', 'Inbound Email', 'LinkedIn', 'Referral', 'Partner'].map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
        </Card>

        {filteredLeads.length === 0 ? (
          <EmptyState
            title="No leads match your filters"
            description="Adjust search filters or log a new incoming customer enquiry."
            action={
              <Button size="sm" onClick={() => { setSearch(''); setStageFilter('All'); setSourceFilter('All'); }}>
                Clear Filters
              </Button>
            }
          />
        ) : viewMode === 'table' ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-ivory/80 text-[11px] uppercase tracking-wide text-slate-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Company &amp; Contact</th>
                    <th className="px-4 py-3 font-semibold">Source</th>
                    <th className="px-4 py-3 font-semibold">Stage</th>
                    <th className="px-4 py-3 font-semibold">AI Score</th>
                    <th className="px-4 py-3 text-right font-semibold">Est. Value</th>
                    <th className="px-4 py-3 font-semibold">Owner</th>
                    <th className="px-4 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
                  {filteredLeads.map((lead) => {
                    const owner = orgEmployees.find((e) => e.id === lead.ownerId);
                    return (
                      <tr
                        key={lead.id}
                        tabIndex={0}
                        onClick={() => setSelectedLeadId(lead.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedLeadId(lead.id);
                          }
                        }}
                        className={`cursor-pointer transition-colors hover:bg-ivory/50 focus-visible:bg-ivory/70 ${
                          lead.isFlagshipDemo ? 'bg-lime-brand/10' : ''
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-pine">{lead.companyName}</span>
                            {lead.isFlagshipDemo && <StatusBadge tone="lime">Demo Story</StatusBadge>}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-muted">
                            {lead.contactName} · {lead.email}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{lead.source}</td>
                        <td className="px-4 py-3">
                          <StatusBadge tone={toneForStatus(lead.stage)}>{lead.stage}</StatusBadge>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 font-semibold text-pine tabular-nums">
                            <Bot className="h-3.5 w-3.5 text-teal-700" />
                            {lead.aiScore}/100
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-pine tabular-nums">
                          {formatINR(lead.estimatedValue)}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{owner?.name ?? 'Unassigned'}</td>
                        <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                          {lead.convertedClientId ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigate('/app/clients')}
                            >
                              View Client
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => setSelectedLeadId(lead.id)}
                            >
                              View Details
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
            {activeOrg.pipelineStages.map((stage) => {
              const stageLeads = filteredLeads.filter((l) => l.stage === stage);
              return (
                <div key={stage} className="rounded-xl border border-slate-200 bg-white/70 p-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-semibold text-pine">{stage}</span>
                    <StatusBadge>{stageLeads.length}</StatusBadge>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {stageLeads.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setSelectedLeadId(l.id)}
                        className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white p-3 text-left shadow-subtle hover:border-pine/40"
                      >
                        <div className="text-xs font-semibold text-pine">{l.companyName}</div>
                        <div className="mt-0.5 text-[11px] text-slate-muted">{l.contactName}</div>
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="font-semibold text-pine tabular-nums">
                            {formatINR(l.estimatedValue)}
                          </span>
                          <StatusBadge tone="teal">{l.aiScore}</StatusBadge>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lead Detail Drawer */}
      <DetailDrawer
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLeadId(null)}
        title={selectedLead?.companyName ?? ''}
        subtitle={
          selectedLead
            ? `${selectedLead.contactName} · ${selectedLead.email} · ${selectedLead.phone}`
            : ''
        }
      >
        {selectedLead && (
          <div className="space-y-5">
            <LifecycleStepper leadId={selectedLead.id} />
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-ivory/60 p-4 text-xs">
              <div>
                <div className="text-slate-muted">Estimated Value</div>
                <div className="mt-0.5 text-lg font-bold text-pine tabular-nums">
                  {formatINR(selectedLead.estimatedValue)}
                </div>
              </div>
              <div>
                <div className="text-slate-muted">AI Score (Simulated)</div>
                <div className="mt-0.5 text-lg font-bold text-teal-700 tabular-nums">
                  {selectedLead.aiScore}/100 ({selectedLead.probability}% prob)
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-muted">
                AI Qualification Rationale
              </h3>
              <p className="mt-1.5 rounded-lg border border-teal-brand/30 bg-teal-soft/40 p-3 text-xs leading-relaxed text-pine">
                {selectedLead.aiQualificationSummary}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-muted">
                Captured Requirements
              </h3>
              <p className="mt-1.5 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700">
                {selectedLead.requirements}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-pine">Pipeline Stage</span>
                <select
                  value={selectedLead.stage}
                  onChange={(e) => updateLeadStage(selectedLead.id, e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-pine"
                >
                  {activeOrg.pipelineStages.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <span className="text-xs font-medium text-pine">Schedule Follow-up</span>
                <div className="mt-1 flex gap-1.5">
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 px-2 py-1 text-xs text-pine"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      scheduleFollowUp({
                        leadId: selectedLead.id,
                        title: `Follow up with ${selectedLead.contactName} (${selectedLead.companyName})`,
                        dueDate: followUpDate,
                      })
                    }
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-y border-slate-200 py-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedLeadId(null);
                  navigate('/app/inbox');
                }}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Review AI Reply in Inbox
              </Button>

              {selectedLead.convertedClientId ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSelectedLeadId(null);
                    navigate('/app/clients');
                  }}
                >
                  Open Converted Client
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    convertLeadToClient(selectedLead.id);
                    setSelectedLeadId(null);
                    navigate('/app/clients');
                  }}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Convert Lead to Client
                </Button>
              )}
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-muted">
                Connected Handoff Timeline (Created {formatDateShort(selectedLead.createdAt)})
              </h3>
              <ActivityTimeline events={selectedLeadEvents} />
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* New Lead Modal */}
      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Log New Customer Enquiry"
        subtitle="Simulated AI will score the lead and generate a draft reply."
      >
        <form onSubmit={handleCreateLead} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-pine">Company Name</span>
              <input
                required
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                placeholder="e.g., Horizon Retail"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-pine">Contact Name</span>
              <input
                required
                value={newContact}
                onChange={(e) => setNewContact(e.target.value)}
                placeholder="e.g., Kabir Mehta"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-pine">Email</span>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="kabir@horizon.in"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-pine">Phone</span>
              <input
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+91 98200 12345"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-pine">Source</span>
              <select
                value={newSource}
                onChange={(e) => setNewSource(e.target.value as LeadSource)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-pine"
              >
                {['Website Form', 'Inbound Email', 'LinkedIn', 'Referral', 'Partner'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-pine">Estimated Deal Value (₹)</span>
              <input
                type="number"
                required
                min={1000}
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine tabular-nums"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-medium text-pine">Project Requirements</span>
            <textarea
              required
              rows={3}
              value={newReqs}
              onChange={(e) => setNewReqs(e.target.value)}
              placeholder="Describe website, consulting, or automation scope..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Capture &amp; Run AI Scoring
            </Button>
          </div>
        </form>
      </ModalDialog>
    </AppShell>
  );
};
