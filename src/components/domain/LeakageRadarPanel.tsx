import React from 'react';
import { AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LeakageAlert } from '../../types/domain';
import { formatINR } from '../../lib/formatters';
import { Button, Card, StatusBadge } from '../ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';
import { getRoleDefinition } from '../../lib/permissions';

export const LeakageRadarPanel: React.FC<{
  alerts: LeakageAlert[];
  compact?: boolean;
}> = ({ alerts, compact = false }) => {
  const navigate = useNavigate();
  const { db } = useAppStore();
  const roleDef = getRoleDefinition(db.activeRole);

  // Respect role-based access: hide overdue invoice details and rupee exposures from non-finance roles
  const authorizedAlerts = roleDef.canViewFinance
    ? alerts
    : alerts.filter((a) => a.category !== 'Overdue Invoice');

  const visible = compact ? authorizedAlerts.slice(0, 4) : authorizedAlerts;

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <h2 className="text-base font-semibold text-pine">Revenue Leakage Radar</h2>
            <StatusBadge tone={authorizedAlerts.length > 0 ? 'amber' : 'emerald'}>
              {authorizedAlerts.length}{' '}
              {authorizedAlerts.length === 1 ? 'priority item' : 'priority items'}
            </StatusBadge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Highlights stalled deals, missed follow-ups, at-risk projects, and overdue payments
            requiring attention.
            {roleDef.canViewFinance
              ? ' Listed amounts show the affected deal, invoice, or project value (not cumulative cash losses).'
              : ''}
          </p>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>No operational risks detected across active records for your role.</span>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {visible.map((alert) => (
            <div
              key={alert.id}
              className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-ivory/40 p-3.5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone={alert.severity === 'High' ? 'red' : 'amber'}>
                    {alert.severity} Priority
                  </StatusBadge>
                  <span className="text-[11px] font-medium uppercase tracking-wide text-slate-muted">
                    {alert.category}
                  </span>
                  {roleDef.canViewFinance && alert.financialImpactInr !== undefined && (
                    <span className="text-xs font-semibold text-pine tabular-nums">
                      Affected value: {formatINR(alert.financialImpactInr)}
                    </span>
                  )}
                </div>
                <div className="text-sm font-medium text-pine">{alert.title}</div>
                <p className="text-xs text-slate-muted">{alert.whyItMatters}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => navigate(alert.targetRoute)}
              >
                {alert.recommendedAction}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
