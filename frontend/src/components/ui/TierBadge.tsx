import React from 'react';
import { Crown, Star } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export type TierBadgeKind = 'company' | 'job' | 'candidate';

interface TierBadgeProps {
  tier?: string | null;
  featured?: boolean;
  kind?: TierBadgeKind;
  size?: 'xs' | 'sm';
  className?: string;
}

/**
 * Quiet editorial burnished-brass badge for VIP partner / spotlight metadata.
 * No gradients, no glows, no full-pill inflation.
 */
export const TierBadge: React.FC<TierBadgeProps> = ({
  tier,
  featured = false,
  kind = 'company',
  size = 'xs',
  className = '',
}) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const normalized = (tier ?? '').toUpperCase();
  const pad = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-1.5 py-0.5 text-[11px]';
  const iconCls = 'w-3 h-3 stroke-[1.5]';

  if (normalized === 'VIP') {
    const label =
      kind === 'company'
        ? 'VIP Partner'
        : kind === 'candidate'
          ? isVi
            ? 'Ứng viên VIP'
            : 'VIP Talent'
          : featured
            ? isVi
              ? 'VIP Nổi bật'
              : 'VIP Spotlight'
            : 'VIP';

    return (
      <span
        data-testid={`tier-badge-${kind}-vip`}
        className={`inline-flex items-center gap-1 rounded-md font-medium whitespace-nowrap shrink-0 bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-700/50 ${pad} ${className}`}
      >
        <Crown className={`${iconCls} text-amber-600 dark:text-amber-400 shrink-0`} />
        {label}
      </span>
    );
  }

  if (normalized === 'PRO') {
    const label =
      kind === 'company'
        ? 'PRO'
        : kind === 'candidate'
          ? isVi
            ? 'Ứng viên PRO'
            : 'PRO Talent'
          : featured
            ? isVi
              ? 'PRO Nổi bật'
              : 'PRO Spotlight'
            : 'PRO';

    return (
      <span
        data-testid={`tier-badge-${kind}-pro`}
        className={`inline-flex items-center gap-1 rounded-md font-medium whitespace-nowrap shrink-0 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/40 ${pad} ${className}`}
      >
        {label}
      </span>
    );
  }

  if (featured && kind === 'job') {
    return (
      <span
        data-testid="tier-badge-job-featured"
        className={`inline-flex items-center gap-1 rounded-md font-medium whitespace-nowrap shrink-0 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-700/50 ${pad} ${className}`}
      >
        <Star className={`${iconCls} text-amber-600 dark:text-amber-400 shrink-0`} />
        {isVi ? 'Tin nổi bật' : 'Spotlight'}
      </span>
    );
  }

  return null;
};

/** Helper to format VND amounts cleanly (e.g. 1.990.000 đ in VI, 1,990,000 VND in EN). */
export function formatVnd(amount: number | null | undefined, lang: 'vi' | 'en' = 'vi'): string {
  const n = Number(amount ?? 0);
  if (!n || n <= 0) return lang === 'vi' ? 'Miễn phí' : 'Free';
  return lang === 'en'
    ? `${new Intl.NumberFormat('en-US').format(Math.round(n))} VND`
    : `${new Intl.NumberFormat('vi-VN').format(Math.round(n))} đ`;
}
