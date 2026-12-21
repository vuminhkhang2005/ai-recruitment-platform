import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Loader2, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

/** Official brand marks shipped in /public/logos. They take precedence over the API logo URL. */
const BRAND_LOGOS: { match: string[]; src: string; pad?: string }[] = [
  { match: ['vng'], src: '/logos/vng.svg' },
  { match: ['fpt'], src: '/logos/fpt.svg' },
  { match: ['vinhomes'], src: '/logos/vinhomes.svg', pad: 'p-1' },
  { match: ['vinmec'], src: '/logos/vinmec.svg', pad: 'p-1' },
  { match: ['vinfast'], src: '/logos/vingroup.svg', pad: 'p-1' },
  { match: ['vinai', 'vingroup'], src: '/logos/vinai.svg' },
  { match: ['viettel'], src: '/logos/viettel.svg' },
  { match: ['momo'], src: '/logos/momo.svg', pad: 'p-1' },
  { match: ['shopee'], src: '/logos/shopee.svg', pad: 'p-1.5' },
  { match: ['techcombank', 'tcb'], src: '/logos/techcombank-icon.png', pad: 'p-1' },
  { match: ['grab'], src: '/logos/grab.svg', pad: 'p-1.5' },
  { match: ['unilever'], src: '/logos/unilever.svg', pad: 'p-1' },
  { match: ['pwc', 'pricewaterhouse'], src: '/logos/pwc.svg', pad: 'p-1' },
  { match: ['gemadept'], src: '/logos/gemadept.svg', pad: 'p-1' },
  { match: ['vus', 'vietnam usa society'], src: '/logos/vus.svg', pad: 'p-1' },
  { match: ['pnj', 'phu nhuan jewelry'], src: '/logos/pnj.svg', pad: 'p-1' },
  { match: ['golden gate'], src: '/logos/goldengate.svg', pad: 'p-1' },
  { match: ['onemount', 'one mount', 'vinid'], src: '/logos/onemount.svg', pad: 'p-1' },
  { match: ['tiki'], src: '/logos/tiki.png', pad: 'p-1' },
  { match: ['nab', 'national australia bank'], src: '/logos/nab.svg', pad: 'p-1' },
  { match: ['kms'], src: '/logos/kms.png', pad: 'p-1' },
  { match: ['nashtech', 'nash tech', 'harvey nash'], src: '/logos/nashtech.png', pad: 'p-1' },
  { match: ['axon'], src: '/logos/axon.svg', pad: 'p-1' },
];

/** Official real headquarters/office cover photos shipped in /public/companies. */
const BRAND_BANNERS: { match: string[]; src: string }[] = [
  { match: ['vng'], src: '/companies/vng-campus.jpg' },
  { match: ['fpt'], src: '/companies/fpt-campus.png' },
  { match: ['viettel'], src: '/companies/viettel-hq.jpg' },
  { match: ['onemount', 'one mount', 'vinid'], src: '/companies/onemount-og.webp' },
  { match: ['momo'], src: '/companies/momo-hq.jpg' },
  { match: ['nab', 'national australia bank'], src: '/companies/nab-hq.jpg' },
  { match: ['tiki'], src: '/companies/tiki-hq.jpg' },
  { match: ['kms'], src: '/companies/kms-hq.jpg' },
  { match: ['nashtech', 'nash tech', 'harvey nash'], src: '/companies/nashtech-hq.jpg' },
  { match: ['axon'], src: '/companies/axon-hq.jpg' },
  { match: ['vinhomes'], src: '/companies/vinhomes-hq.jpg' },
  { match: ['vinmec'], src: '/companies/vinmec-hq.jpg' },
  { match: ['vinai', 'vingroup', 'vinfast'], src: '/companies/landmark81-vinai.jpg' },
  { match: ['techcombank', 'tcb'], src: '/companies/techcombank-hq.jpg' },
  { match: ['shopee'], src: '/companies/shopee-hq.jpg' },
  { match: ['grab'], src: '/companies/grab-hq.jpg' },
  { match: ['unilever'], src: '/companies/unilever-hq.jpg' },
  { match: ['pwc', 'pricewaterhouse'], src: '/companies/pwc-hq.jpg' },
  { match: ['gemadept'], src: '/companies/gemadept-hq.jpg' },
  { match: ['vus', 'vietnam usa society'], src: '/companies/vus-hq.jpg' },
  { match: ['pnj', 'phu nhuan jewelry'], src: '/companies/pnj-hq.jpg' },
  { match: ['golden gate'], src: '/companies/goldengate-hq.jpg' },
];

