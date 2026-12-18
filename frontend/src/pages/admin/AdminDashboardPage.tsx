import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSearch,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { adminApi } from '../../lib/api';
import { getStageLabels } from '../../lib/format';
import type { PlatformOverview } from '../../lib/types';
import { CompanyAvatar, EmptyState, ErrorBox, PageLoader } from '../../components/ui/primitives';
import { usePageTitle } from '../../lib/usePageTitle';
import { AdminHeader } from './AdminHeader';
import {
  AdminMetricStrip,
  adminBtnPrimary,
  adminBtnSecondary,
  adminPageCls,
  adminSurfaceCls,
  adminTableHeadCls,
} from './adminShared';
import { useLanguage } from '../../i18n/LanguageContext';

const STAGE_BAR_COLOR: Record<string, string> = {
  APPLIED: 'bg-slate-400 dark:bg-slate-500',
  SCREENING: 'bg-emerald-400 dark:bg-emerald-500',
  INTERVIEW: 'bg-emerald-500 dark:bg-emerald-400',
  OFFERED: 'bg-emerald-600 dark:bg-emerald-500',
  HIRED: 'bg-emerald-700 dark:bg-emerald-300',
  REJECTED: 'bg-rose-400 dark:bg-rose-500',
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
  OTHER: 'Other',
};

