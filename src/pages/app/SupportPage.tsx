import React, { useState } from 'react';
import { LifeBuoy, MessageSquareHeart, Plus, Star } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import {
  Button,
  Card,
  EmptyState,
  ModalDialog,
  StatCard,
  StatusBadge,
  toneForStatus,
} from '../../components/ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';
import { formatDateShort, formatPct } from '../../lib/formatters';
import { SupportTicket } from '../../types/domain';

export const SupportPage: React.FC = () => {
  const {
    orgClients,
    orgProjects,
    orgEmployees,
    orgTickets,
    orgFeedbacks,
    createSupportTicket,
    updateTicketStatus,
    submitSimulatedFeedback,
  } = useAppStore();

  const [tab, setTab] = useState<'tickets' | 'feedback'>('tickets');
  const [ticketOpen, setTicketOpen] = useState(false);
  const [clientId, setClientId] = useState(orgClients[0]?.id ?? '');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<SupportTicket['type']>('Maintenance');
  const [priority, setPriority] = useState<SupportTicket['priority']>('High');

  const [ratingModalId, setRatingModalId] = useState<string | null>(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [ratingComment, setRatingComment] = useState(
    'Seamless communication from initial proposal to website launch—zero dropped requirements.'
  );

  const submittedFeedbacks = orgFeedbacks.filter((f) => f.status === 'Submitted');
  const avgRating = submittedFeedbacks.length
    ? (
        submittedFeedbacks.reduce((s, f) => s + f.rating, 0) / submittedFeedbacks.length
      ).toFixed(1)
    : '—';
  const csatPct = submittedFeedbacks.length
    ? (submittedFeedbacks.filter((f) => f.rating >= 4).length / submittedFeedbacks.length) * 100
    : 0;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-pine">
              Customer Support, Maintenance &amp; Feedback
            </h1>
            <p className="mt-0.5 text-xs text-slate-muted">
              Post-delivery support tickets, bug/maintenance tracking, and automated CSAT surveys.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setClientId(orgClients[0]?.id ?? '');
              setTicketOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Log Support / Maintenance Ticket
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Open Tickets"
            value={String(orgTickets.filter((t) => t.status !== 'Resolved').length)}
            sublabel={`${orgTickets.length} total logged`}
            icon={<LifeBuoy className="h-4 w-4" />}
          />
          <StatCard
            label="Customer Satisfaction (CSAT)"
            value={submittedFeedbacks.length ? formatPct(csatPct) : '—'}
            sublabel={`Average rating: ${avgRating} / 5.0`}
            icon={<MessageSquareHeart className="h-4 w-4" />}
          />
          <StatCard
            label="Pending Feedback Surveys"
            value={String(orgFeedbacks.filter((f) => f.status === 'Requested').length)}
            sublabel="Auto-triggered upon project delivery"
          />
        </div>

        <div className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1 w-fit">
          <button
            type="button"
            onClick={() => setTab('tickets')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium ${
              tab === 'tickets' ? 'bg-pine text-white' : 'text-slate-muted hover:text-pine'
            }`}
          >
            Support &amp; Maintenance ({orgTickets.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('feedback')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium ${
              tab === 'feedback' ? 'bg-pine text-white' : 'text-slate-muted hover:text-pine'
            }`}
          >
            Client Feedback ({orgFeedbacks.length})
          </button>
        </div>

        {tab === 'tickets' ? (
          orgTickets.length === 0 ? (
            <EmptyState
              title="No support tickets logged"
              description="Log a maintenance or bug request from any active or delivered client."
            />
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-ivory/80 text-[11px] uppercase tracking-wide text-slate-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Subject</th>
                      <th className="px-4 py-3 font-semibold">Client</th>
                      <th className="px-4 py-3 font-semibold">Type &amp; Priority</th>
                      <th className="px-4 py-3 font-semibold">Assignee</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 text-right font-semibold">Update</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orgTickets.map((tkt) => {
                      const client = orgClients.find((c) => c.id === tkt.clientId);
                      const assignee = orgEmployees.find((e) => e.id === tkt.assigneeId);
                      return (
                        <tr key={tkt.id} className="hover:bg-ivory/40">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-pine">{tkt.subject}</div>
                            <div className="text-[11px] text-slate-muted">{tkt.description}</div>
                          </td>
                          <td className="px-4 py-3 text-pine">{client?.companyName ?? 'Client'}</td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1.5">
                              <StatusBadge>{tkt.type}</StatusBadge>
                              <StatusBadge tone={toneForStatus(tkt.priority)}>
                                {tkt.priority}
                              </StatusBadge>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {assignee?.name ?? 'Support'}
                            <div className="text-[11px] text-slate-muted">
                              1st response: {tkt.firstResponseMinutes}m
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge tone={toneForStatus(tkt.status)}>{tkt.status}</StatusBadge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <select
                              aria-label={`Change status for ${tkt.subject}`}
                              value={tkt.status}
                              onChange={(e) =>
                                updateTicketStatus(tkt.id, e.target.value as SupportTicket['status'])
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-pine"
                            >
                              <option value="Open">Open</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Resolved">Resolved</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {orgFeedbacks.map((fb) => {
              const client = orgClients.find((c) => c.id === fb.clientId);
              const project = orgProjects.find((p) => p.id === fb.projectId);
              return (
                <Card key={fb.id} className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-pine">
                        {client?.companyName ?? 'Client'}
                      </div>
                      <div className="text-xs text-slate-muted">
                        Project: {project?.name ?? 'Engagement'} · Requested{' '}
                        {formatDateShort(fb.requestedAt)}
                      </div>
                    </div>
                    <StatusBadge
                      tone={fb.status === 'Submitted' ? toneForStatus(fb.sentiment) : 'amber'}
                    >
                      {fb.status === 'Submitted' ? fb.sentiment : 'Awaiting Client Response'}
                    </StatusBadge>
                  </div>

                  {fb.status === 'Submitted' ? (
                    <div className="mt-4">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-4 w-4 ${
                              idx < fb.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-200'
                            }`}
                          />
                        ))}
                        <span className="ml-2 text-xs font-semibold text-pine">{fb.rating}/5</span>
                      </div>
                      <p className="mt-2 rounded-lg bg-ivory/70 p-3 text-xs leading-relaxed text-slate-700">
                        “{fb.comment}”
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 flex items-center justify-between rounded-lg border border-dashed border-slate-300 bg-ivory/50 p-3 text-xs">
                      <span className="text-slate-600">
                        Simulated CSAT survey email sent automatically upon delivery.
                      </span>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setRatingModalId(fb.id);
                          setRatingVal(5);
                        }}
                      >
                        Simulate Client Rating
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Ticket Modal */}
      <ModalDialog
        open={ticketOpen}
        onClose={() => setTicketOpen(false)}
        title="Log Support or Maintenance Request"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const proj = orgProjects.find((p) => p.clientId === clientId);
            createSupportTicket({
              clientId,
              projectId: proj?.id,
              subject,
              description,
              type,
              priority,
            });
            setTicketOpen(false);
            setSubject('');
            setDescription('');
          }}
          className="space-y-3.5"
        >
          <label className="block">
            <span className="text-xs font-medium text-pine">Client</span>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-pine"
            >
              {orgClients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.companyName}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-pine">Request Type</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as SupportTicket['type'])}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-pine"
              >
                <option value="Maintenance">Maintenance</option>
                <option value="Support">Support</option>
                <option value="Bug">Bug Report</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-pine">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as SupportTicket['priority'])}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-pine"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-medium text-pine">Subject</span>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Add Schema markup & monthly CMS backup schedule"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-pine">Details</span>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setTicketOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create Ticket
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Simulate Feedback Modal */}
      <ModalDialog
        open={Boolean(ratingModalId)}
        onClose={() => setRatingModalId(null)}
        title="Simulate Client Feedback Submission"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!ratingModalId) return;
            submitSimulatedFeedback({
              feedbackId: ratingModalId,
              rating: ratingVal,
              comment: ratingComment,
            });
            setRatingModalId(null);
          }}
          className="space-y-3.5"
        >
          <div>
            <span className="text-xs font-medium text-pine">Client Satisfaction Rating (1–5)</span>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRatingVal(num)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    ratingVal === num
                      ? 'border-pine bg-pine text-lime-brand'
                      : 'border-slate-200 bg-white text-pine'
                  }`}
                >
                  {num} ★
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="text-xs font-medium text-pine">Client Comment</span>
            <textarea
              rows={3}
              required
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setRatingModalId(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Submit Client Rating
            </Button>
          </div>
        </form>
      </ModalDialog>
    </AppShell>
  );
};
