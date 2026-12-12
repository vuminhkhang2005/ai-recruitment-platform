import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  FileCheck2,
  FileSearch,
  MessageSquareText,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { adminApi } from '../../lib/api';
import type { PlatformOverview } from '../../lib/types';
import { CompanyAvatar, EmptyState, ErrorBox, PageLoader, btnPrimary, btnSecondary } from '../../components/ui/primitives';
import { usePageTitle } from '../../lib/usePageTitle';
import { AdminHeader } from './AdminHeader';
import { adminSurfaceCls } from './adminShared';
import { useLanguage } from '../../i18n/LanguageContext';

const STAGE_LABEL_VI: Record<string, string> = {
  APPLIED: 'Mới ứng tuyển',
  SCREENING: 'Sơ loại CV',
  INTERVIEW: 'Phỏng vấn',
  OFFERED: 'Gửi đề nghị',
  HIRED: 'Đã tuyển',
  REJECTED: 'Từ chối',
};

const STAGE_LABEL_EN: Record<string, string> = {
  APPLIED: 'Applied',
  SCREENING: 'CV Screening',
  INTERVIEW: 'Interviewing',
  OFFERED: 'Offer Sent',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
};

const STAGE_BAR_COLOR: Record<string, string> = {
  APPLIED: 'bg-emerald-600',
  SCREENING: 'bg-sky-500',
  INTERVIEW: 'bg-cyan-500',
  OFFERED: 'bg-teal-500',
  HIRED: 'bg-emerald-500',
  REJECTED: 'bg-rose-400',
};

const CATEGORY_LABEL_VI: Record<string, string> = {
  PROGRAMMING_LANGUAGE: 'Ngôn ngữ',
  FRAMEWORK: 'Framework',
  DATABASE: 'Cơ sở dữ liệu',
  CLOUD_DEVOPS: 'Cloud & DevOps',
  TESTING: 'Kiểm thử',
  METHODOLOGY: 'Phương pháp',
  SOFT_SKILL: 'Kỹ năng mềm',
  OTHER: 'Chuyên môn khác',
};

const CATEGORY_LABEL_EN: Record<string, string> = {
  PROGRAMMING_LANGUAGE: 'Language',
  FRAMEWORK: 'Framework',
  DATABASE: 'Database',
  CLOUD_DEVOPS: 'Cloud & DevOps',
  TESTING: 'Testing',
  METHODOLOGY: 'Methodology',
  SOFT_SKILL: 'Soft Skill',
  OTHER: 'Other Domain',
};

