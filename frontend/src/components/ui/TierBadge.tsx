import React from 'react';
import { Crown, Sparkles, Star } from 'lucide-react';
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
 * Sophisticated champagne-gold VIP badge harmonized with TalentBridge's crisp Emerald + Slate system.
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
  const pad = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-[10.5px]';
  const iconCls = size === 'sm' ? 'w-3.5 h-3.5' : 'w-3 h-3';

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
        className={`inline-flex items-center gap-1 rounded-full font-bold tracking-[0.01em] whitespace-nowrap shrink-0 bg-gradient-to-r from-amber-100 via-amber-50 to-yellow-100 text-amber-900 border border-amber-300/90 dark:from-amber-500/20 dark:via-amber-400/15 dark:to-yellow-500/20 dark:text-amber-200 dark:border-amber-400/45 shadow-soft-xs ${pad} ${className}`}
      >
        <Crown className={`${iconCls} text-amber-600 dark:text-amber-300 shrink-0`} />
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
        className={`inline-flex items-center gap-1 rounded-full font-bold tracking-[0.01em] whitespace-nowrap shrink-0 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-300/80 dark:border-emerald-500/40 ${pad} ${className}`}
      >
        <Sparkles className={`${iconCls} text-emerald-600 dark:text-emerald-300 shrink-0`} />
        {label}
      </span>
    );
  }

  if (featured && kind === 'job') {
    return (
      <span
        data-testid="tier-badge-job-featured"
        className={`inline-flex items-center gap-1 rounded-full font-bold tracking-[0.01em] whitespace-nowrap shrink-0 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/70 ${pad} ${className}`}
      >
        <Star className={`${iconCls} fill-amber-400 text-amber-500 shrink-0`} />
        {isVi ? 'Tin nổi bật' : 'Spotlight'}
      </span>
    );
  }

  return null;
};

/** Helper to format VND amounts cleanly (e.g. 1.990.000 đ). */
export function formatVnd(amount: number | null | undefined, lang: 'vi' | 'en' = 'vi'): string {
  const n = Number(amount ?? 0);
  if (!n || n <= 0) return lang === 'vi' ? 'Miễn phí' : 'Free';
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(n))} đ`;
}
