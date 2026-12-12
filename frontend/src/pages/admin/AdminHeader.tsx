import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Building2,
  FileSearch,
  LayoutDashboard,
  MessageSquareText,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface AdminNavTab {
  to: string;
  labelVi: string;
  labelEn: string;
  icon: React.ElementType;
  end?: boolean;
  testId: string;
}

const ADMIN_TABS: AdminNavTab[] = [
  {
    to: '/admin',
    labelVi: 'Tổng quan & AI',
    labelEn: 'Overview & AI',
    icon: LayoutDashboard,
    end: true,
    testId: 'admin-tab-overview',
  },
  {
    to: '/admin/users',
    labelVi: 'Người dùng',
    labelEn: 'Users & RBAC',
    icon: Users,
    testId: 'admin-tab-users',
  },
  {
    to: '/admin/moderation',
    labelVi: 'Kiểm duyệt',
    labelEn: 'Moderation',
    icon: Building2,
    testId: 'admin-tab-moderation',
  },
  {
    to: '/admin/reviews',
    labelVi: 'Đánh giá',
    labelEn: 'Reviews',
    icon: MessageSquareText,
    testId: 'admin-tab-reviews',
  },
  {
    to: '/admin/skills',
    labelVi: 'Kỹ năng AI',
    labelEn: 'AI Skills',
    icon: BookOpen,
    testId: 'admin-tab-skills',
  },
  {
    to: '/admin/audit-logs',
    labelVi: 'Nhật ký Audit',
    labelEn: 'Audit Logs',
    icon: FileSearch,
    testId: 'admin-tab-audit',
  },
];

export const AdminHeader: React.FC<{
  title: string;
  subtitle: string;
  rightSlot?: React.ReactNode;
}> = ({ title, subtitle, rightSlot }) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';

  return (
    <div className="mb-6">
      <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/95 border border-slate-200/85 dark:border-slate-800 p-5 sm:p-6 shadow-soft-sm">
        {/* Crisp emerald-teal brand top hairline */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />
        {/* Subtle ambient accent */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/6 dark:bg-emerald-400/6 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-500/5 dark:bg-teal-400/5 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 dark:from-emerald-400/15 dark:to-teal-400/15 border border-emerald-500/25 dark:border-emerald-400/25 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5 shadow-soft-xs">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[11px] font-semibold tracking-wide">
                  {isVi ? 'Trung tâm Quản trị & AI' : 'Governance & AI Console'}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/80 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                  <Activity className="w-3 h-3" />
                  {isVi ? 'Trực tuyến' : 'Live'}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {title}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
                {subtitle}
              </p>
            </div>
          </div>

          {rightSlot && <div className="shrink-0 flex flex-wrap items-center gap-2 no-print">{rightSlot}</div>}
        </div>

        {/* Balanced 6-tab segmented navigation: 1 crisp row on lg+, 3x2 on sm, 2x3 on mobile with zero truncation */}
        <nav
          aria-label={isVi ? 'Điều hướng phân hệ quản trị' : 'Admin section navigation'}
          className="relative mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 bg-slate-100/80 dark:bg-slate-950/60 p-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-800 no-print"
        >
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                data-testid={tab.testId}
                className={({ isActive }) =>
                  `inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-xs transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-soft-xs ring-1 ring-slate-200/90 dark:ring-slate-700 font-bold'
                      : 'font-semibold text-slate-600 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{isVi ? tab.labelVi : tab.labelEn}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
