import React, { useState } from 'react';
import { Bot, Check, ChevronDown, ChevronUp, Edit3, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStoreContext';
import { AIRecommendation } from '../../types/domain';
import { Button, Card, EmptyState, ModalDialog, StatusBadge } from '../ui/Primitives';

export const AiActionQueue: React.FC<{
  recommendations: AIRecommendation[];
  compact?: boolean;
}> = ({ recommendations, compact = false }) => {
  const { handleRecommendationAction } = useAppStore();
  const [editingRec, setEditingRec] = useState<AIRecommendation | null>(null);
  const [draftBody, setDraftBody] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const pending = recommendations.filter((r) => r.status === 'pending');
  const visible = compact ? pending.slice(0, 3) : pending;

  const openEditor = (rec: AIRecommendation) => {
    setEditingRec(rec);
    setDraftBody(rec.draftText ?? rec.summary);
  };

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Bot className="h-4 w-4 text-pine" aria-hidden="true" />
            <h2 className="text-base font-semibold text-pine">Pending AI Approvals</h2>
            <StatusBadge tone="teal">Review Before Sending</StatusBadge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Simulated AI drafts and reminders wait for your review before any action is logged.
          </p>
        </div>
        <StatusBadge tone={pending.length > 0 ? 'lime' : 'neutral'}>
          {pending.length} pending
        </StatusBadge>
      </div>

      {visible.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<Bot className="h-5 w-5" />}
            title="All AI Suggestions Reviewed"
            description="There are no pending drafts or reminders waiting for approval."
          />
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {visible.map((rec) => {
            const isExpanded = expandedId === rec.id;
            return (
              <div
                key={rec.id}
                className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-subtle"
              >
                <div className="space-y-1">
                  <div className="text-sm font-medium text-pine">{rec.title}</div>
                  <p className="text-xs leading-relaxed text-slate-600">{rec.summary}</p>
                </div>

                {rec.draftText && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-pine hover:underline"
                    >
                      {isExpanded ? (
                        <>
                          Hide suggested message <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Preview suggested message <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                    {isExpanded && (
                      <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-md border border-slate-200 bg-ivory/70 p-3 font-sans text-xs leading-relaxed text-slate-700">
                        {rec.draftText}
                      </pre>
                    )}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleRecommendationAction(rec.id, 'approved', rec.draftText)}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {rec.suggestedActionLabel}
                  </Button>
                  {rec.draftText && (
                    <Button size="sm" variant="outline" onClick={() => openEditor(rec)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit Draft
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleRecommendationAction(rec.id, 'dismissed')}
                  >
                    <X className="h-3.5 w-3.5" />
                    Dismiss
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ModalDialog
        open={Boolean(editingRec)}
        onClose={() => setEditingRec(null)}
        title="Review & Edit Simulated Reply"
        subtitle={editingRec?.title}
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Approving saves this simulated message in the customer conversation timeline (no external email is sent).
          </p>
          <textarea
            rows={9}
            value={draftBody}
            onChange={(e) => setDraftBody(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-3 text-sm leading-relaxed text-pine"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditingRec(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (editingRec) {
                  handleRecommendationAction(editingRec.id, 'approved', draftBody);
                  setEditingRec(null);
                }
              }}
            >
              <Check className="h-3.5 w-3.5" />
              Approve &amp; Log Reply
            </Button>
          </div>
        </div>
      </ModalDialog>
    </Card>
  );
};
