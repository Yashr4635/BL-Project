import React from 'react';
import { Bot, Cpu, UserCheck } from 'lucide-react';
import { ActivityEvent } from '../../types/domain';
import { formatDateTimeShort } from '../../lib/formatters';
import { StatusBadge } from '../ui/Primitives';

export const ActivityTimeline: React.FC<{
  events: ActivityEvent[];
  maxItems?: number;
}> = ({ events, maxItems }) => {
  const list = maxItems ? events.slice(0, maxItems) : events;

  if (list.length === 0) {
    return (
      <p className="py-4 text-xs text-slate-muted">
        No connected lifecycle events recorded yet for this record.
      </p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-slate-200 pl-5">
      {list.map((ev) => {
        const icon =
          ev.actorType === 'ai' ? (
            <Bot className="h-3.5 w-3.5 text-pine" />
          ) : ev.actorType === 'system' ? (
            <Cpu className="h-3.5 w-3.5 text-teal-700" />
          ) : (
            <UserCheck className="h-3.5 w-3.5 text-pine" />
          );

        return (
          <li key={ev.id} className="relative">
            <span className="absolute -left-[29px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white">
              {icon}
            </span>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StatusBadge tone={ev.actorType === 'ai' ? 'teal' : ev.actorType === 'system' ? 'lime' : 'neutral'}>
                  {ev.stageTag}
                </StatusBadge>
                <span className="text-xs font-medium text-pine">{ev.actorName}</span>
              </div>
              <span className="text-[11px] text-slate-muted tabular-nums">
                {formatDateTimeShort(ev.timestamp)}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{ev.summary}</p>
          </li>
        );
      })}
    </ol>
  );
};
