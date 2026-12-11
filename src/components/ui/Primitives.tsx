import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, Lock, X } from 'lucide-react';
import { ToastItem } from '../../store/AppStoreContext';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'outlineDark' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine';

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-pine text-white hover:bg-pine-light shadow-subtle',
    secondary: 'bg-lime-brand text-pine hover:bg-lime-hover border border-pine/10 font-semibold',
    outline: 'bg-white text-pine border border-slate-300 hover:bg-ivory',
    outlineDark: 'bg-transparent text-white border border-white/30 hover:bg-white/10',
    ghost: 'text-pine hover:bg-pine/5',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };

  const sizes: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
};

export type BadgeTone = 'neutral' | 'pine' | 'lime' | 'teal' | 'amber' | 'red' | 'emerald';

export const StatusBadge: React.FC<{
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}> = ({ children, tone = 'neutral', className = '' }) => {
  const tones: Record<BadgeTone, string> = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    pine: 'bg-pine text-white border-pine',
    lime: 'bg-lime-brand text-pine border-pine/15 font-semibold',
    teal: 'bg-teal-soft text-pine border-teal-brand/30',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

export function toneForStatus(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (s === 'paid' || s === 'won' || s === 'delivered' || s === 'resolved' || s === 'positive' || s === 'approved') {
    return 'emerald';
  }
  if (s === 'overdue' || s === 'at risk' || s === 'urgent' || s === 'high' || s === 'lost') {
    return 'red';
  }
  if (s === 'ai draft ready' || s === 'ai qualified' || s === 'in progress') {
    return 'teal';
  }
  if (s === 'partially paid' || s === 'needs reply' || s === 'medium' || s === 'proposal sent' || s === 'open') {
    return 'amber';
  }
  return 'neutral';
}

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const hasCustomBg = /\bbg-/.test(className);
  const hasCustomBorder = /\bborder-(?!t-|b-|l-|r-|x-|y-)/.test(className);
  return (
    <div
      className={`rounded-xl shadow-subtle ${hasCustomBorder ? 'border' : 'border border-slate-200/80'} ${
        hasCustomBg ? '' : 'bg-white'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const StatCard: React.FC<{
  label: string;
  value: string;
  sublabel?: string;
  icon?: React.ReactNode;
  highlight?: boolean;
}> = ({ label, value, sublabel, icon, highlight }) => (
  <Card className={`p-4 ${highlight ? 'border-pine/30 bg-ivory/60' : ''}`}>
    <div className="flex items-start justify-between gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-slate-muted">{label}</span>
      {icon && <span className="text-pine/70">{icon}</span>}
    </div>
    <div className="mt-2 text-2xl font-semibold tracking-tight text-pine tabular-nums">{value}</div>
    {sublabel && <div className="mt-1 text-xs text-slate-muted">{sublabel}</div>}
  </Card>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-ivory/50 px-6 py-10 text-center">
    {icon && <div className="mb-3 rounded-lg bg-white p-2.5 text-slate-muted shadow-subtle">{icon}</div>}
    <h3 className="text-sm font-semibold text-pine">{title}</h3>
    <p className="mt-1 max-w-sm text-xs text-slate-muted">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const DetailDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-pine/35 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-pine">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-muted hover:bg-slate-100 hover:text-pine"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export const ModalDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-pine/40 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-pine">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-muted hover:bg-slate-100 hover:text-pine"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
};

export const RestrictedAccessNotice: React.FC<{
  moduleName: string;
  currentRoleLabel: string;
  onSwitchToAdmin?: () => void;
}> = ({ moduleName, currentRoleLabel, onSwitchToAdmin }) => (
  <Card className="mx-auto max-w-xl p-8 text-center">
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
      <Lock className="h-5 w-5" />
    </div>
    <h2 className="mt-4 text-lg font-semibold text-pine">Restricted Access — {moduleName}</h2>
    <p className="mt-2 text-sm text-slate-muted">
      You are currently viewing FlowPilot AI as <strong className="text-pine">{currentRoleLabel}</strong>.
      Sensitive financial records, invoicing ledgers, and profit analytics are restricted to authorized
      Organization Admins and Finance Managers.
    </p>
    <p className="mt-3 rounded-lg bg-ivory px-3 py-2 text-xs text-slate-muted">
      Prototype note: In production, this authorization is enforced server-side with tenant-scoped RBAC policies.
    </p>
    {onSwitchToAdmin && (
      <div className="mt-5">
        <Button variant="primary" onClick={onSwitchToAdmin}>
          Switch Demo Role to Organization Admin
        </Button>
      </div>
    )}
  </Card>
);

export const ToastContainer: React.FC<{
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg"
          role="status"
        >
          {t.tone === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />}
          {t.tone === 'info' && <Info className="mt-0.5 h-4 w-4 shrink-0 text-pine" />}
          {t.tone === 'warning' && <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />}
          <div className="flex-1">
            <p className="text-xs font-semibold text-pine">{t.title}</p>
            {t.description && <p className="mt-0.5 text-xs text-slate-muted">{t.description}</p>}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            className="rounded p-0.5 text-slate-400 hover:text-pine"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
