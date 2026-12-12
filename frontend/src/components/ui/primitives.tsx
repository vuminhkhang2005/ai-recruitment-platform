import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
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

/** Soft tints for companies that have no logo yet (picked deterministically from the name). */
const INITIAL_TINTS = [
  'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60',
  'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/60',
  'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
  'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60',
  'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/60',
];

/** Company logo in the original TalentBridge style, with a tinted initials tile as fallback. */
export const CompanyAvatar: React.FC<{ name: string; logoUrl?: string | null; size?: 'sm' | 'md' | 'lg' | 'xl' }> = ({
  name,
  logoUrl,
  size = 'md',
}) => {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const box = { sm: 'w-10 h-10 text-xs', md: 'w-14 h-14 text-sm', lg: 'w-20 h-20 text-lg', xl: 'w-28 h-28 text-2xl' }[size];
  const lower = name.toLowerCase();
  const brand = BRAND_LOGOS.find((b) => b.match.some((m) => lower.includes(m)));
  const rawSrc = brand?.src ?? (logoUrl || undefined);
  const broken = Boolean(rawSrc && brokenSrc === rawSrc);
  if (rawSrc && !broken) {
    const pad = brand?.pad ?? 'p-1.5';
    return (
      <div
        className={`${box} bg-[#fff] ${pad} shrink-0 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 shadow-soft-xs flex items-center justify-center overflow-hidden select-none`}
      >
        <img
          src={rawSrc}
          alt={name}
          loading="lazy"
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
  const tint = INITIAL_TINTS[[...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % INITIAL_TINTS.length];
  return (
    <div className={`${box} ${tint} shrink-0 rounded-2xl font-extrabold border shadow-soft-xs flex items-center justify-center select-none`}>
      {initials}
    </div>
  );
};

export const Spinner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <Loader2 className={`w-5 h-5 animate-spin text-emerald-500 ${className}`} />
);

export const PageLoader: React.FC = () => (
  <div className="py-24 flex justify-center">
    <Spinner className="w-7 h-7" />
  </div>
);

export const EmptyState: React.FC<{ title: string; description?: string; action?: React.ReactNode }> = ({
  title,
  description,
  action,
}) => (
  <div className="text-center py-16 px-6 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-900/60 shadow-soft-xs">
    <p className="font-extrabold text-slate-800 dark:text-slate-100">{title}</p>
    {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorBox: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  return (
    <div role="alert" className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-sm text-rose-700 dark:text-rose-300 flex items-center justify-between gap-4">
      <span>{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-bold underline shrink-0">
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
  const btn = 'w-10 h-10 rounded-xl text-sm font-bold flex items-center justify-center border transition-colors';
  const idle =
    'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-600';
  return (
    <nav className="flex items-center justify-center gap-1.5 mt-10" aria-label={isVi ? 'Phân trang' : 'Pagination'}>
      <button className={`${btn} ${idle} disabled:opacity-40`} disabled={page === 0} onClick={() => onChange(page - 1)} aria-label={isVi ? 'Trang trước' : 'Previous page'}>
        <ChevronLeft className="w-4 h-4" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`${btn} ${p === page ? 'bg-emerald-600 border-emerald-600 text-white shadow-soft-xs' : idle}`}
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
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
};

export const Tag: React.FC<{ children: React.ReactNode; to?: string }> = ({ children, to }) => {
  const cls =
    'inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-transparent';
  return to ? (
    <Link to={to} className={`${cls} hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300`}>
      {children}
    </Link>
  ) : (
    <span className={cls}>{children}</span>
  );
};

export const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }> = ({
  title,
  onClose,
  children,
  wide,
}) => {
  const { language } = useLanguage();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-soft-xl my-8`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-extrabold text-slate-900 dark:text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white text-xl leading-none cursor-pointer"
            aria-label={language === 'en' ? 'Close' : 'Đóng'}
          >
            ×
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

export const cardCls =
  'bg-white dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-soft-sm';
export const inputCls =
  'w-full rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 shadow-soft-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 transition-all';
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold tracking-tight text-white shadow-soft-sm hover:bg-emerald-700 hover:shadow-soft active:scale-[0.985] transition-all disabled:opacity-60 disabled:cursor-not-allowed';
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold tracking-tight text-slate-700 dark:text-slate-200 shadow-soft-xs hover:border-emerald-400/80 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50/40 dark:hover:bg-slate-800 transition-all disabled:opacity-60';
