import React, { useEffect, useId, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

/* ============================================================================
 * Unified Enterprise Admin Design Tokens (Operate Mode)
 * Reuses TalentBridge palette (#F6F5F0 / #151513 / #FFFFFF / #1C1B19 / #15614B)
 * ========================================================================== */

/** Primary workspace content wrapper inside AdminLayout. */
export const adminPageCls = 'max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5';

/** Flat, hairline-bordered enterprise surface container (tables, panels, strips). */
export const adminSurfaceCls =
  'bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-xl';

/** Standardized 36px search/text input for Admin toolbars & forms. */
export const adminInputCls =
  'w-full h-9 rounded-lg border border-slate-200/95 dark:border-slate-700/90 bg-white dark:bg-[#151513] px-3 text-[13px] text-slate-900 dark:text-[#F2EFE9] placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 dark:focus:border-emerald-400 transition-colors';

/** Standardized 36px select input for Admin toolbars & forms. */
export const adminSelectCls =
  'w-full h-9 rounded-lg border border-slate-200/95 dark:border-slate-700/90 bg-white dark:bg-[#151513] px-3 text-[13px] font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 dark:focus:border-emerald-400 transition-colors cursor-pointer';

/** Standardized 36px textarea for Admin modals. */
export const adminTextareaCls =
  'w-full rounded-lg border border-slate-200/95 dark:border-slate-700/90 bg-white dark:bg-[#151513] px-3 py-2 text-[13px] text-slate-900 dark:text-[#F2EFE9] placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 dark:focus:border-emerald-400 transition-colors';

/** Primary CTA button (36px, restrained medium weight). */
export const adminBtnPrimary =
  'inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] text-[13px] font-medium text-white dark:text-[#151513] hover:bg-emerald-700 dark:hover:bg-white transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap';

/** Secondary neutral button (36px). */
export const adminBtnSecondary =
  'inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/95 dark:border-slate-700/90 bg-white dark:bg-[#1C1B19] text-[13px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap';

/** Low-chrome inline table row actions (28px height). */
export const adminRowBtn =
  'inline-flex items-center justify-center gap-1 h-7 px-2 2xl:px-2.5 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed';

export const adminRowBtnAccent =
  'inline-flex items-center justify-center gap-1 h-7 px-2 2xl:px-2.5 rounded-md text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/70 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed';

export const adminRowBtnWarn =
  'inline-flex items-center justify-center gap-1 h-7 px-2 2xl:px-2.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 bg-[#FAF9F5] dark:bg-[#23221F] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300/85 dark:border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed';

export const adminRowBtnDanger =
  'inline-flex items-center justify-center gap-1 h-7 px-2 2xl:px-2.5 rounded-md text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/60 border border-rose-200/80 dark:border-rose-800/70 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed';

export const adminRowBtnSolid =
  'inline-flex items-center justify-center gap-1 h-7 px-2 2xl:px-2.5 rounded-md text-xs font-medium bg-emerald-600 hover:bg-emerald-700 dark:bg-[#F2EFE9] dark:hover:bg-white text-white dark:text-[#151513] transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed';

/** Table header row styling consistent across all enterprise tables. */
export const adminTableHeadCls =
  'border-b border-slate-200/85 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614] text-[11.5px] font-medium text-slate-500 dark:text-slate-400';

/* ============================================================================
 * Clean Date/Time Formatter (fixes vi-VN concatenated timestamp bug)
 * ========================================================================== */
export function formatAdminDateTime(iso?: string | null, isVi = true): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return isVi ? `${dd}/${mm}/${yyyy} · ${hh}:${min}` : `${yyyy}-${mm}-${dd} · ${hh}:${min}`;
}

/* ============================================================================
 * Restrained Enterprise Status Badge (strictly 4 semantic tones, dot-led)
 * ========================================================================== */
export type AdminStatusTone = 'emerald' | 'amber' | 'rose' | 'slate';