export const AdminDashboardPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Tổng quan Quản trị & AI Telemetry' : 'Platform Operations & AI Telemetry');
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
      title={isVi ? 'Tổng quan vận hành' : 'Platform Operations'}
      subtitle={
        isVi
          ? 'Giám sát tài khoản, xác minh doanh nghiệp, phễu chuyển đổi tuyển dụng và hiệu năng hệ thống AI Matching.'
          : 'Monitor accounts, enterprise verification, hiring funnel conversion, and real-time AI Matching telemetry.'
      }
      rightSlot={
        <>
          <Link to="/admin/audit-logs" className={adminBtnSecondary}>
            <FileSearch className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>{isVi ? 'Nhật ký Audit' : 'Audit Trail'}</span>
          </Link>
          <button type="button" onClick={loadOverview} disabled={loading} className={adminBtnPrimary}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isVi ? 'Làm mới' : 'Refresh'}</span>
          </button>
        </>
      }
    />
  );

  if (loading && !data) {
    return (
      <div className={adminPageCls} data-testid="admin-dashboard-page">
        {header}
        <PageLoader />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className={adminPageCls} data-testid="admin-dashboard-page">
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
  const maxStageCount = Math.max(1, ...data.applicationsByStage.map((s) => s.count));
  const pendingTotal = (data.pendingCompanies || 0) + (data.pendingOrDraftJobs || 0) + (data.suspendedOrBannedUsers || 0);

  return (
    <div className={adminPageCls} data-testid="admin-dashboard-page">
      {header}

      {error && <ErrorBox message={error} onRetry={loadOverview} />}

      {/* 1. Unified Executive Ledger Strip — 4 core platform signals, zero nested progress bars */}
      <AdminMetricStrip
        items={[
          {
            key: 'users',
            label: isVi ? 'Tài khoản người dùng' : 'Platform users',
            value: data.totalUsers,
            valueTestId: 'kpi-total-users',
            tone: data.suspendedOrBannedUsers > 0 ? 'amber' : 'neutral',
            to: data.suspendedOrBannedUsers > 0 ? '/admin/users?status=RESTRICTED' : '/admin/users',
            meta:
              data.suspendedOrBannedUsers > 0
                ? isVi
                  ? `${activeUserPct}% hoạt động · ${data.suspendedOrBannedUsers} hạn chế`
                  : `${activeUserPct}% active · ${data.suspendedOrBannedUsers} restricted`
                : isVi
                ? `${data.totalCandidates} ứng viên · ${data.totalRecruiters} NTD · ${totalAdmins} Admin`
                : `${data.totalCandidates} candidates · ${data.totalRecruiters} recruiters · ${totalAdmins} admin`,
          },
          {
            key: 'companies',
            label: isVi ? 'Doanh nghiệp đối tác' : 'Partner enterprises',
            value: data.totalCompanies,
            valueTestId: 'kpi-total-companies',
            tone: data.pendingCompanies > 0 ? 'amber' : 'neutral',
            to: data.pendingCompanies > 0 ? '/admin/moderation?tab=companies&status=PENDING' : '/admin/moderation?tab=companies',
            meta: isVi
              ? `${data.verifiedCompanies}/${data.totalCompanies} xác minh · ${data.pendingCompanies} chờ duyệt`
              : `${data.verifiedCompanies}/${data.totalCompanies} verified · ${data.pendingCompanies} pending`,
          },
          {
            key: 'jobs',
            label: isVi ? 'Tin tuyển dụng' : 'Job postings',
            value: data.totalJobs,
            valueTestId: 'kpi-total-jobs',
            tone: data.pendingOrDraftJobs > 0 ? 'amber' : 'neutral',
            to: data.pendingOrDraftJobs > 0 ? '/admin/moderation?tab=jobs&status=PENDING_APPROVAL' : '/admin/moderation?tab=jobs',
            meta: isVi
              ? `${data.publishedJobs} đang mở · ${data.pendingOrDraftJobs} chờ duyệt / nháp`
              : `${data.publishedJobs} live · ${data.pendingOrDraftJobs} pending / draft`,
          },
          {
            key: 'applications',
            label: isVi ? 'Hồ sơ & Đánh giá' : 'Applications & reviews',
            value: data.totalApplications,
            valueTestId: 'kpi-total-applications',
            tone: 'neutral',
            to: '/admin/reviews',
            meta: isVi
              ? `Tỷ lệ tuyển ${data.overallHireRate}% · ${data.totalInterviews} PV · ${totalReviews} đánh giá`
              : `${data.overallHireRate}% hire rate · ${data.totalInterviews} interviews · ${totalReviews} reviews`,
          },
        ]}
      />

      {/* 2. Primary Analytical Row: Recruitment Funnel (7 cols) + AI Engine Operations (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recruitment Funnel */}
        <section className={`lg:col-span-7 ${adminSurfaceCls} overflow-hidden flex flex-col justify-between`}>
          <div>
            <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[14.5px] font-semibold text-slate-900 dark:text-[#F2EFE9]">
                  {isVi ? 'Phễu chuyển đổi ứng tuyển toàn sàn' : 'Platform recruitment funnel'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {isVi
                    ? `Phân bổ ${data.totalApplications} hồ sơ qua quy trình 5 vòng và trạng thái kết thúc`
                    : `Distribution of ${data.totalApplications} applications across hiring stages`}
                </p>
              </div>
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                {isVi ? 'Tỷ lệ tuyển:' : 'Hire rate:'} {data.overallHireRate}%
              </span>
            </div>

            <div className="px-5 py-4 space-y-3">
              {data.applicationsByStage.map((st) => {
                const barColor = STAGE_BAR_COLOR[st.stage] ?? 'bg-emerald-600';
                const stageLabels = getStageLabels(language);
                const stageDisplay = (stageLabels as Record<string, string>)[st.stage] ?? st.label;
                const relativeWidth = st.count > 0 ? Math.max(4, Math.round((st.count / maxStageCount) * 100)) : 0;
                return (
                  <div key={st.stage} className="grid grid-cols-[118px_1fr_92px] items-center gap-3">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2 truncate">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${barColor}`} />
                      <span className="truncate">{stageDisplay}</span>
                    </span>

                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800/90 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor} transition-[width] duration-500`}
                        style={{ width: `${relativeWidth}%` }}
                      />
                    </div>

                    <div className="text-right text-xs tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-slate-900 dark:text-[#F2EFE9]">{st.count}</span>
                      <span className="text-slate-500 dark:text-slate-400 ml-1">({st.percentage}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5]/80 dark:bg-[#171614] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {isVi ? 'Lịch phỏng vấn đã tạo:' : 'Scheduled interviews:'}{' '}
              <strong className="font-semibold text-slate-900 dark:text-[#F2EFE9]">{data.totalInterviews}</strong>
            </span>
            <span>
              {isVi ? 'Đánh giá doanh nghiệp:' : 'Company reviews:'}{' '}
              <strong className="font-semibold text-slate-900 dark:text-[#F2EFE9]">{totalReviews}</strong>
              {hiddenReviews > 0 && (
                <span className="text-slate-500 dark:text-slate-400">
                  {' '}
                  ({hiddenReviews} {isVi ? 'ẩn' : 'hidden'})
                </span>
              )}
            </span>
          </div>
        </section>

        {/* AI Engine & Governance Health Panel (Hairline-divided 2x2 grid, ZERO nested cards) */}
        <section
          className={`lg:col-span-5 ${adminSurfaceCls} overflow-hidden flex flex-col justify-between`}
          data-testid="ai-telemetry-panel"
        >
          <div>
            <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-[14.5px] font-semibold text-slate-900 dark:text-[#F2EFE9]">
                  {isVi ? 'AI Matching & Hệ thống ATS' : 'AI Matching & ATS Engine'}
                </h2>
                <p className="text-xs leading-snug text-slate-500 dark:text-slate-400 mt-0.5" title={data.aiMetrics.activeModelName}>
                  {data.aiMetrics.activeModelName}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-emerald-700 dark:text-emerald-400 shrink-0 tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                {data.aiMetrics.uptimePercentage}%
              </span>
            </div>

            <div className="grid grid-cols-2 divide-x divide-y divide-slate-200/80 dark:divide-slate-800">
              <div className="px-4 py-3.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  {isVi ? 'Điểm khớp AI trung bình' : 'Avg AI match score'}
                </span>
                <div
                  className="mt-1 text-xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400"
                  data-testid="kpi-avg-match-score"
                >
                  {data.averagePlatformMatchScore}%
                </div>
                <span className="text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {data.aiMetrics.highMatchCount} {isVi ? 'hồ sơ ≥75%' : 'profiles ≥75%'}
                </span>
              </div>

              <div className="px-4 py-3.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  {isVi ? 'Độ trễ suy luận TB' : 'Avg inference latency'}
                </span>
                <div className="mt-1 text-xl font-semibold tabular-nums text-slate-900 dark:text-[#F2EFE9]">
                  {data.aiMetrics.averageLatencyMs} <span className="text-xs font-normal text-slate-500">ms</span>
                </div>
                <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                  {isVi ? 'Chấm điểm CV–JD trực tiếp' : 'Real-time CV–JD scoring'}
                </span>
              </div>

              <div className="px-4 py-3.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  {isVi ? 'Lượt chấm điểm ATS' : 'ATS evaluations'}
                </span>
                <div className="mt-1 text-xl font-semibold tabular-nums text-slate-900 dark:text-[#F2EFE9]">
                  {data.aiMetrics.totalScoredApplications}
                </div>
                <span className="text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {data.aiMetrics.openToWorkCandidates} {isVi ? 'ứng viên mở' : 'open talent pool'}
                </span>
              </div>

              <div className="px-4 py-3.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  {isVi ? 'Từ điển kỹ năng AI' : 'Master skill taxonomy'}
                </span>
                <div
                  className="mt-1 text-xl font-semibold tabular-nums text-slate-900 dark:text-[#F2EFE9]"
                  data-testid="kpi-total-skills"
                >
                  {data.totalSkills}
                </div>
                <span className="text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {activeSkills}/{data.totalSkills} {isVi ? 'đang kích hoạt' : 'active'}
                </span>
              </div>
            </div>
          </div>

          <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5]/80 dark:bg-[#171614] flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  pendingTotal > 0 ? 'bg-amber-500' : 'bg-emerald-600 dark:bg-emerald-400'
                }`}
              />
              {pendingTotal > 0
                ? isVi
                  ? `${pendingTotal} mục cần xử lý kiểm duyệt`
                  : `${pendingTotal} items awaiting action`
                : isVi
                ? 'Hàng đợi kiểm duyệt đã xử lý hết'
                : 'Moderation queue clear'}
            </span>
            <Link
              to="/admin/skills"
              className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>{isVi ? 'Cấu hình kỹ năng' : 'Manage taxonomy'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>

      {/* 3. Comparative Enterprise Tables: Top Hiring Partners (6 cols) + Skill Supply/Demand Ledger (6 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top Hiring Enterprises Table */}
        <section className={`lg:col-span-6 ${adminSurfaceCls} overflow-hidden flex flex-col justify-between`}>
          <div>
            <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[14.5px] font-semibold text-slate-900 dark:text-[#F2EFE9]">
                  {isVi ? 'Doanh nghiệp tuyển dụng nổi bật' : 'Top hiring partner enterprises'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isVi ? 'Xếp hạng theo số tin mở và hồ sơ đã nhận' : 'Ranked by open postings and applications'}
                </p>
              </div>
              <Link
                to="/admin/moderation?tab=companies"
                className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>{isVi ? 'Kiểm duyệt' : 'Moderate'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {data.topCompanies.length === 0 ? (
              <div className="p-4">
                <EmptyState title={isVi ? 'Chưa có dữ liệu doanh nghiệp' : 'No company data yet'} />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={adminTableHeadCls}>
                      <th className="py-2.5 pl-5 pr-2 w-9 font-medium">#</th>
                      <th className="py-2.5 px-2 font-medium">{isVi ? 'Doanh nghiệp' : 'Enterprise'}</th>
                      <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">{isVi ? 'Tin' : 'Jobs'}</th>
                      <th className="py-2.5 pl-3 pr-5 text-right font-medium whitespace-nowrap">{isVi ? 'Đơn' : 'Apps'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                    {data.topCompanies.map((comp, idx) => (
                      <tr key={comp.companyId} className="hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] transition-colors">
                        <td className="py-2.5 pl-5 pr-2 text-xs font-mono text-slate-400 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CompanyAvatar name={comp.companyName} logoUrl={comp.logoUrl} size="sm" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <Link
                                  to={`/companies/${comp.companyId}`}
                                  className="font-medium text-slate-900 dark:text-[#F2EFE9] hover:text-emerald-700 dark:hover:text-emerald-400 truncate transition-colors"
                                >
                                  {comp.companyName}
                                </Link>
                                {comp.verificationStatus === 'VERIFIED' ? (
                                  <span title={isVi ? 'Đã xác minh' : 'Verified'}>
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                  </span>
                                ) : comp.verificationStatus === 'PENDING' ? (
                                  <span title={isVi ? 'Chờ duyệt' : 'Pending'}>
                                    <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                  </span>
                                ) : (
                                  <span title={isVi ? 'Từ chối' : 'Rejected'}>
                                    <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {comp.industry || (isVi ? 'Chưa cập nhật lĩnh vực' : 'Not specified')}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium text-slate-700 dark:text-slate-200 tabular-nums">
                          {comp.jobCount}
                        </td>
                        <td className="py-2.5 pl-3 pr-5 text-right font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {comp.applicationCount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5]/80 dark:bg-[#171614] flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {isVi ? 'Đã xác minh pháp lý:' : 'Verified enterprises:'}{' '}
              <strong className="font-semibold text-slate-900 dark:text-[#F2EFE9]">
                {data.verifiedCompanies}/{data.totalCompanies}
              </strong>
            </span>
            <Link to="/companies" className="font-medium text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400">
              {isVi ? 'Danh bạ công khai →' : 'Public directory →'}
            </Link>
          </div>
        </section>

        {/* Skill Supply vs. Demand Comparative Table (replaces 8 nested mini-cards) */}
        <section className={`lg:col-span-6 ${adminSurfaceCls} overflow-hidden flex flex-col justify-between`}>
          <div>
            <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[14.5px] font-semibold text-slate-900 dark:text-[#F2EFE9]">
                  {isVi ? 'Cung – cầu kỹ năng trọng tâm' : 'Top skill supply vs. demand'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isVi ? 'Đối chiếu nhu cầu JD và nguồn cung hồ sơ ứng viên' : 'Employer JD demand vs. candidate profiles'}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11.5px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  {isVi ? 'Cầu' : 'Demand'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                  {isVi ? 'Cung' : 'Supply'}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={adminTableHeadCls}>
                    <th className="py-2.5 pl-5 pr-3 font-medium">{isVi ? 'Kỹ năng' : 'Skill'}</th>
                    <th className="py-2.5 px-3 font-medium w-32">{isVi ? 'Tỷ trọng' : 'Ratio'}</th>
                    <th className="py-2.5 px-3 text-right font-medium whitespace-nowrap">{isVi ? 'Cầu' : 'Jobs'}</th>
                    <th className="py-2.5 pl-3 pr-5 text-right font-medium whitespace-nowrap">{isVi ? 'Cung' : 'Cand.'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                  {data.topSkills.map((sk) => {
                    const totalVolume = sk.jobCount + sk.candidateCount;
                    const demandPct = totalVolume > 0 ? Math.round((sk.jobCount / totalVolume) * 100) : 0;
                    const categoryText = isVi
                      ? CATEGORY_LABEL_VI[sk.category] ?? sk.category
                      : CATEGORY_LABEL_EN[sk.category] ?? sk.category;
                    return (
                      <tr key={sk.skillId} className="hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] transition-colors">
                        <td className="py-2.5 pl-5 pr-3">
                          <div className="font-medium text-slate-900 dark:text-[#F2EFE9] truncate max-w-[190px]">
                            {sk.skillName}
                          </div>
                          <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
                            {categoryText}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div
                            className={`w-full h-1.5 rounded-full overflow-hidden flex ${
                              totalVolume > 0 ? 'bg-slate-200 dark:bg-slate-700' : 'bg-slate-100 dark:bg-slate-800'
                            }`}
                            title={`${isVi ? 'Cầu' : 'Demand'} ${demandPct}% · ${isVi ? 'Cung' : 'Supply'} ${100 - demandPct}%`}
                          >
                            {totalVolume > 0 && (
                              <div className="h-full bg-emerald-600 dark:bg-emerald-400" style={{ width: `${demandPct}%` }} />
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {sk.jobCount}
                        </td>
                        <td className="py-2.5 pl-3 pr-5 text-right font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                          {sk.candidateCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5]/80 dark:bg-[#171614] flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {isVi ? 'Tổng danh mục chuẩn hóa:' : 'Canonical taxonomy:'}{' '}
              <strong className="font-semibold text-slate-900 dark:text-[#F2EFE9]">{data.totalSkills}</strong>
            </span>
            <Link
              to="/admin/skills"
              className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              <span>{isVi ? 'Quản lý từ điển →' : 'Manage skills →'}</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
