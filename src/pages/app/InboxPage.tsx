import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, CalendarPlus, Check, Mail, Send, UserCheck } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Button, Card, EmptyState, StatusBadge, toneForStatus } from '../../components/ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';
import { formatDateTimeShort, formatINR } from '../../lib/formatters';

export const InboxPage: React.FC = () => {
  const {
    orgConversations,
    orgMessages,
    orgLeads,
    orgClients,
    orgRecommendations,
    approveAndSendAiReply,
    scheduleFollowUp,
    convertLeadToClient,
  } = useAppStore();

  const navigate = useNavigate();
  const [selectedConvId, setSelectedConvId] = useState<string>(
    orgConversations[0]?.id ?? ''
  );

  useEffect(() => {
    if (!orgConversations.some((c) => c.id === selectedConvId)) {
      setSelectedConvId(orgConversations[0]?.id ?? '');
    }
  }, [orgConversations, selectedConvId]);

  const activeConv = orgConversations.find((c) => c.id === selectedConvId) ?? null;

  const convMessages = useMemo(() => {
    if (!activeConv) return [];
    return orgMessages.filter((m) => m.conversationId === activeConv.id);
  }, [orgMessages, activeConv]);

  const aiDraftMsg = convMessages.find((m) => m.senderType === 'ai_draft' && !m.approved);
  const linkedRec = orgRecommendations.find(
    (r) => r.entityType === 'conversation' && r.entityId === activeConv?.id && r.status === 'pending'
  );

  const [composerText, setComposerText] = useState('');
  const [followUpDate, setFollowUpDate] = useState('2026-12-11');

  useEffect(() => {
    if (aiDraftMsg) {
      setComposerText(aiDraftMsg.body);
    } else if (activeConv) {
      setComposerText(
        `Hi ${activeConv.contactName},\n\nFollowing up regarding ${activeConv.subject}. Let us know if you would like to confirm next steps.\n\nBest regards,\nTeam`
      );
    }
  }, [activeConv?.id, aiDraftMsg?.id]);

  const linkedLead = activeConv?.leadId
    ? orgLeads.find((l) => l.id === activeConv.leadId)
    : undefined;
  const linkedClient = activeConv?.clientId
    ? orgClients.find((c) => c.id === activeConv.clientId)
    : linkedLead?.convertedClientId
    ? orgClients.find((c) => c.id === linkedLead.convertedClientId)
    : undefined;

  return (
    <AppShell>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-pine">AI Inbox</h1>
          <p className="mt-1 text-sm text-slate-600">
            Read customer messages, review simulated AI draft replies, and move qualified leads to clients.
          </p>
        </div>

        {orgConversations.length === 0 ? (
          <EmptyState
            icon={<Mail className="h-5 w-5" />}
            title="Inbox Clear"
            description="New customer enquiries and client email threads will appear here."
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Thread List */}
            <Card className="divide-y divide-slate-100 overflow-hidden lg:col-span-3">
              <div className="bg-ivory/70 px-4 py-2.5 text-xs font-semibold text-pine">
                Conversations ({orgConversations.length})
              </div>
              <div className="max-h-[600px] divide-y divide-slate-100 overflow-y-auto">
                {orgConversations.map((conv) => {
                  const active = conv.id === activeConv?.id;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => setSelectedConvId(conv.id)}
                      className={`w-full px-4 py-3 text-left transition-colors ${
                        active ? 'bg-pine text-white' : 'hover:bg-ivory/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold">{conv.companyName}</span>
                        <StatusBadge
                          tone={active ? 'lime' : toneForStatus(conv.status)}
                          className="text-[10px]"
                        >
                          {conv.status}
                        </StatusBadge>
                      </div>
                      <div
                        className={`mt-1 truncate text-[11px] ${
                          active ? 'text-white/80' : 'text-slate-muted'
                        }`}
                      >
                        {conv.subject}
                      </div>
                      <div
                        className={`mt-1 text-[11px] ${
                          active ? 'text-white/80' : 'text-slate-muted'
                        }`}
                      >
                        {conv.contactName} · {formatDateTimeShort(conv.lastMessageAt)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Thread & AI Draft Editor */}
            <Card className="flex flex-col justify-between overflow-hidden lg:col-span-6">
              {activeConv && (
                <>
                  <div className="border-b border-slate-200 bg-white px-5 py-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-semibold text-pine">{activeConv.subject}</h2>
                        <div className="text-xs text-slate-muted">
                          {activeConv.contactName} · {activeConv.companyName}
                        </div>
                      </div>
                      <StatusBadge tone={toneForStatus(activeConv.status)}>
                        {activeConv.status}
                      </StatusBadge>
                    </div>
                  </div>

                  <div className="max-h-[360px] flex-1 space-y-3 overflow-y-auto bg-ivory/40 p-5">
                    {convMessages
                      .filter((m) => m.senderType !== 'ai_draft')
                      .map((msg) => (
                        <div
                          key={msg.id}
                          className={`rounded-xl border p-4 text-sm ${
                            msg.senderType === 'customer'
                              ? 'border-slate-200 bg-white'
                              : 'border-pine/20 bg-pine text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold">{msg.senderName}</span>
                            <span
                              className={`text-xs ${
                                msg.senderType === 'customer' ? 'text-slate-600' : 'text-white/75'
                              }`}
                            >
                              {formatDateTimeShort(msg.sentAt)}
                            </span>
                          </div>
                          <pre className="mt-2 whitespace-pre-wrap font-sans text-[13px] leading-relaxed">
                            {msg.body}
                          </pre>
                        </div>
                      ))}
                  </div>

                  <div className="border-t border-slate-200 bg-white p-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-pine">
                        <Bot className="h-4 w-4 text-teal-700" aria-hidden="true" />
                        {aiDraftMsg
                          ? 'Suggested AI Reply (Edit Before Approving)'
                          : 'Write Follow-up Reply (Simulated)'}
                      </span>
                      {aiDraftMsg && <StatusBadge tone="teal">Review Before Sending</StatusBadge>}
                    </div>
                    <textarea
                      aria-label="Reply message editor"
                      rows={8}
                      value={composerText}
                      onChange={(e) => setComposerText(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-ivory/30 p-3 text-sm leading-relaxed text-pine focus:border-pine focus:bg-white"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-600">
                        Simulated email: approving logs this message locally (no external email is sent).
                      </span>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          approveAndSendAiReply({
                            conversationId: activeConv.id,
                            editedBody: composerText,
                            recommendationId: linkedRec?.id,
                          })
                        }
                      >
                        {aiDraftMsg ? <Check className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
                        {aiDraftMsg ? 'Approve & Log Reply' : 'Send Simulated Reply'}
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </Card>

            {/* Context Sidebar */}
            <Card className="p-5 lg:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-muted">
                Linked Record Context
              </h3>

              {linkedLead ? (
                <div className="mt-3 space-y-4 text-xs">
                  <div className="rounded-lg border border-slate-200 bg-ivory/60 p-3">
                    <div className="font-semibold text-pine">{linkedLead.companyName}</div>
                    <div className="mt-1 text-lg font-bold text-pine tabular-nums">
                      {formatINR(linkedLead.estimatedValue)}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <StatusBadge tone={toneForStatus(linkedLead.stage)}>
                        {linkedLead.stage}
                      </StatusBadge>
                      <StatusBadge tone="teal">AI {linkedLead.aiScore}/100</StatusBadge>
                    </div>
                  </div>

                  <div>
                    <div className="font-semibold text-pine">Why AI Prioritized This Lead</div>
                    <p className="mt-1 leading-relaxed text-slate-700">
                      {linkedLead.aiQualificationSummary}
                    </p>
                  </div>

                  <div>
                    <div className="font-semibold text-pine">Requirements</div>
                    <p className="mt-1 leading-relaxed text-slate-600">{linkedLead.requirements}</p>
                  </div>

                  <div className="border-t border-slate-200 pt-3">
                    <span className="font-semibold text-pine">Schedule Follow-up</span>
                    <div className="mt-1.5 flex gap-1.5">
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
                            leadId: linkedLead.id,
                            title: `Scoping call with ${linkedLead.contactName}`,
                            dueDate: followUpDate,
                          })
                        }
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-3">
                    {linkedClient ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full"
                        onClick={() => navigate('/app/clients')}
                      >
                        Go to Client Onboarding →
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          convertLeadToClient(linkedLead.id);
                          navigate('/app/clients');
                        }}
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        Convert Lead to Client
                      </Button>
                    )}
                  </div>
                </div>
              ) : linkedClient ? (
                <div className="mt-3 space-y-3 text-xs">
                  <div className="rounded-lg border border-slate-200 bg-ivory/60 p-3">
                    <div className="font-semibold text-pine">{linkedClient.companyName}</div>
                    <div className="mt-0.5 text-slate-muted">{linkedClient.industry}</div>
                  </div>
                  <p className="text-slate-600">{linkedClient.requirements}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => navigate('/app/clients')}
                  >
                    Open Client Profile
                  </Button>
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-muted">No linked lead or client record.</p>
              )}
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
};