export function resolveCompanyBanner(name: string, bannerUrl?: string | null): string | undefined {
  if (bannerUrl && bannerUrl.trim().length > 0) return bannerUrl;
  const lower = (name || '').toLowerCase();
  return BRAND_BANNERS.find((b) => b.match.some((m) => lower.includes(m)))?.src;
}

/** Restrained neutral initials tile for companies without a logo file. */
export const CompanyAvatar: React.FC<{ name: string; logoUrl?: string | null; size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' }> = ({
  name,
  logoUrl,
  size = 'md',
}) => {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const box = {
    xs: 'w-6 h-6 text-[9px] rounded-md',
    sm: 'w-10 h-10 text-xs rounded-xl',
    md: 'w-12 h-12 text-sm rounded-xl',
    lg: 'w-16 h-16 text-base rounded-xl',
    xl: 'w-24 h-24 text-xl rounded-xl',
  }[size];
  const lower = name.toLowerCase();
  const brand = BRAND_LOGOS.find((b) => b.match.some((m) => lower.includes(m)));
  const rawSrc = brand?.src ?? (logoUrl || undefined);
  const broken = Boolean(rawSrc && brokenSrc === rawSrc);
  if (rawSrc && !broken) {
    const pad = size === 'xs' ? 'p-0.5' : brand?.pad ?? 'p-1.5';
    return (
      <div
        className={`${box} bg-[#FFFFFF] ${pad} shrink-0 border border-slate-200 dark:border-slate-700/80 flex items-center justify-center overflow-hidden select-none`}
      >
        <img
          src={rawSrc}
          alt={name}
          className="w-full h-full object-contain pointer-events-none"
          onError={() => setBrokenSrc(rawSrc)}
        />
      </div>
    );
  }
  const initials = name
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <div
      className={`${box} bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shrink-0 font-medium flex items-center justify-center select-none`}
    >
      {initials}
    </div>
  );
};

export const Spinner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <Loader2 className={`w-5 h-5 animate-spin text-emerald-600 dark:text-emerald-400 stroke-[1.5] ${className}`} />
);

export const PageLoader: React.FC = () => (
  <div className="py-24 flex justify-center">
    <Spinner className="w-6 h-6" />
  </div>
);

export const EmptyState: React.FC<{ title: string; description?: string; action?: React.ReactNode; flat?: boolean }> = ({
  title,
  description,
  action,
  flat = false,
}) => (
  <div
    className={
      flat
        ? 'text-center py-14 px-6'
        : 'text-center py-16 px-6 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900'
    }
  >
    <p className="text-base font-medium text-slate-900 dark:text-slate-100">{title}</p>
    {description && <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">{description}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export const ErrorBox: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  return (
    <div role="alert" className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex items-center justify-between gap-4">
      <span>{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-medium underline shrink-0">
          {isVi ? 'Thử lại' : 'Retry'}
        </button>
      )}
    </div>
  );
};

export const Pagination: React.FC<{ page: number; totalPages: number; onChange: (p: number) => void }> = ({
  page,
  totalPages,
  onChange,
}) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  if (totalPages <= 1) return null;
  const pages: number[] = [];
  const start = Math.max(0, Math.min(page - 2, totalPages - 5));
  for (let i = start; i < Math.min(totalPages, start + 5); i++) pages.push(i);
  const btn = 'w-9 h-9 rounded-lg text-sm font-medium tabular-nums flex items-center justify-center border transition-colors duration-150';
  const idle =
    'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-900 dark:hover:text-white';
  return (
    <nav className="flex items-center justify-center gap-1.5 mt-10" aria-label={isVi ? 'Phân trang' : 'Pagination'}>
      <button className={`${btn} ${idle} disabled:opacity-40`} disabled={page === 0} onClick={() => onChange(page - 1)} aria-label={isVi ? 'Trang trước' : 'Previous page'}>
        <ChevronLeft className="w-4 h-4 stroke-[1.5]" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`${btn} ${
            p === page
              ? 'bg-emerald-600 dark:bg-[#F2EFE9] border-emerald-600 dark:border-[#F2EFE9] text-white dark:text-[#151513]'
              : idle
          }`}
          aria-current={p === page ? 'page' : undefined}
        >
          {p + 1}
        </button>
      ))}
      <button
        className={`${btn} ${idle} disabled:opacity-40`}
        disabled={page >= totalPages - 1}
        onClick={() => onChange(page + 1)}
        aria-label={isVi ? 'Trang sau' : 'Next page'}
      >
        <ChevronRight className="w-4 h-4 stroke-[1.5]" />
      </button>
    </nav>
  );
};