export const AdminDashboardPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Quản trị Hệ thống & AI Telemetry' : 'System Administration & AI Telemetry');
  const [data, setData] = useState<PlatformOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getOverview();
      setData(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const header = (
    <AdminHeader
      title={isVi ? 'Bảng điều khiển Quản trị & AI Engine' : 'System Governance & AI Engine Dashboard'}
      subtitle={
        isVi
          ? 'Giám sát chỉ số vận hành toàn sàn (Người dùng, Doanh nghiệp, Tin tuyển dụng, Hồ sơ, Đánh giá) và hiệu năng AI Matching theo thời gian thực.'
          : 'Real-time operational telemetry across Users, Enterprises, Jobs, Applications, Reviews, Skills, and the AI Matching Engine.'
      }
      rightSlot={
        <>
          <Link to="/admin/audit-logs" className={`${btnSecondary} !py-2 !px-3.5 text-xs font-bold`}>
            <FileSearch className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{isVi ? 'Nhật ký Audit' : 'Audit Trail'}</span>
          </Link>
          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className={`${btnPrimary} !py-2 !px-4 text-xs sm:text-sm font-bold`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{isVi ? 'Làm mới' : 'Refresh'}</span>
          </button>
        </>
      }
    />
  );

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="admin-dashboard-page">
        {header}
        <PageLoader />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" data-testid="admin-dashboard-page">
        {header}
        <ErrorBox
          message={error || (isVi ? 'Không thể tải dữ liệu tổng quan hệ thống' : 'Failed to load platform overview')}
          onRetry={loadOverview}
        />
      </div>
    );
  }

  if (!data) return null;

  const totalAdmins = data.totalAdmins ?? Math.max(0, data.totalUsers - data.totalCandidates - data.totalRecruiters);
  const activeSkills = data.activeSkills ?? data.totalSkills;
  const totalReviews = data.totalReviews ?? 0;
  const hiddenReviews = data.hiddenReviews ?? 0;

  const activeUserPct = data.totalUsers > 0 ? Math.round((data.activeUsers / data.totalUsers) * 100) : 100;
  const verifiedCompPct = data.totalCompanies > 0 ? Math.round((data.verifiedCompanies / data.totalCompanies) * 100) : 100;
  const publishedJobPct = data.totalJobs > 0 ? Math.round((data.publishedJobs / data.totalJobs) * 100) : 100;
  const activeSkillPct = data.totalSkills > 0 ? Math.round((activeSkills / data.totalSkills) * 100) : 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6" data-testid="admin-dashboard-page">
      {header}

      {error && <ErrorBox message={error} onRetry={loadOverview} />}

      {/* 1. Quick Governance Action Queue Strip (Balanced 4-column responsive grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <Link
          to={data.pendingCompanies > 0 ? '/admin/moderation?tab=companies&status=PENDING' : '/admin/moderation?tab=companies'}
          className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900/95 border border-slate-200/85 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 shadow-soft-sm hover:shadow-card-hover transition-all"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                data.pendingCompanies > 0
                  ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-400 dark:text-slate-500">
                {isVi ? 'Thẩm định Doanh nghiệp' : 'Enterprise Verification'}
              </p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug mt-0.5 tabular-nums">
                {data.pendingCompanies > 0
                  ? isVi
                    ? `${data.pendingCompanies} hồ sơ chờ duyệt`
                    : `${data.pendingCompanies} pending review`
                  : isVi
                  ? `${data.verifiedCompanies}/${data.totalCompanies} đã xác minh`
                  : `${data.verifiedCompanies}/${data.totalCompanies} verified`}
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
        </Link>

        <Link
          to={data.pendingOrDraftJobs > 0 ? '/admin/moderation?tab=jobs&status=PENDING_APPROVAL' : '/admin/moderation?tab=jobs'}
          className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900/95 border border-slate-200/85 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 shadow-soft-sm hover:shadow-card-hover transition-all"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-400 dark:text-slate-500">
                {isVi ? 'Kiểm duyệt Tin đăng' : 'Job Moderation'}
              </p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug mt-0.5 tabular-nums">
                {data.pendingOrDraftJobs > 0
                  ? isVi
                    ? `${data.pendingOrDraftJobs} tin chờ duyệt / nháp`
                    : `${data.pendingOrDraftJobs} pending / draft`
                  : isVi
                  ? `${data.publishedJobs} tin đang hiển thị`
                  : `${data.publishedJobs} live job postings`}
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
        </Link>

        <Link
          to="/admin/reviews"
          className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900/95 border border-slate-200/85 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 shadow-soft-sm hover:shadow-card-hover transition-all"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-400 dark:text-slate-500">
                {isVi ? 'Đánh giá Công ty' : 'Company Reviews'}
              </p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug mt-0.5 tabular-nums">
                {hiddenReviews > 0
                  ? isVi
                    ? `${totalReviews} đánh giá (${hiddenReviews} ẩn)`
                    : `${totalReviews} reviews (${hiddenReviews} hidden)`
                  : isVi
                  ? `${totalReviews} đánh giá đang mở`
                  : `${totalReviews} published reviews`}
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
        </Link>

        <Link
          to={data.suspendedOrBannedUsers > 0 ? '/admin/users?status=RESTRICTED' : '/admin/users'}
          className="group flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900/95 border border-slate-200/85 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 shadow-soft-sm hover:shadow-card-hover transition-all"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                data.suspendedOrBannedUsers > 0
                  ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                  : 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400'
              }`}
            >
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-400 dark:text-slate-500">
                {isVi ? 'Bảo mật & RBAC' : 'RBAC & Security'}
              </p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug mt-0.5 tabular-nums">
                {data.suspendedOrBannedUsers > 0
                  ? isVi
                    ? `${data.suspendedOrBannedUsers} tài khoản bị hạn chế`
                    : `${data.suspendedOrBannedUsers} restricted accounts`
                  : isVi
                  ? `${data.activeUsers} tài khoản ổn định`
                  : `${data.activeUsers} active accounts`}
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
        </Link>
      </div>

      {/* 2. Six Executive KPI Cards (Balanced 3x2 Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Users KPI */}
        <Link
          to="/admin/users"
          className={`group ${adminSurfaceCls} hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-card-hover p-5 transition-all`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400">
              {isVi ? 'Tài khoản Người dùng' : 'Total Platform Users'}
            </span>
            <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white" data-testid="kpi-total-users">
              {data.totalUsers}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 tabular-nums">
              {activeUserPct}% {isVi ? 'hoạt động' : 'active'}
            </span>
          </div>
          <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${activeUserPct}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              <strong className="text-slate-800 dark:text-slate-200">{data.totalCandidates}</strong> {isVi ? 'Ứng viên' : 'Candidates'}
            </span>
            <span>
              <strong className="text-slate-800 dark:text-slate-200">{data.totalRecruiters}</strong> {isVi ? 'NTD' : 'Recruiters'}
            </span>
            <span>
              <strong className="text-slate-800 dark:text-slate-200">{totalAdmins}</strong> {isVi ? 'Admin' : 'Admins'}
            </span>
          </div>
        </Link>

        {/* Companies KPI */}
        <Link
          to="/admin/moderation?tab=companies"
          className={`group ${adminSurfaceCls} hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-card-hover p-5 transition-all`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400">
              {isVi ? 'Doanh nghiệp Đối tác' : 'Partner Enterprises'}
            </span>
            <span className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Building2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white" data-testid="kpi-total-companies">
              {data.totalCompanies}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 tabular-nums">
              {data.verifiedCompanies} {isVi ? 'đã xác minh' : 'verified'}
            </span>
          </div>
          <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-teal-500 rounded-full transition-all" style={{ width: `${verifiedCompPct}%` }} />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {verifiedCompPct}% {isVi ? 'đạt chuẩn pháp lý' : 'verified rate'}
            </span>
            <span className={data.pendingCompanies > 0 ? 'text-amber-600 dark:text-amber-400 font-bold' : ''}>
              {data.pendingCompanies} {isVi ? 'chờ thẩm định' : 'pending'}
            </span>
          </div>
        </Link>

        {/* Jobs KPI */}
        <Link
          to="/admin/moderation?tab=jobs"
          className={`group ${adminSurfaceCls} hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-card-hover p-5 transition-all`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400">
              {isVi ? 'Tin Tuyển dụng' : 'Job Postings'}
            </span>
            <span className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Briefcase className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white" data-testid="kpi-total-jobs">
              {data.totalJobs}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-cyan-50 dark:bg-cyan-950/70 text-cyan-700 dark:text-cyan-300 tabular-nums">
              {data.publishedJobs} {isVi ? 'đang mở' : 'live'}
            </span>
          </div>
          <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-cyan-500 rounded-full transition-all" style={{ width: `${publishedJobPct}%` }} />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              <strong className="text-slate-800 dark:text-slate-200">{data.publishedJobs}</strong> {isVi ? 'đang hiển thị' : 'published'}
            </span>
            <span>
              <strong className="text-slate-800 dark:text-slate-200">{data.pendingOrDraftJobs}</strong> {isVi ? 'chờ duyệt / nháp' : 'pending / draft'}
            </span>
          </div>
        </Link>

        {/* Applications KPI */}
        <div className={`${adminSurfaceCls} p-5`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400">
              {isVi ? 'Hồ sơ Ứng tuyển & Phỏng vấn' : 'Applications & Interviews'}
            </span>
            <span className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <FileCheck2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white" data-testid="kpi-total-applications">
              {data.totalApplications}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 tabular-nums">
              {isVi ? 'Tỷ lệ tuyển:' : 'Hire Rate:'} {data.overallHireRate}%
            </span>
          </div>
          <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-sky-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, Math.max(data.overallHireRate > 0 ? 8 : 0, data.overallHireRate))}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              <strong className="text-slate-800 dark:text-slate-200">{data.totalInterviews}</strong> {isVi ? 'lịch phỏng vấn' : 'interviews scheduled'}
            </span>
            <span>6 {isVi ? 'giai đoạn ATS' : 'ATS stages'}</span>
          </div>
        </div>

        {/* Skills KPI */}
        <Link
          to="/admin/skills"
          className={`group ${adminSurfaceCls} hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-card-hover p-5 transition-all`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400">
              {isVi ? 'Từ điển Kỹ năng Chuẩn AI' : 'Master Skill Taxonomy'}
            </span>
            <span className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <BookOpen className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white" data-testid="kpi-total-skills">
              {data.totalSkills}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 tabular-nums">
              {activeSkills}/{data.totalSkills} {isVi ? 'kích hoạt' : 'active'}
            </span>
          </div>
          <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${activeSkillPct}%` }} />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{isVi ? '8 nhóm công nghệ chuẩn' : '8 canonical tech domains'}</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 group-hover:underline">
              {isVi ? 'Quản lý →' : 'Manage →'}
            </span>
          </div>
        </Link>

        {/* Avg AI Match Score KPI */}
        <div className={`${adminSurfaceCls} p-5`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400">
              {isVi ? 'Điểm Khớp AI Trung bình' : 'Avg Platform AI Match'}
            </span>
            <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400" data-testid="kpi-avg-match-score">
              {data.averagePlatformMatchScore}%
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 tabular-nums">
              {data.aiMetrics.highMatchCount} {isVi ? 'hồ sơ ≥75%' : 'profiles ≥75%'}
            </span>
          </div>
          <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, data.averagePlatformMatchScore)}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              <strong className="text-slate-800 dark:text-slate-200">{data.aiMetrics.totalScoredApplications}</strong>{' '}
              {isVi ? 'lượt chấm ATS' : 'ATS evaluations'}
            </span>
            <span>
              {data.aiMetrics.averageLatencyMs} ms {isVi ? 'phản hồi' : 'latency'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. AI Engine Health & Telemetry Panel (UC-ADM-06) */}
      <div
        className={`${adminSurfaceCls} p-5 sm:p-6 relative overflow-hidden`}
        data-testid="ai-telemetry-panel"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 w-64 h-64 rounded-full bg-emerald-500/6 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  {isVi ? 'Giám sát AI Matching & Hệ thống Chấm điểm ATS' : 'AI Matching Engine & ATS Telemetry'}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 tabular-nums">
                  <Activity className="w-3 h-3 animate-pulse text-emerald-500" />
                  {isVi ? `Hoạt động ổn định (${data.aiMetrics.uptimePercentage}%)` : `Operational (${data.aiMetrics.uptimePercentage}%)`}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                {isVi ? 'Mô hình đang chạy: ' : 'Active Model: '}
                <span className="font-semibold text-slate-800 dark:text-slate-200">{data.aiMetrics.activeModelName}</span>
                {' · '}
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  Cross-Attention Transformer + Skill Ontology
                </span>
              </p>
            </div>
          </div>

          <Link
            to="/admin/skills"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 transition shrink-0 self-start lg:self-auto"
          >
            <span>{isVi ? 'Cấu hình Từ điển Kỹ năng AI' : 'Configure AI Skill Taxonomy'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-5">
          <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 p-4">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isVi ? 'Độ trễ suy luận trung bình' : 'Avg Inference Latency'}
            </span>
            <div className="mt-1.5 text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
              {data.aiMetrics.averageLatencyMs} ms
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {isVi ? 'Chấm điểm CV–JD thời gian thực' : 'Real-time CV-to-JD scoring'}
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 p-4">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isVi ? 'Tổng lượt chấm điểm ATS' : 'Total ATS Evaluations'}
            </span>
            <div className="mt-1.5 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {data.aiMetrics.totalScoredApplications}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {isVi ? 'Đơn ứng tuyển đã phân tích' : 'Scored candidate applications'}
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 p-4">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isVi ? 'Ứng viên Độ khớp Cao (≥75%)' : 'High-Match Candidates (≥75%)'}
            </span>
            <div className="mt-1.5 text-2xl font-extrabold tabular-nums text-teal-600 dark:text-teal-400">
              {data.aiMetrics.highMatchCount}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {isVi ? 'Khớp kỹ năng cốt lõi & thâm niên' : 'Strong core skill & seniority fit'}
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 p-4">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isVi ? 'Kho Ứng viên Mở (Talent Pool)' : 'Open Talent Pool'}
            </span>
            <div className="mt-1.5 text-2xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
              {data.aiMetrics.openToWorkCandidates}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {isVi ? 'Sẵn sàng nhận lời mời từ NTD' : 'Ready for direct recruiter invites'}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Platform Recruitment Funnel & Top Partner Companies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Funnel */}
        <div className={`lg:col-span-6 ${adminSurfaceCls} p-5 sm:p-6 flex flex-col justify-between`}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{isVi ? 'Phễu Chuyển đổi Ứng tuyển Toàn sàn' : 'Platform Recruitment Funnel'}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {isVi
                    ? `Phân bổ ${data.totalApplications} hồ sơ ứng tuyển qua 6 giai đoạn ATS`
                    : `Distribution of ${data.totalApplications} applications across 6 ATS stages`}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800 tabular-nums shrink-0">
                {isVi ? 'Tỷ lệ tuyển:' : 'Hire Rate:'} {data.overallHireRate}%
              </span>
            </div>

            <div className="space-y-4">
              {data.applicationsByStage.map((st) => {
                const barColor = STAGE_BAR_COLOR[st.stage] ?? 'bg-emerald-600';
                const stageDisplay = isVi
                  ? STAGE_LABEL_VI[st.stage] ?? st.label
                  : STAGE_LABEL_EN[st.stage] ?? st.label;
                return (
                  <div key={st.stage} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                      <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${barColor} shrink-0`} />
                        <span>{stageDisplay}</span>
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                        {st.count} {isVi ? 'hồ sơ' : 'apps'}{' '}
                        <span className="text-xs font-medium text-slate-400">({st.percentage}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor} transition-all duration-500`}
                        style={{ width: `${st.count > 0 ? Math.max(st.percentage, 4) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {isVi ? 'Tổng lịch phỏng vấn đã tạo:' : 'Total interviews scheduled:'}{' '}
              <strong className="text-slate-900 dark:text-white">{data.totalInterviews}</strong>
            </span>
            <span>
              {isVi ? 'Điểm khớp ATS trung bình:' : 'Average ATS Match:'}{' '}
              <strong className="text-emerald-600 dark:text-emerald-400">{data.averagePlatformMatchScore}%</strong>
            </span>
          </div>
        </div>

        {/* Top Companies Leaderboard */}
        <div className={`lg:col-span-6 ${adminSurfaceCls} p-5 sm:p-6 flex flex-col justify-between`}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{isVi ? 'Top Doanh nghiệp Tuyển dụng Sôi động' : 'Top Hiring Partner Enterprises'}</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isVi
                    ? 'Xếp hạng theo số tin tuyển dụng và hồ sơ thực tế đã nhận'
                    : 'Ranked by active job postings and verified applications received'}
                </p>
              </div>
              <Link
                to="/admin/moderation?tab=companies"
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>{isVi ? 'Kiểm duyệt' : 'Moderate'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {data.topCompanies.length === 0 ? (
              <EmptyState title={isVi ? 'Chưa có dữ liệu doanh nghiệp' : 'No company data yet'} />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.topCompanies.map((comp, idx) => (
                  <div key={comp.companyId} className="py-3 flex items-center justify-between gap-3 group">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg text-[11px] font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                          idx < 3
                            ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <CompanyAvatar name={comp.companyName} logoUrl={comp.logoUrl} size="sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/companies/${comp.companyId}`}
                            className="text-sm font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 truncate transition-colors"
                          >
                            {comp.companyName}
                          </Link>
                          {comp.verificationStatus === 'VERIFIED' ? (
                            <span title={isVi ? 'Đã xác minh' : 'Verified'}>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            </span>
                          ) : comp.verificationStatus === 'PENDING' ? (
                            <span title={isVi ? 'Chờ duyệt' : 'Pending'}>
                              <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            </span>
                          ) : (
                            <span title={isVi ? 'Từ chối' : 'Rejected'}>
                              <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {comp.industry || (isVi ? 'Chưa cập nhật lĩnh vực' : 'Industry not specified')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                      <div className="px-2.5 py-1 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">{comp.jobCount}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1">{isVi ? 'Tin' : 'Jobs'}</span>
                      </div>
                      <div className="px-2.5 py-1 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-800/60">
                        <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                          {comp.applicationCount}
                        </span>
                        <span className="text-[11px] text-emerald-600/90 dark:text-emerald-400/90 ml-1">
                          {isVi ? 'Đơn' : 'Apps'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {isVi ? 'Đã xác minh pháp lý:' : 'Verified partner enterprises:'}{' '}
              <strong className="text-emerald-600 dark:text-emerald-400">
                {data.verifiedCompanies}/{data.totalCompanies}
              </strong>
            </span>
            <Link to="/companies" className="font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-600">
              {isVi ? 'Xem danh bạ công ty →' : 'View public directory →'}
            </Link>
          </div>
        </div>
      </div>

      {/* 5. Top In-Demand Skills Supply vs Demand Matrix */}
      <div className={`${adminSurfaceCls} p-5 sm:p-6`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{isVi ? 'Ma trận Cung – Cầu Kỹ năng Công nghệ Toàn sàn' : 'Platform Tech Skill Supply vs. Demand Matrix'}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isVi
                ? 'So sánh nhu cầu tuyển dụng từ JD với nguồn cung hồ sơ ứng viên'
                : 'Comparing employer job demand against candidate talent supply'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                {isVi ? 'Cầu (Tin tuyển)' : 'Demand (Jobs)'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 dark:bg-sky-500" />
                {isVi ? 'Cung (Ứng viên)' : 'Supply (Candidates)'}
              </span>
            </div>
            <Link
              to="/admin/skills"
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>{isVi ? `Quản lý ${data.totalSkills} kỹ năng` : `Manage all ${data.totalSkills} skills`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {data.topSkills.map((sk) => {
            const totalVolume = sk.jobCount + sk.candidateCount;
            const demandPct = totalVolume > 0 ? Math.round((sk.jobCount / totalVolume) * 100) : 0;
            const categoryText = isVi
              ? CATEGORY_LABEL_VI[sk.category] ?? sk.category
              : CATEGORY_LABEL_EN[sk.category] ?? sk.category;
            return (
              <div
                key={sk.skillId}
                className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-slate-800/40 hover:border-emerald-400/60 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                    {sk.skillName}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800 shrink-0">
                    {categoryText}
                  </span>
                </div>

                {/* Supply vs Demand visual ratio bar */}
                <div
                  className={`mt-3 w-full h-1.5 rounded-full overflow-hidden flex ${
                    totalVolume > 0 ? 'bg-sky-300/80 dark:bg-sky-500/45' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                >
                  {totalVolume > 0 && (
                    <div
                      className="h-full bg-emerald-500"
                      style={{ width: `${demandPct}%` }}
                      title={`${isVi ? 'Cầu' : 'Demand'}: ${sk.jobCount}`}
                    />
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums">
                  <span className="text-slate-500 dark:text-slate-400">
                    {isVi ? 'Cầu:' : 'Demand:'}{' '}
                    <strong className="text-emerald-600 dark:text-emerald-400">
                      {sk.jobCount} {isVi ? 'Tin' : 'Jobs'}
                    </strong>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {isVi ? 'Cung:' : 'Supply:'}{' '}
                    <strong className="text-sky-600 dark:text-sky-400">
                      {sk.candidateCount} {isVi ? 'Hồ sơ' : 'Profiles'}
                    </strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
