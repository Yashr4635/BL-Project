import React, { useState } from 'react';
import { Plus, Sliders, Sparkles, X } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Button, Card, StatusBadge } from '../../components/ui/Primitives';
import { AiActionQueue } from '../../components/domain/AiActionQueue';
import { useAppStore } from '../../store/AppStoreContext';

export const AutomationPage: React.FC = () => {
  const {
    activeOrg,
    orgRules,
    orgRecommendations,
    toggleAutomationRule,
    updatePipelineStages,
  } = useAppStore();

  const [tab, setTab] = useState<'approvals' | 'rules'>('approvals');
  const [newStage, setNewStage] = useState('');

  const pendingCount = orgRecommendations.filter((r) => r.status === 'pending').length;

  const addStage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newStage.trim();
    if (!trimmed || activeOrg.pipelineStages.includes(trimmed)) return;
    updatePipelineStages([...activeOrg.pipelineStages, trimmed]);
    setNewStage('');
  };

  const removeStage = (stage: string) => {
    if (activeOrg.pipelineStages.length <= 2) return;
    updatePipelineStages(activeOrg.pipelineStages.filter((s) => s !== stage));
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-pine">
            AI Approvals &amp; Automatic Business Rules
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review AI-prepared actions before they run, or adjust {activeOrg.name}’s automatic rules and sales stages.
          </p>
        </div>

        {/* Tabs separating daily AI approvals from advanced configuration */}
        <div className="flex w-fit gap-1 rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('approvals')}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              tab === 'approvals' ? 'bg-pine text-white' : 'text-slate-600 hover:text-pine'
            }`}
          >
            Pending AI Approvals ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('rules')}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              tab === 'rules' ? 'bg-pine text-white' : 'text-slate-600 hover:text-pine'
            }`}
          >
            Business Rules &amp; Sales Stages ({orgRules.length})
          </button>
        </div>

        {tab === 'approvals' ? (
          <AiActionQueue recommendations={orgRecommendations} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Custom Sales Stages */}
            <Card className="p-5 lg:col-span-5">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-pine" aria-hidden="true" />
                <h2 className="text-base font-semibold text-pine">
                  Custom Sales Stages ({activeOrg.industry})
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Customize the sales steps for {activeOrg.name} without affecting other companies.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {activeOrg.pipelineStages.map((stage, idx) => (
                  <span
                    key={stage}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-ivory px-3 py-1.5 text-xs font-medium text-pine"
                  >
                    <span className="text-slate-500">{idx + 1}.</span>
                    {stage}
                    {stage !== 'Won' && stage !== 'Lost' && (
                      <button
                        type="button"
                        onClick={() => removeStage(stage)}
                        className="text-slate-500 hover:text-red-600"
                        aria-label={`Remove ${stage}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </span>
                ))}
              </div>

              <form onSubmit={addStage} className="mt-4 flex gap-2">
                <input
                  value={newStage}
                  onChange={(e) => setNewStage(e.target.value)}
                  placeholder="Add a stage (e.g., Demo Call)"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-pine"
                />
                <Button type="submit" size="md" variant="outline">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </form>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <div className="text-sm font-semibold text-pine">Client Onboarding Checklist</div>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                  {activeOrg.onboardingTemplate.map((item) => (
                    <li
                      key={item.title}
                      className="flex items-center justify-between gap-2 rounded-lg bg-ivory/70 px-3 py-2"
                    >
                      <span>{item.title}</span>
                      <StatusBadge>{item.category}</StatusBadge>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>

            {/* Automatic Business Rules */}
            <Card className="p-5 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-pine" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-pine">Automatic Business Rules</h2>
                </div>
                <StatusBadge tone="lime">
                  {orgRules.filter((r) => r.enabled).length} Active
                </StatusBadge>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Simple rules that automate repetitive handoffs and reminders.
              </p>

              <div className="mt-4 space-y-3">
                {orgRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-pine">{rule.name}</span>
                        <span className="text-xs text-slate-600 tabular-nums">
                          ({rule.executionCount} times run)
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600">
                        {rule.trigger} ({rule.condition.toLowerCase()}) → {rule.action.toLowerCase()}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleAutomationRule(rule.id)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        rule.enabled
                          ? 'bg-pine text-lime-brand'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {rule.enabled ? 'On' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
};
