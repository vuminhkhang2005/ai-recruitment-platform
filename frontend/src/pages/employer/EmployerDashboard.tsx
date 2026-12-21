import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BarChart3, Compass, Crown, MoreHorizontal, Plus, Star } from 'lucide-react';
import { applicationApi, jobApi, subscriptionApi, userApi } from '../../lib/api';
import type { Application, Job, MySubscriptionStatus, UserProfile } from '../../lib/types';
import { getCityLabel, getJobStatus, daysLeft, formatDate, formatSalary, label } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog, EmptyState, ErrorBox, PageLoader, btnPrimary, btnSecondary } from '../../components/ui/primitives';
import { TierBadge } from '../../components/ui/TierBadge';
import { usePageTitle } from '../../lib/usePageTitle';
import { useLanguage } from '../../i18n/LanguageContext';

const STATUS_STYLE: Record<string, string> = {
  PUBLISHED: 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  PAUSED: 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  CLOSED: 'bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

const LedgerCell: React.FC<{
  label: string;
  value: number;
  sub?: string;
  to?: string;
  emphasis?: boolean;
}> = ({ label: text, value, sub, to, emphasis = false }) => {
  const inner = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{text}</span>
        {to && (
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors shrink-0 stroke-[1.5]" />
        )}
      </div>
      <div className="mt-2.5 flex items-baseline gap-2">
        <p
          className={`font-mono text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight ${
            emphasis ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-900 dark:text-slate-50'
          }`}
        >
          {value}
        </p>
        {sub && <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{sub}</span>}
      </div>
    </div>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="group block px-5 py-4 sm:py-5 hover:bg-[#FAF9F5] dark:hover:bg-slate-800/40 transition-colors"
      >
        {inner}
      </Link>
    );
  }
  return (
    <div
      className={`px-5 py-4 sm:py-5 ${
        emphasis ? 'bg-[#F3FAF6]/70 dark:bg-emerald-950/20' : ''
      }`}
    >
      {inner}
    </div>
  );
};

