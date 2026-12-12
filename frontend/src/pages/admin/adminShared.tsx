import React, { useEffect, useId, useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

/** Unified select input styling with reliable light/dark contrast. */
export const adminSelectCls =
  'w-full rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 shadow-soft-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 transition-all cursor-pointer';

/** Shared elevated surface card for Admin sections, tables, and filter toolbars. */
export const adminSurfaceCls =
  'bg-white dark:bg-slate-900/95 border border-slate-200/85 dark:border-slate-800 rounded-2xl shadow-soft-sm';

/** Table header row styling consistent with TalentBridge dashboards. */
export const adminTableHeadCls =
  'border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/50 text-[11px] font-bold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400';

/** Inline dismissible success banner (preserves page-specific data-testid hooks). */
export const AdminToastBanner: React.FC<{
  message: string | null;
  onDismiss: () => void;
  testId?: string;
}> = ({ message, onDismiss, testId }) => {
  const { language } = useLanguage();
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid={testId}
      className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300/80 dark:border-emerald-800 px-4 py-3 text-sm font-semibold text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-3 shadow-soft-xs"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span className="truncate sm:whitespace-normal">{message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={language === 'vi' ? 'Đóng thông báo' : 'Dismiss notification'}
        className="p-1 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export interface AdminKpiCardProps {
  label: string;
  value: React.ReactNode;
  caption?: string;
  icon: React.ElementType;
  tone?: 'emerald' | 'teal' | 'cyan' | 'sky' | 'amber' | 'rose' | 'slate';
  active?: boolean;
  onClick?: () => void;
  valueTestId?: string;
}

const KPI_ICON_TONE: Record<NonNullable<AdminKpiCardProps['tone']>, string> = {
  emerald: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
  teal: 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400',
  cyan: 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400',
  sky: 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400',
  amber: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400',
  rose: 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400',
  slate: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
};

const KPI_VALUE_TONE: Record<NonNullable<AdminKpiCardProps['tone']>, string> = {
  emerald: 'text-emerald-600 dark:text-emerald-400',
  teal: 'text-teal-600 dark:text-teal-400',
  cyan: 'text-cyan-600 dark:text-cyan-400',
  sky: 'text-sky-600 dark:text-sky-400',
  amber: 'text-amber-600 dark:text-amber-400',
  rose: 'text-rose-600 dark:text-rose-400',
  slate: 'text-slate-900 dark:text-white',
};

const KPI_ACTIVE_TONE: Record<NonNullable<AdminKpiCardProps['tone']>, string> = {
  emerald: 'bg-emerald-50/65 dark:bg-emerald-950/35 border-emerald-400 dark:border-emerald-600 ring-1 ring-emerald-500/20',
  teal: 'bg-teal-50/65 dark:bg-teal-950/35 border-teal-400 dark:border-teal-600 ring-1 ring-teal-500/20',
  cyan: 'bg-cyan-50/65 dark:bg-cyan-950/35 border-cyan-400 dark:border-cyan-600 ring-1 ring-cyan-500/20',
  sky: 'bg-sky-50/65 dark:bg-sky-950/35 border-sky-400 dark:border-sky-600 ring-1 ring-sky-500/20',
  amber: 'bg-amber-50/65 dark:bg-amber-950/35 border-amber-400 dark:border-amber-600 ring-1 ring-amber-500/20',
  rose: 'bg-rose-50/65 dark:bg-rose-950/35 border-rose-400 dark:border-rose-600 ring-1 ring-rose-500/20',
  slate: 'bg-emerald-50/65 dark:bg-emerald-950/35 border-emerald-400 dark:border-emerald-600 ring-1 ring-emerald-500/20',
};

/** Harmonious KPI summary card shared across all Admin pages. */
export const AdminKpiCard: React.FC<AdminKpiCardProps> = ({
  label,
  value,
  caption,
  icon: Icon,
  tone = 'slate',
  active = false,
  onClick,
  valueTestId,
}) => {
  const base = `w-full text-left rounded-2xl border p-4 sm:p-5 transition-all ${
    active
      ? `${KPI_ACTIVE_TONE[tone]} shadow-soft-sm`
      : `bg-white dark:bg-slate-900/95 border-slate-200/85 dark:border-slate-800 shadow-soft-sm ${
          onClick ? 'hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-card-hover' : ''
        }`
  }`;

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400 leading-snug">
          {label}
        </span>
        <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${KPI_ICON_TONE[tone]}`}>
          <Icon className="w-4 h-4" />
        </span>
      </div>
      <div className={`mt-2 text-2xl font-extrabold tabular-nums ${KPI_VALUE_TONE[tone]}`} data-testid={valueTestId}>
        {value}
      </div>
      {caption && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">{caption}</p>}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={`${base} cursor-pointer`}>
        {content}
      </button>
    );
  }
  return <div className={base}>{content}</div>;
};

/** Accessible modal dialog for Admin inspectors and forms (Escape key, ARIA, scroll lock). */
export const AdminModal: React.FC<{
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  onClose: () => void;
  footer?: React.ReactNode;
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl';
  children: React.ReactNode;
}> = ({ title, subtitle, icon, onClose, footer, maxWidth = 'lg', children }) => {
  const { language } = useLanguage();
  const titleId = useId();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const widthCls = {
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  }[maxWidth];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${widthCls} bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-soft-xl my-4 max-h-[90vh] flex flex-col overflow-hidden`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {icon && <div className="shrink-0">{icon}</div>}
            <div className="min-w-0">
              <h3 id={titleId} className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
                {title}
              </h3>
              {subtitle && <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{subtitle}</div>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'vi' ? 'Đóng hộp thoại' : 'Close dialog'}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

/** Client-side pagination state helper that resets to page 0 when filtered size shrinks. */
export function useClientPagination<T>(items: T[], pageSize: number) {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const pageItems = useMemo(() => {
    const start = safePage * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  return {
    page: safePage,
    setPage,
    totalPages,
    pageItems,
    totalItems: items.length,
    pageSize,
    resetPage: () => setPage(0),
  };
}

/** Compact pagination bar for Admin tables and card grids. */
export const AdminPaginationBar: React.FC<{
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onChange: (p: number) => void;
  itemLabelVi?: string;
  itemLabelEn?: string;
}> = ({ page, totalPages, totalItems, pageSize, onChange, itemLabelVi = 'mục', itemLabelEn = 'items' }) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  if (totalItems === 0) return null;

  const start = page * pageSize + 1;
  const end = Math.min(totalItems, (page + 1) * pageSize);

  const pages: number[] = [];
  const winStart = Math.max(0, Math.min(page - 2, totalPages - 5));
  for (let i = winStart; i < Math.min(totalPages, winStart + 5); i++) pages.push(i);

  const btnBase =
    'min-w-[34px] h-[34px] px-2 rounded-xl text-xs font-bold inline-flex items-center justify-center border transition-colors';
  const btnIdle =
    'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-400';

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 no-print">
      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
        {isVi
          ? `Hiển thị ${start}–${end} / ${totalItems} ${itemLabelVi}`
          : `Showing ${start}–${end} of ${totalItems} ${itemLabelEn}`}
      </p>

      {totalPages > 1 && (
        <nav className="flex items-center gap-1" aria-label={isVi ? 'Phân trang' : 'Pagination'}>
          <button
            type="button"
            disabled={page === 0}
            onClick={() => onChange(page - 1)}
            aria-label={isVi ? 'Trang trước' : 'Previous page'}
            className={`${btnBase} ${btnIdle} disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {winStart > 0 && (
            <>
              <button type="button" onClick={() => onChange(0)} className={`${btnBase} ${btnIdle}`}>
                1
              </button>
              {winStart > 1 && <span className="px-1 text-xs text-slate-400">…</span>}
            </>
          )}

          {pages.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={`${btnBase} ${
                p === page
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-soft-xs'
                  : btnIdle
              }`}
            >
              {p + 1}
            </button>
          ))}

          {winStart + 5 < totalPages && (
            <>
              {winStart + 5 < totalPages - 1 && <span className="px-1 text-xs text-slate-400">…</span>}
              <button type="button" onClick={() => onChange(totalPages - 1)} className={`${btnBase} ${btnIdle}`}>
                {totalPages}
              </button>
            </>
          )}

          <button
            type="button"
            disabled={page >= totalPages - 1}
            onClick={() => onChange(page + 1)}
            aria-label={isVi ? 'Trang sau' : 'Next page'}
            className={`${btnBase} ${btnIdle} disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>
      )}
    </div>
  );
};

/** Formats salary ranges accurately for both VND and USD (never outputs empty or 0M for USD). */
export function formatAdminJobSalary(
  minSalary?: number | null,
  maxSalary?: number | null,
  currency?: string | null,
  isNegotiable?: boolean | null,
  isVi = true
): string {
  if (isNegotiable || (minSalary == null && maxSalary == null)) {
    return isVi ? 'Thỏa thuận' : 'Negotiable';
  }
  const cur = (currency || 'VND').toUpperCase();
  if (cur === 'USD') {
    const fmt = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
    if (minSalary != null && maxSalary != null) return `${fmt(minSalary)} – ${fmt(maxSalary)}`;
    if (minSalary != null) return isVi ? `Từ ${fmt(minSalary)}` : `From ${fmt(minSalary)}`;
    if (maxSalary != null) return isVi ? `Tới ${fmt(maxSalary)}` : `Up to ${fmt(maxSalary)}`;
  }
  // Default VND
  const toM = (n: number) => {
    const val = n >= 100_000 ? n / 1_000_000 : n;
    return Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, '');
  };
  const unit = isVi ? ' triệu' : 'M VND';
  if (minSalary != null && maxSalary != null) return `${toM(minSalary)} – ${toM(maxSalary)}${unit}`;
  if (minSalary != null) return isVi ? `Từ ${toM(minSalary)}${unit}` : `From ${toM(minSalary)}${unit}`;
  if (maxSalary != null) return isVi ? `Tới ${toM(maxSalary)}${unit}` : `Up to ${toM(maxSalary)}${unit}`;
  return isVi ? 'Thỏa thuận' : 'Negotiable';
}