export const Tag: React.FC<{ children: React.ReactNode; to?: string }> = ({ children, to }) => {
  const cls =
    'inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-normal text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/70';
  return to ? (
    <Link to={to} className={`${cls} hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-900 dark:hover:text-white transition-colors duration-150`}>
      {children}
    </Link>
  ) : (
    <span className={cls}>{children}</span>
  );
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const Modal: React.FC<{
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
  testId?: string;
}> = ({ title, onClose, children, wide, testId }) => {
  const { language } = useLanguage();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const prevActive = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialogEl = dialogRef.current;
    if (dialogEl) {
      const firstFocusable = dialogEl.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (firstFocusable ?? dialogEl).focus();
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      if (prevActive && typeof prevActive.focus === 'function' && document.contains(prevActive)) {
        prevActive.focus();
      }
    };
  }, []);

  const content = (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#151513]/65 backdrop-blur-[2px] p-4"
      onMouseDown={onClose}
      data-testid={testId}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[calc(100vh-2rem)] flex flex-col overflow-hidden bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-soft-xl dark:shadow-[0_24px_54px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(242,239,233,0.05)] focus:outline-none animate-dialog-in`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#1C1B19]">
          <h2 id={titleId} className="font-editorial text-xl font-medium tracking-tight text-slate-900 dark:text-slate-50 truncate">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white transition-colors duration-150 cursor-pointer shrink-0"
            aria-label={language === 'en' ? 'Close' : 'Đóng'}
          >
            <X className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}> = ({ open, title, message, confirmLabel, cancelLabel, danger = false, busy = false, onConfirm, onCancel }) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  if (!open) return null;
  return (
    <Modal title={title} onClose={busy ? () => {} : onCancel} testId="confirm-dialog">
      <div className="space-y-5">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{message}</p>
        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            data-testid="confirm-dialog-cancel"
            disabled={busy}
            onClick={onCancel}
            className={btnSecondary}
          >
            {cancelLabel ?? (isVi ? 'Hủy' : 'Cancel')}
          </button>
          <button
            type="button"
            data-testid="confirm-dialog-confirm"
            disabled={busy}
            onClick={() => void onConfirm()}
            className={
              danger
                ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2.5 text-sm font-medium text-white active:scale-[0.98] transition-[background-color,transform] duration-150 disabled:opacity-50'
                : btnPrimary
            }
          >
            {busy ? (isVi ? 'Đang xử lý...' : 'Processing...') : confirmLabel ?? (isVi ? 'Xác nhận' : 'Confirm')}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export const cardCls =
  'bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-soft-sm dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]';
export const inputCls =
  'w-full rounded-lg border border-slate-200/95 dark:border-slate-700/90 bg-white dark:bg-slate-800/75 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-500 dark:placeholder:text-slate-400 shadow-[inset_0_1px_2px_rgba(28,25,23,0.03)] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 dark:focus:border-emerald-400 transition-[border-color,box-shadow,background-color] duration-150';
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] px-4 py-2.5 text-sm font-medium text-white dark:text-[#151513] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(28,25,23,0.08)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_1px_2px_rgba(0,0,0,0.3)] hover:bg-emerald-700 dark:hover:bg-white active:scale-[0.98] transition-[background-color,box-shadow,transform] duration-150 disabled:opacity-50 disabled:cursor-not-allowed';
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200/95 dark:border-slate-700/90 bg-white dark:bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 shadow-soft-xs hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50/90 dark:hover:bg-slate-800 hover:shadow-soft-sm active:scale-[0.98] transition-[background-color,border-color,box-shadow,transform] duration-150 disabled:opacity-50';