export const EmployerDashboard: React.FC = () => {
  const { language } = useLanguage();
  const lang: 'vi' | 'en' = language === 'en' ? 'en' : 'vi';
  const isVi = lang === 'vi';
  const jobStatusMap = getJobStatus(lang);
  usePageTitle(isVi ? 'Quản lý tin tuyển dụng' : 'Manage Job Postings');
  const toast = useToast();
  const [me, setMe] = useState<UserProfile | null>(null);
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [subStatus, setSubStatus] = useState<MySubscriptionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [openMenu, setOpenMenu] = useState<{
    jobId: number;
    top: number;
    right: number;
    openUp: boolean;
  } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    danger: boolean;
    run: () => Promise<void>;
  } | null>(null);
  const menuPortalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (menuPortalRef.current?.contains(target)) return;
      if (target?.closest?.(`[data-testid="job-row-more-${openMenu.jobId}"]`)) return;
      setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const onViewportChange = () => setOpenMenu(null);
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onViewportChange, true);
    window.addEventListener('resize', onViewportChange);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onViewportChange, true);
      window.removeEventListener('resize', onViewportChange);
    };
  }, [openMenu]);

  const toggleRowMenu = (jobId: number, trigger: HTMLButtonElement) => {
    if (openMenu?.jobId === jobId) {
      setOpenMenu(null);
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 230 && rect.top > 230;
    setOpenMenu({
      jobId,
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      right: Math.max(12, window.innerWidth - rect.right),
      openUp,
    });
  };

  const load = () => {
    setError(null);
    Promise.all([jobApi.mine(), applicationApi.forRecruiter()])
      .then(([j, a]) => {
        setJobs(j);
        setApps(a);
      })
      .catch((e: Error) => setError(e.message));
    subscriptionApi.getMyStatus().then(setSubStatus).catch(() => undefined);
  };

  const toggleSpotlight = async (job: Job) => {
    setBusyId(job.id);
    try {
      const res = await subscriptionApi.toggleJobFeature(job.id, !job.featured);
      toast(
        res.message ||
          (res.featured
            ? isVi
              ? 'Đã đẩy tin nổi bật lên Trang chủ.'
              : 'Job spotlight enabled.'
            : isVi
              ? 'Đã tắt trạng thái nổi bật.'
              : 'Job spotlight disabled.')
      );
      load();
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  useEffect(() => {
    userApi.getMe().then(setMe).catch(() => undefined);
    load();
  }, []);

  const countsByJob = useMemo(() => {
    const m: Record<number, { total: number; fresh: number }> = {};
    apps.forEach((a) => {
      m[a.jobId] ??= { total: 0, fresh: 0 };
      m[a.jobId].total++;
      if (a.currentStage === 'APPLIED') m[a.jobId].fresh++;
    });
    return m;
  }, [apps]);

  const executeSetStatus = async (job: Job, status: string) => {
    setBusyId(job.id);
    try {
      await jobApi.setStatus(job.id, status);
      toast(
        isVi
          ? `Đã chuyển tin "${job.title}" sang ${label(jobStatusMap, status).toLowerCase()}`
          : `Updated "${job.title}" to ${label(jobStatusMap, status)}`
      );
      load();
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const executeRemove = async (job: Job) => {
    setBusyId(job.id);
    try {
      await jobApi.remove(job.id);
      toast(isVi ? 'Đã xóa tin tuyển dụng' : 'Job posting deleted');
      load();
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  if (error)
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <ErrorBox message={error} onRetry={load} />
      </div>
    );
  if (!jobs) return <PageLoader />;

  const open = jobs.filter((j) => j.status === 'PUBLISHED' && (daysLeft(j.deadline) ?? 1) >= 0).length;
  const fresh = apps.filter((a) => a.currentStage === 'APPLIED').length;
  const interviewing = apps.filter((a) => a.currentStage === 'INTERVIEW').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-slate-50">
            {isVi ? 'Tin tuyển dụng' : 'Job postings'}
          </h1>
          {me?.companyName && (
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {me.companyName} ·{' '}
              <Link to={`/companies/${me.companyId}`} className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline">
                {isVi ? 'Xem trang công ty' : 'View company page'}
              </Link>
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
          <Link to="/employer/talent-pool" className={`${btnSecondary} text-xs sm:text-sm py-2 px-3 sm:px-3.5 justify-center`} data-testid="btn-employer-talent-pool">
            <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5] shrink-0" /> {isVi ? 'Kho ứng viên' : 'Talent pool'}
          </Link>
          <Link to="/employer/analytics" className={`${btnSecondary} text-xs sm:text-sm py-2 px-3 sm:px-3.5 justify-center`} data-testid="btn-employer-analytics">
            <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5] shrink-0" /> {isVi ? 'Thống kê' : 'Analytics'}
          </Link>
          <Link to="/employer/jobs/new" className={`${btnPrimary} col-span-2 sm:col-span-1 text-xs sm:text-sm py-2.5 sm:py-2 px-3.5 justify-center`}>
            <Plus className="w-4 h-4 stroke-[1.75] shrink-0" /> {isVi ? 'Đăng tin mới' : 'Post job'}
          </Link>
        </div>
      </div>

      {/* Company Plan & Spotlight Quota Strip — Architectural Twilight VIP framing */}
      {subStatus && (() => {
        const isVipPlan = (subStatus.activeTier ?? 'FREE').toUpperCase() === 'VIP' || subStatus.isActivePaidPlan;
        const quotaPct =
          subStatus.maxFeaturedJobs > 0
            ? Math.min(100, Math.round((subStatus.featuredJobsUsed / subStatus.maxFeaturedJobs) * 100))
            : 0;
        return (
          <div
            data-testid="employer-plan-strip"
            className={`relative mt-5 rounded-2xl border overflow-hidden ${
              isVipPlan
                ? 'bg-[#171614] border-amber-500/35 text-[#F2EFE9]'
                : 'bg-white dark:bg-[#1C1B19] border-slate-200/90 dark:border-slate-800 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]'
            }`}
          >
            {/* Feathered architectural studio accent on right edge */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-72 hidden md:block">
              <img
                src="/images/employer-vip-atelier.webp"
                alt=""
                aria-hidden="true"
                className={`w-full h-full object-cover object-center ${isVipPlan ? 'opacity-40' : 'opacity-20 dark:opacity-25'}`}
              />
              <div
                className={`absolute inset-0 bg-gradient-to-r ${
                  isVipPlan
                    ? 'from-[#171614] via-[#171614]/80 to-transparent'
                    : 'from-white via-white/90 to-transparent dark:from-[#1C1B19] dark:via-[#1C1B19]/90'
                }`}
              />
            </div>

            <div className="relative z-10 px-5 py-4 sm:px-6 sm:py-5 flex flex-wrap md:flex-nowrap items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                    isVipPlan
                      ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                      : 'bg-[#FAF9F5] dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-amber-700 dark:text-amber-400'
                  }`}
                >
                  <Crown className="w-5 h-5 stroke-[1.5]" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-sm font-semibold ${isVipPlan ? 'text-[#F2EFE9]' : 'text-slate-900 dark:text-slate-50'}`}>
                      {isVi ? subStatus.activePlanNameVi : subStatus.activePlanNameEn}
                    </span>
                    <TierBadge tier={subStatus.activeTier} kind="company" />
                  </div>
                  <p className={`text-xs mt-1 tabular-nums ${isVipPlan ? 'text-[#C8C3B8]' : 'text-slate-600 dark:text-slate-400'}`}>
                    {subStatus.isActivePaidPlan
                      ? isVi
                        ? `Hạn mức tin nổi bật Trang chủ: ${subStatus.featuredJobsUsed} / ${subStatus.maxFeaturedJobs} tin đang bật · Còn ${subStatus.daysRemaining} ngày`
                        : `Homepage Spotlight quota: ${subStatus.featuredJobsUsed} / ${subStatus.maxFeaturedJobs} active · ${subStatus.daysRemaining}d left`
                      : isVi
                        ? 'Nâng cấp gói VIP Partner để đưa công ty và tin tuyển dụng lên vị trí ưu tiên trên Trang chủ.'
                        : 'Upgrade to VIP Partner to showcase your company and jobs at the top of the Homepage.'}
                  </p>
                  {subStatus.isActivePaidPlan && subStatus.maxFeaturedJobs > 0 && (
                    <div className="mt-2.5 flex items-center gap-2.5 max-w-xs">
                      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-amber-400" style={{ width: `${quotaPct}%` }} />
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-amber-300">
                        {subStatus.featuredJobsUsed}/{subStatus.maxFeaturedJobs}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <Link
                to="/pricing?role=employer"
                data-testid="btn-employer-manage-plan"
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                  isVipPlan
                    ? 'border border-amber-400/40 bg-white/10 hover:bg-white/15 text-[#F2EFE9]'
                    : 'bg-[#B47B2B] hover:bg-[#9C6821] text-white'
                }`}
              >
                <Crown className="w-3.5 h-3.5 stroke-[1.5]" />
                {subStatus.isActivePaidPlan
                  ? isVi
                    ? 'Quản lý gói VIP'
                    : 'Manage VIP plan'
                  : isVi
                    ? 'Nâng cấp VIP'
                    : 'Upgrade to VIP'}
              </Link>
            </div>
          </div>
        );
      })()}

      {/* Flush 4-Column Enterprise KPI Ledger */}
      <div className="mt-6 bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800 [&>*:nth-child(even)]:border-l [&>*:nth-child(even)]:border-slate-200/80 [&>*:nth-child(even)]:dark:border-slate-800">
          <LedgerCell
            label={isVi ? 'Tin đang tuyển' : 'Active jobs'}
            value={open}
            sub={isVi ? `/ ${jobs.length} tổng tin` : `/ ${jobs.length} total`}
            emphasis
          />
          <LedgerCell
            label={isVi ? 'Tổng hồ sơ' : 'Total applications'}
            value={apps.length}
            to="/employer/applicants"
          />
          <LedgerCell
            label={isVi ? 'Hồ sơ mới chưa xem' : 'New applications'}
            value={fresh}
            to="/employer/applicants?stage=APPLIED"
          />
          <LedgerCell
            label={isVi ? 'Đang phỏng vấn' : 'In interview'}
            value={interviewing}
            to="/employer/applicants?stage=INTERVIEW"
          />
        </div>
      </div>

      <div className="mt-6">
        {jobs.length === 0 ? (
          <EmptyState
            title={isVi ? 'Bạn chưa đăng tin tuyển dụng nào' : 'You have not posted any jobs yet'}
            action={
              <Link to="/employer/jobs/new" className={btnPrimary}>
                {isVi ? 'Đăng tin đầu tiên' : 'Post your first job'}
              </Link>
            }
          />
        ) : (
          <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-x-auto shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]">
            <table className="w-full text-sm" data-testid="my-jobs">
              <thead className="bg-[#FAF9F5] dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-left text-xs">
                <tr>
                  <th className="px-5 py-3.5 font-medium whitespace-nowrap min-w-[220px]">{isVi ? 'Vị trí' : 'Position'}</th>
                  <th className="px-4 py-3.5 font-medium whitespace-nowrap">{isVi ? 'Trạng thái' : 'Status'}</th>
                  <th className="px-4 py-3.5 font-medium whitespace-nowrap">{isVi ? 'Hồ sơ' : 'Applicants'}</th>
                  <th className="hidden lg:table-cell px-4 py-3.5 font-medium whitespace-nowrap">{isVi ? 'Lượt xem' : 'Views'}</th>
                  <th className="px-4 py-3.5 font-medium whitespace-nowrap">{isVi ? 'Hạn nộp' : 'Deadline'}</th>
                  <th className="px-5 py-3.5 font-medium text-right whitespace-nowrap">{isVi ? 'Thao tác' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {jobs.map((j) => {
                  const left = daysLeft(j.deadline);
                  const expired = left !== null && left < 0;
                  const c = countsByJob[j.id] ?? { total: 0, fresh: 0 };
                  const busy = busyId === j.id;
                  const isMenuOpen = openMenu?.jobId === j.id;
                  return (
                    <tr key={j.id} data-testid="my-job-row" className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link to={`/jobs/${j.id}`} className="font-medium text-slate-900 dark:text-slate-50 hover:text-emerald-700 dark:hover:text-emerald-400">
                            {j.title}
                          </Link>
                          {j.featured && <TierBadge tier={j.companyPlanTier} featured kind="job" />}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {getCityLabel(j.locationCity, language)} · {formatSalary(j.salaryFormatted, lang)} · {isVi ? 'Đăng ' : 'Posted '}
                          {formatDate(j.createdAt, lang)}
                        </p>
                        <div className="mt-2 flex items-center gap-2 sm:hidden">
                          <Link
                            to={`/employer/applicants?job=${j.id}`}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60 tabular-nums"
                          >
                            {isVi ? `Ứng viên (${c.total})` : `Applicants (${c.total})`}
                          </Link>
                          <Link
                            to={`/employer/jobs/${j.id}/edit`}
                            className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                          >
                            {isVi ? 'Sửa' : 'Edit'}
                          </Link>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-md whitespace-nowrap ${
                            expired && j.status === 'PUBLISHED'
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                              : STATUS_STYLE[j.status] ?? ''
                          }`}
                        >
                          {expired && j.status === 'PUBLISHED' ? (isVi ? 'Hết hạn' : 'Expired') : label(jobStatusMap, j.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          to={`/employer/applicants?job=${j.id}`}
                          className="inline-flex items-center gap-1 min-w-[36px] min-h-[32px] px-2 rounded-lg text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                          aria-label={isVi ? `Xem ${c.total} hồ sơ cho ${j.title}` : `View ${c.total} applicants for ${j.title}`}
                        >
                          <span className="font-mono font-medium tabular-nums">{c.total}</span>
                          {c.fresh > 0 && (
                            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                              ({c.fresh} {isVi ? 'mới' : 'new'})
                            </span>
                          )}
                        </Link>
                      </td>
                      <td className="hidden lg:table-cell px-4 py-3.5 font-mono text-slate-600 dark:text-slate-300 tabular-nums">{j.viewsCount}</td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">{formatDate(j.deadline, lang)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                          {/* 2 Primary Safe Actions + Portaled Overflow Menu isolating destructive actions (F13) */}
                          <Link
                            to={`/employer/applicants?job=${j.id}`}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
                          >
                            {isVi ? 'Ứng viên' : 'Applicants'}
                          </Link>

                          {j.status === 'PUBLISHED' && !expired && subStatus?.isActivePaidPlan ? (
                            <button
                              type="button"
                              disabled={busy}
                              data-testid={`btn-toggle-feature-job-${j.id}`}
                              onClick={() => toggleSpotlight(j)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                j.featured
                                  ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 hover:bg-amber-100'
                                  : 'text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                              }`}
                            >
                              <Star className={`w-3.5 h-3.5 stroke-[1.5] ${j.featured ? 'fill-amber-500 text-amber-600' : ''}`} />
                              {j.featured
                                ? isVi
                                  ? 'Đang nổi bật'
                                  : 'Spotlight on'
                                : isVi
                                  ? 'Đẩy nổi bật'
                                  : 'Spotlight'}
                            </button>
                          ) : (
                            <Link
                              to={`/employer/jobs/${j.id}/edit`}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              {isVi ? 'Sửa' : 'Edit'}
                            </Link>
                          )}

                          <button
                            type="button"
                            disabled={busy}
                            onClick={(e) => toggleRowMenu(j.id, e.currentTarget)}
                            aria-label={isVi ? `Thao tác khác cho ${j.title}` : `More actions for ${j.title}`}
                            aria-expanded={isMenuOpen}
                            aria-haspopup="menu"
                            data-testid={`job-row-more-${j.id}`}
                            className={`min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                              isMenuOpen
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Portaled Row Overflow Menu — immune to table overflow-x-auto clipping & inherited nowrap */}
      {openMenu && (() => {
        const j = jobs.find((item) => item.id === openMenu.jobId);
        if (!j) return null;
        const left = daysLeft(j.deadline);
        const expired = left !== null && left < 0;
        return createPortal(
          <div
            ref={menuPortalRef}
            role="menu"
            data-testid={`job-row-menu-${j.id}`}
            style={{
              position: 'fixed',
              top: openMenu.top,
              right: openMenu.right,
              transform: openMenu.openUp ? 'translateY(-100%)' : undefined,
            }}
            className="z-[80] w-52 flex flex-col whitespace-normal bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-700 rounded-xl shadow-soft-lg py-1.5 text-left"
          >
            <Link
              to={`/employer/jobs/${j.id}/edit`}
              role="menuitem"
              onClick={() => setOpenMenu(null)}
              className="block w-full px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              {isVi ? 'Chỉnh sửa tin' : 'Edit job'}
            </Link>
            {j.status === 'PUBLISHED' && !expired && !subStatus?.isActivePaidPlan && (
              <Link
                to="/pricing?role=employer"
                role="menuitem"
                onClick={() => setOpenMenu(null)}
                className="flex w-full items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
              >
                <Crown className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
                <span>{isVi ? 'Đẩy nổi bật (VIP)' : 'Boost job (VIP)'}</span>
              </Link>
            )}
            {j.status === 'PUBLISHED' && !expired ? (
              <>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    void executeSetStatus(j, 'PAUSED');
                  }}
                  className="block w-full text-left px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {isVi ? 'Tạm dừng nhận hồ sơ' : 'Pause posting'}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    setConfirmAction({
                      title: isVi ? 'Đóng tin tuyển dụng?' : 'Close this job posting?',
                      message: isVi
                        ? `Đóng tin "${j.title}"? Ứng viên sẽ không thể nộp hồ sơ mới cho đến khi bạn mở lại.`
                        : `Close "${j.title}"? Candidates will no longer be able to apply until reopened.`,
                      confirmLabel: isVi ? 'Đóng tin' : 'Close job',
                      danger: false,
                      run: () => executeSetStatus(j, 'CLOSED'),
                    });
                  }}
                  className="block w-full text-left px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {isVi ? 'Đóng tin tuyển dụng' : 'Close job'}
                </button>
              </>
            ) : (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  if (expired) {
                    toast(
                      isVi
                        ? 'Tin đã hết hạn. Hãy sửa tin và gia hạn hạn nộp để mở lại.'
                        : 'Job has expired. Please edit and extend the deadline to reopen.',
                      'info'
                    );
                  } else {
                    void executeSetStatus(j, 'PUBLISHED');
                  }
                }}
                className="block w-full text-left px-3.5 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
              >
                {isVi ? 'Mở lại tin' : 'Reopen job'}
              </button>
            )}
            <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenu(null);
                setConfirmAction({
                  title: isVi ? 'Xóa tin tuyển dụng?' : 'Delete job posting?',
                  message: isVi
                    ? `Bạn có chắc muốn xóa vĩnh viễn tin "${j.title}"? Tin sẽ bị gỡ khỏi trang tìm việc.`
                    : `Permanently delete "${j.title}"? This posting will be removed from the job board.`,
                  confirmLabel: isVi ? 'Xóa tin' : 'Delete job',
                  danger: true,
                  run: () => executeRemove(j),
                });
              }}
              className="block w-full text-left px-3.5 py-2 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
            >
              {isVi ? 'Xóa tin' : 'Delete'}
            </button>
          </div>,
          document.body
        );
      })()}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.title ?? ''}
        message={confirmAction?.message ?? ''}
        confirmLabel={confirmAction?.confirmLabel}
        danger={confirmAction?.danger}
        busy={busyId !== null}
        onConfirm={async () => {
          if (!confirmAction) return;
          const fn = confirmAction.run;
          setConfirmAction(null);
          await fn();
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
