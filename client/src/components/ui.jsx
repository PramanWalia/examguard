import { Eye, EyeOff, X } from 'lucide-react';
import { forwardRef, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

import { DeleteButton } from './DeleteButton';
import { cn } from '../utils/cn';
import { initials } from '../utils/format';

export const PageHeader = ({ kicker, title, description, actions, children }) => (
  <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
    <div className="min-w-0 flex-[1_1_18rem]">
      {kicker && <p className="mb-2 text-[13px] font-medium text-brand-700 dark:text-brand-300">{kicker}</p>}
      <h1 className="text-balance text-[30px] font-semibold tracking-[-.04em] leading-tight text-slate-950 dark:text-white sm:text-4xl">{title}</h1>
      {description && <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>}
      {children}
    </div>
    {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
  </header>
);

const badgeClasses = {
  slate: 'badge-slate', green: 'badge-green', amber: 'badge-amber',
  red: 'badge-red', brand: 'badge-brand',
};

export const Badge = ({ tone = 'slate', children, className }) => (
  <span className={cn(badgeClasses[tone] || badgeClasses.slate, className)}>{children}</span>
);

export const StatCard = ({ label, value, hint }) => (
  <div className="stat-card">
    <p className="stat-label">{label}</p>
    <p className="stat-value" key={typeof value === "number" ? value : undefined}>{value}</p>
    {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
  </div>
);

export const Avatar = ({ name, size = 'md' }) => (
  <span
    aria-hidden="true"
    className={cn(
      'inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-800 dark:bg-brand-950 dark:text-brand-200',
      size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-12 w-12 text-base' : 'h-10 w-10 text-xs',
    )}
  >
    {initials(name)}
  </span>
);

export const Field = ({ label, htmlFor, error, hint, required, children, className }) => (
  <div className={className}>
    {label && (
      <label className="label" htmlFor={htmlFor}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    {children}
    {hint && !error && <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    {error && <p role="alert" className="field-error">{error}</p>}
  </div>
);

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return <input className={cn('input', className)} ref={ref} {...props} />;
});

export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select className={cn('select', className)} ref={ref} {...props}>
      {children}
    </select>
  );
});

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return <textarea className={cn('textarea', className)} ref={ref} {...props} />;
});

export const Toggle = ({ checked, onChange, label, description, disabled }) => (
  <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
    <span>
      <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</span>
      {description && <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{description}</span>}
    </span>
    <button
      aria-checked={checked}
      aria-label={label}
      className={cn(
        'relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors',
        checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700',
      )}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      role="switch"
      type="button"
    >
      <span
        className={cn(
          'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0.5',
        )}
      />
    </button>
  </label>
);

export const Modal = ({ open, onClose, title, description, children, footer, size = 'md' }) => {
  const cardRef = useRef(null);
  const previousFocus = useRef(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    previousFocus.current = document.activeElement;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const initialFocus = cardRef.current?.querySelector('[data-focus-first]') ||
      cardRef.current?.querySelector('input, select, textarea, button, [href], [tabindex]:not([tabindex="-1"])');
    initialFocus?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(
        cardRef.current?.querySelectorAll(
          'input, select, textarea, button, [href], [tabindex]:not([tabindex="-1"])',
        ) || [],
      ).filter((element) => !element.disabled && element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = originalOverflow;
      previousFocus.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      aria-hidden="false"
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        aria-labelledby={titleId}
        aria-modal="true"
        className={cn('modal-card', size === 'lg' && 'sm:max-w-4xl', size === 'sm' && 'sm:max-w-md')}
        ref={cardRef}
        role="dialog"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white" id={titleId}>{title}</h2>
            {description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{description}</p>}
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            onClick={onClose}
            type="button"
          >
            <X />
          </button>
        </div>
        {children}
        {footer && <div className="sticky -bottom-5 z-10 -mx-5 -mb-5 mt-6 flex flex-col-reverse gap-2 border-t border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:-bottom-6 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
};

export const ConfirmDialog = ({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false, busy = false }) => (
  <Modal
    footer={
      <>
        <button className="btn-secondary" disabled={busy} onClick={onClose} type="button">Cancel</button>
        {danger ? (
          <DeleteButton busy={busy} label={confirmLabel} onConfirm={onConfirm} />
        ) : (
          <button className="btn-primary" disabled={busy} onClick={onConfirm} type="button">
            {busy ? 'Working…' : confirmLabel}
          </button>
        )}
      </>
    }
    onClose={onClose}
    open={open}
    size="sm"
    title={title}
  >
    <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">{message}</p>
    {danger && <p className="muted mt-3">Hold and release to delete, or select the button twice to confirm.</p>}
  </Modal>
);

export const Pagination = ({ meta, onPageChange, label = 'items' }) => {
  if (!meta?.totalPages || meta.totalPages <= 1) return null;
  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-400 sm:flex-row">
      <p>
        Page {meta.page} of {meta.totalPages} · {meta.total} {label}
      </p>
      <div className="flex gap-2">
        <button className="btn-secondary btn-sm" disabled={!meta.hasPreviousPage} onClick={() => onPageChange(meta.page - 1)} type="button">
          Previous
        </button>
        <button className="btn-secondary btn-sm" disabled={!meta.hasNextPage} onClick={() => onPageChange(meta.page + 1)} type="button">
          Next
        </button>
      </div>
    </div>
  );
};

export const Tabs = ({ tabs, value, onChange }) => (
  <div aria-label="View" className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-slate-900" role="tablist">
    {tabs.map((tab) => (
      <button
        aria-selected={value === tab.value}
        className={cn(
          'flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors',
          value === tab.value
            ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-800 dark:text-white'
            : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white',
        )}
        key={tab.value}
        onClick={() => onChange(tab.value)}
        role="tab"
        type="button"
      >
        {tab.label}
        {tab.count !== undefined && <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-xs dark:bg-slate-700">{tab.count}</span>}
      </button>
    ))}
  </div>
);

export const Spinner = ({ label = 'Loading' }) => (
  <span className="inline-flex items-center gap-2">
    <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
    <span className="sr-only">{label}</span>
  </span>
);

export const ProgressBar = ({ value, max = 100, label }) => {
  const percent = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>{label}</span>
        <span>{Math.round(percent)}%</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className="h-full rounded-full bg-brand-600 " style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
};

export const CopyButton = ({ value, onCopy, label = 'Copy' }) => (
  <button className="btn-secondary btn-sm" onClick={() => onCopy(value)} type="button">
    {label}
  </button>
);

export { Eye as EyeIcon, EyeOff as EyeOffIcon };