const STATUS_BADGE_TONE: Record<AdminStatusTone, { wrap: string; dot: string }> = {
  emerald: {
    wrap: 'bg-emerald-50/85 dark:bg-emerald-950/55 text-emerald-800 dark:text-emerald-300 border-emerald-200/75 dark:border-emerald-800/70',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  amber: {
    wrap: 'bg-amber-50/90 dark:bg-amber-950/55 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/70',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  rose: {
    wrap: 'bg-rose-50/90 dark:bg-rose-950/55 text-rose-800 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/70',
    dot: 'bg-rose-500 dark:bg-rose-400',
  },
  slate: {
    wrap: 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border-slate-200/85 dark:border-slate-700',
    dot: 'bg-slate-400 dark:bg-slate-500',
  },
};

export const AdminStatusBadge: React.FC<{
  tone: AdminStatusTone;
  children: React.ReactNode;
}> = ({ tone, children }) => {
  const s = STATUS_BADGE_TONE[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap ${s.wrap}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${s.dot}`} aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
};

/* ============================================================================
 * Unified Hairline-Divided Metric Strip (replaces bloated multi-card KPI rows)
 * ========================================================================== */
export interface AdminMetricItem {
  key?: string;
  label: string;
  value: React.ReactNode;
  meta?: React.ReactNode;
  tone?: 'neutral' | 'emerald' | 'amber' | 'rose';
  active?: boolean;
  onClick?: () => void;
  to?: string;
  valueTestId?: string;
}

const METRIC_VALUE_TONE: Record<NonNullable<AdminMetricItem['tone']>, string> = {
  neutral: 'text-slate-900 dark:text-[#F2EFE9]',
  emerald: 'text-emerald-700 dark:text-emerald-400',
  amber: 'text-amber-700 dark:text-amber-400',
  rose: 'text-rose-700 dark:text-rose-400',
};

export const AdminMetricStrip: React.FC<{
  items: AdminMetricItem[];
}> = ({ items }) => {
  const colsCls =
    items.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : items.length === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-2 lg:grid-cols-4';

  return (
    <div
      className={`border border-slate-200/90 dark:border-slate-800 rounded-xl overflow-hidden grid ${colsCls} gap-px bg-slate-200/85 dark:bg-slate-800`}
    >
      {items.map((item, idx) => {
        const tone = item.tone ?? 'neutral';
        const interactive = Boolean(item.onClick || item.to);
        const cellCls = `w-full text-left px-4 py-3.5 transition-colors relative flex flex-col justify-between min-w-0 ${
          item.active
            ? 'bg-emerald-50/75 dark:bg-[#19231F]'
            : `bg-white dark:bg-[#1C1B19] ${interactive ? 'hover:bg-[#FAF9F5] dark:hover:bg-[#23221F]' : ''}`
        }`;

        const inner = (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                {item.label}
              </span>
              {item.active && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
              )}
            </div>
            <div
              className={`mt-1.5 text-[22px] font-semibold tracking-[-0.02em] tabular-nums leading-tight ${METRIC_VALUE_TONE[tone]}`}
              data-testid={item.valueTestId}
            >
              {item.value}
            </div>
            {item.meta && (
              <div className="mt-1 text-[11.5px] leading-snug text-slate-500 dark:text-slate-400 tabular-nums">
                {item.meta}
              </div>
            )}
          </>
        );

        const k = item.key ?? `${item.label}-${idx}`;
        if (item.to) {
          return (
            <Link key={k} to={item.to} className={`${cellCls} group`}>
              {inner}
            </Link>
          );
        }
        if (item.onClick) {
          return (
            <button
              key={k}
              type="button"
              onClick={item.onClick}
              aria-pressed={item.active}
              className={`${cellCls} cursor-pointer`}
            >
              {inner}
            </button>
          );
        }
        return (
          <div key={k} className={cellCls}>
            {inner}
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * Inline Dismissible Status Banner (preserves page-specific data-testid hooks)
 * ========================================================================== */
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
      className="rounded-xl bg-emerald-50/90 dark:bg-emerald-950/60 border border-emerald-200/90 dark:border-emerald-800/80 px-3.5 py-2.5 text-[13px] font-medium text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2 min-w-0">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span className="truncate sm:whitespace-normal">{message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={language === 'vi' ? 'Đóng thông báo' : 'Dismiss notification'}
        className="p-1 rounded-md text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors shrink-0 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

/* ============================================================================
 * Compatibility Export: AdminKpiCard (retained cleanly for any external caller)
 * ========================================================================== */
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

export const AdminKpiCard: React.FC<AdminKpiCardProps> = ({
  label,
  value,
  caption,
  tone = 'slate',
  active = false,
  onClick,
  valueTestId,
}) => {
  const mapped: AdminMetricItem['tone'] =
    tone === 'amber' ? 'amber' : tone === 'rose' ? 'rose' : tone === 'emerald' ? 'emerald' : 'neutral';
  return (
    <AdminMetricStrip
      items={[{ label, value, meta: caption, tone: mapped, active, onClick, valueTestId }]}
    />
  );
};

/* ============================================================================
 * Enterprise Inspector & Form Modal (Escape key, ARIA, crisp 12px radius)
 * ========================================================================== */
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

  const modalNode = (
    <div
      className="fixed inset-0 z-[100] bg-[#151513]/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${widthCls} bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-soft-xl my-4 max-h-[90vh] flex flex-col overflow-hidden`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {icon && <div className="shrink-0">{icon}</div>}
            <div className="min-w-0">
              <h3 id={titleId} className="font-editorial text-lg font-medium text-slate-900 dark:text-[#F2EFE9] truncate">
                {title}
              </h3>
              {subtitle && <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{subtitle}</div>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'vi' ? 'Đóng hộp thoại' : 'Close dialog'}
            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614] flex flex-wrap items-center justify-between gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};

/* ============================================================================
 * Client Pagination Hook & Compact Table Footer Bar
 * ========================================================================== */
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
    'min-w-[30px] h-[30px] px-2 rounded-md text-xs font-medium inline-flex items-center justify-center border transition-colors cursor-pointer tabular-nums';
  const btnIdle =
    'bg-white dark:bg-[#1C1B19] border-slate-200/90 dark:border-slate-700/90 text-slate-600 dark:text-slate-300 hover:border-slate-400 hover:text-slate-900 dark:hover:text-white';

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5]/80 dark:bg-[#171614] no-print">
      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
        {isVi
          ? `Hiển thị ${start}–${end} trên ${totalItems} ${itemLabelVi}`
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
            <ChevronLeft className="w-3.5 h-3.5" />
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
                  ? 'bg-emerald-600 dark:bg-[#F2EFE9] border-emerald-600 dark:border-[#F2EFE9] text-white dark:text-[#151513]'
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
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
};

/* ============================================================================
 * Accurate Multi-Currency Job Salary Formatter
 * ========================================================================== */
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
  const toM = (n: number) => {
    const val = n >= 100_000 ? n / 1_000_000 : n;
    return Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, '');
  };
  const unit = isVi ? ' tr' : 'M VND';
  if (minSalary != null && maxSalary != null) return `${toM(minSalary)}–${toM(maxSalary)}${unit}`;
  if (minSalary != null) return isVi ? `Từ ${toM(minSalary)}${unit}` : `From ${toM(minSalary)}${unit}`;
  if (maxSalary != null) return isVi ? `Tới ${toM(maxSalary)}${unit}` : `Up to ${toM(maxSalary)}${unit}`;
  return isVi ? 'Thỏa thuận' : 'Negotiable';
}
