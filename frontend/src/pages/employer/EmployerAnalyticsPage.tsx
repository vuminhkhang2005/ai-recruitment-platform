import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  RefreshCw,
  Target,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { analyticsApi, exportApi } from '../../lib/api';
import type { RecruitmentAnalytics, TopJobMetric } from '../../lib/types';
import { usePageTitle } from '../../lib/usePageTitle';
import { useLanguage } from '../../i18n/LanguageContext';
import { EmptyState, ErrorBox, PageLoader, btnSecondary } from '../../components/ui/primitives';
import { ExportMenu } from '../../components/ui/ExportMenu';

function pct(part: number, total: number): number {
  if (!total || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((part / total) * 100)));
}

export const EmployerAnalyticsPage: React.FC = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  usePageTitle(isEn ? 'Recruitment Analytics & Funnel' : 'Thống kê & Phễu tuyển dụng');

  const [data, setData] = useState<RecruitmentAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = () => {
    setLoading(true);
    setError(null);
    analyticsApi
      .getAnalytics()
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading && !data) return <PageLoader />;

  const applied = data?.funnel.appliedCount ?? 0;
  const screening = data?.funnel.screeningCount ?? 0;
  const interview = data?.funnel.interviewCount ?? 0;
  const offered = data?.funnel.offeredCount ?? 0;
  const hired = data?.funnel.hiredCount ?? 0;

  // End-to-end conversion rates against total applicants (honest overall funnel ratios)
  const overallScreeningPct = pct(screening, applied);
  const overallInterviewPct = pct(interview, applied);
  const overallOfferPct = pct(offered, applied);
  const overallHirePct = pct(hired, applied);

  // Stage-to-stage conversion rates (relative to immediately preceding stage)
  const stepScreeningPct = pct(screening, applied);
  const stepInterviewPct = pct(interview, screening);
  const stepOfferPct = pct(offered, interview);
  const stepHirePct = pct(hired, offered);

  const funnelStages = [
    {
      step: '1',
      label: isEn ? 'Applied' : 'Đã nộp',
      count: applied,
      overallPct: applied > 0 ? 100 : 0,
      stepPct: null as number | null,
      sub: isEn ? 'Total applicants received' : 'Tổng hồ sơ đã nộp',
      emphasis: false,
    },
    {
      step: '2',
      label: isEn ? 'Screening' : 'Sàng lọc',
      count: screening,
      overallPct: overallScreeningPct,
      stepPct: stepScreeningPct,
      sub: isEn ? 'Passed initial CV review' : 'Vượt qua vòng sàng lọc',
      emphasis: false,
    },
    {
      step: '3',
      label: isEn ? 'Interview' : 'Phỏng vấn',
      count: interview,
      overallPct: overallInterviewPct,
      stepPct: stepInterviewPct,
      sub: isEn ? 'Invited to interview' : 'Tham gia phỏng vấn',
      emphasis: false,
    },
    {
      step: '4',
      label: isEn ? 'Offered' : 'Đề nghị (Offer)',
      count: offered,
      overallPct: overallOfferPct,
      stepPct: stepOfferPct,
      sub: isEn ? 'Received job offer' : 'Đã gửi thư đề nghị',
      emphasis: false,
    },
    {
      step: '5',
      label: isEn ? 'Hired' : 'Đã tuyển',
      count: hired,
      overallPct: overallHirePct,
      stepPct: stepHirePct,
      sub: isEn ? 'Onboarded successfully' : 'Tiếp nhận thành công',
      emphasis: true,
    },
  ];

  // Monotonic stacked segments along total applicant base (sum <= 100%)
  const hireSeg = overallHirePct;
  const offerOnlySeg = Math.max(0, overallOfferPct - overallHirePct);
  const interviewOnlySeg = Math.max(0, overallInterviewPct - overallOfferPct);
  const screeningOnlySeg = Math.max(0, overallScreeningPct - overallInterviewPct);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" data-testid="employer-analytics-page">
      {/* Header — no eyebrow above h1; company context folded cleanly into subtitle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2.5">
            <span>{isEn ? 'Recruitment Analytics & Funnel' : 'Thống kê & Phễu tuyển dụng'}</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {data?.companyName && (
              <>
                <span className="font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 align-baseline">
                  <BarChart3 className="w-3.5 h-3.5 stroke-[1.5] shrink-0 self-center" />
                  {data.companyName}
                </span>
                <span className="text-slate-300 dark:text-slate-700 mx-2" aria-hidden="true">·</span>
              </>
            )}
            <span>
              {isEn
                ? 'End-to-end hiring conversion across 5 stages and skill match quality distribution.'
                : 'Hiệu quả chuyển đổi xuyên suốt quy trình 5 vòng và chất lượng độ khớp kỹ năng ứng viên.'}
            </span>
          </p>
          <p className="print-only text-xs text-slate-500 mt-1">
            {isEn ? 'Exported on ' : 'Xuất ngày '}
            {new Date().toLocaleString(isEn ? 'en-GB' : 'vi-VN')} · TalentBridge
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0 no-print">
          <ExportMenu testId="export-analytics" disabled={!data} onExportCsv={(l) => exportApi.analytics(l)} />
          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
            className={`${btnSecondary} text-xs py-2 px-2.5 sm:px-3 whitespace-nowrap shrink-0`}
            title={isEn ? 'Refresh data' : 'Làm mới dữ liệu'}
          >
            <RefreshCw className={`w-3.5 h-3.5 stroke-[1.5] shrink-0 ${loading ? 'animate-spin' : ''}`} />
            {isEn ? 'Refresh' : 'Làm mới'}
          </button>
          <Link to="/employer" className={`${btnSecondary} text-xs py-2 px-2.5 sm:px-3 whitespace-nowrap shrink-0`}>
            {isEn ? 'Manage jobs' : 'Quản lý tin'}
          </Link>
        </div>
      </div>

      {error && <ErrorBox message={error} />}

      {data && (
        <>
          {/* Flush 4-Column Enterprise KPI Ledger — True end-to-end metrics */}
          <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800 [&>*:nth-child(even)]:border-l [&>*:nth-child(even)]:border-slate-200/80 [&>*:nth-child(even)]:dark:border-slate-800">
              <div className="px-5 py-5">
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                  <span className="text-xs font-medium">
                    {isEn ? 'Total applications' : 'Tổng hồ sơ ứng tuyển'}
                  </span>
                  <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400 stroke-[1.5]" />
                </div>
                <p className="font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-50 mt-2.5" data-testid="kpi-total-apps">
                  {data.kpis.totalApplications}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                  <span className="font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">{data.kpis.activeJobs}</span>{' '}
                  {isEn ? 'active job openings' : 'tin đang mở nhận hồ sơ'}
                </p>
              </div>

              <div className="px-5 py-5 bg-[#F3FAF6]/65 dark:bg-emerald-950/20">
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                  <span className="text-xs font-medium">
                    {isEn ? 'Overall hire rate' : 'Tỷ lệ tuyển thành công'}
                  </span>
                  <TrendingUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400 stroke-[1.5]" />
                </div>
                <p className="font-mono text-3xl font-semibold tabular-nums text-emerald-800 dark:text-emerald-300 mt-2.5" data-testid="kpi-hire-rate">
                  {overallHirePct}%
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                  {isEn
                    ? `${hired} of ${applied} applicants hired`
                    : `${hired}/${applied} hồ sơ được tiếp nhận`}
                </p>
              </div>

              <div className="px-5 py-5">
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                  <span className="text-xs font-medium">
                    {isEn ? 'Interview reach rate' : 'Tỷ lệ vào phỏng vấn'}
                  </span>
                  <UserCheck className="w-4 h-4 text-slate-500 dark:text-slate-400 stroke-[1.5]" />
                </div>
                <p className="font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-50 mt-2.5" data-testid="kpi-interview-rate">
                  {overallInterviewPct}%
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
                  {isEn
                    ? `${interview} of ${applied} reached interview`
                    : `${interview}/${applied} hồ sơ vào vòng phỏng vấn`}
                </p>
              </div>

              <div className="px-5 py-5">
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                  <span className="text-xs font-medium">
                    {isEn ? 'Avg time to hire' : 'Thời gian nhận việc TB'}
                  </span>
                  <Clock className="w-4 h-4 text-slate-500 dark:text-slate-400 stroke-[1.5]" />
                </div>
                <p className="font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-50 mt-2.5">
                  {data.kpis.avgDaysToHire}{' '}
                  <span className="font-sans text-sm font-normal text-slate-500 dark:text-slate-400">
                    {isEn ? 'days' : 'ngày'}
                  </span>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                  {isEn
                    ? `All reviewed apps avg: ${data.kpis.avgDaysToReview}d`
                    : `Trung bình mọi hồ sơ đã duyệt: ${data.kpis.avgDaysToReview} ngày`}
                </p>
              </div>
            </div>
          </div>

          {/* 5-Stage Hiring Funnel Visual — Flush hairline-divided architectural ledger */}
          <div className="bg-white dark:bg-[#1C1B19] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] overflow-hidden">
            <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-xl font-medium text-slate-900 dark:text-slate-50 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                  {isEn ? '5-Stage Hiring Funnel' : 'Phễu tuyển dụng 5 vòng'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn
                    ? 'Shows share of total applicants at each stage alongside step-to-step conversion.'
                    : 'Hiển thị tỷ lệ trên tổng hồ sơ ở mỗi vòng kèm tỷ lệ chuyển tiếp so với vòng liền trước.'}
                </p>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                {isEn ? (
                  <>
                    Base: <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{applied}</span> applicants
                  </>
                ) : (
                  <>
                    Cơ sở tính: <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{applied}</span> hồ sơ đã nộp
                  </>
                )}
              </span>
            </div>

            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-y border-slate-200/80 dark:border-slate-800 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800"
              data-testid="funnel-container"
            >
              {funnelStages.map((s) => (
                <div
                  key={s.step}
                  className={`p-5 flex flex-col justify-between ${
                    s.emphasis
                      ? 'bg-[#F3FAF6]/80 dark:bg-emerald-950/25'
                      : 'bg-white dark:bg-[#1C1B19]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-medium ${
                          s.emphasis
                            ? 'text-emerald-800 dark:text-emerald-300'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <span className="font-mono text-slate-400 dark:text-slate-500 mr-1">0{s.step}</span>
                        {s.label}
                      </span>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          s.emphasis
                            ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                        title={isEn ? 'Share of total applicants' : 'Tỷ lệ trên tổng hồ sơ đã nộp'}
                      >
                        {s.overallPct}%
                      </span>
                    </div>

                    <p
                      className={`font-mono text-3xl font-semibold tabular-nums mt-3 ${
                        s.emphasis
                          ? 'text-emerald-800 dark:text-emerald-300'
                          : 'text-slate-900 dark:text-slate-50'
                      }`}
                    >
                      {s.count}
                    </p>

                    <div className="mt-3 h-1 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          s.emphasis ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-slate-400 dark:bg-slate-500'
                        }`}
                        style={{ width: `${Math.max(s.overallPct, s.count > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1">
                    <p
                      className={`text-xs flex items-center gap-1 ${
                        s.emphasis
                          ? 'text-emerald-800 dark:text-emerald-300 font-medium'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {s.emphasis && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 stroke-[1.5]" />}
                      <span>{s.sub}</span>
                    </p>
                    {s.stepPct !== null && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {isEn ? `${s.stepPct}% of prev. stage` : `${s.stepPct}% so với vòng trước`}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Monotonic End-to-End Funnel Progress Bar */}
            <div className="px-6 py-4 bg-[#FAF9F5]/70 dark:bg-[#171614]/60 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-medium">
                  {isEn ? 'End-to-end funnel progression' : 'Tiến trình chuyển đổi trên tổng hồ sơ'}
                </span>
                <span className="tabular-nums font-medium text-slate-900 dark:text-slate-100">
                  {overallHirePct}% {isEn ? 'hired' : 'đã tuyển'} · {overallInterviewPct}% {isEn ? 'interviewed' : 'vào phỏng vấn'}
                </span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                {hireSeg > 0 && (
                  <div
                    style={{ width: `${hireSeg}%` }}
                    className="bg-emerald-600 dark:bg-emerald-400 h-full"
                    title={`${isEn ? 'Hired' : 'Đã tuyển'}: ${overallHirePct}%`}
                  />
                )}
                {offerOnlySeg > 0 && (
                  <div
                    style={{ width: `${offerOnlySeg}%` }}
                    className="bg-emerald-400/80 dark:bg-emerald-600/80 h-full"
                    title={`${isEn ? 'Offered' : 'Đề nghị'}: ${overallOfferPct}%`}
                  />
                )}
                {interviewOnlySeg > 0 && (
                  <div
                    style={{ width: `${interviewOnlySeg}%` }}
                    className="bg-teal-500/85 dark:bg-teal-500/80 h-full"
                    title={`${isEn ? 'Interview' : 'Phỏng vấn'}: ${overallInterviewPct}%`}
                  />
                )}
                {screeningOnlySeg > 0 && (
                  <div
                    style={{ width: `${screeningOnlySeg}%` }}
                    className="bg-slate-300 dark:bg-slate-600 h-full"
                    title={`${isEn ? 'Screening' : 'Sàng lọc'}: ${overallScreeningPct}%`}
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  {isEn ? 'Hired' : 'Đã tuyển'} ({overallHirePct}%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500/85 dark:bg-teal-500/80" />
                  {isEn ? 'Interview' : 'Phỏng vấn'} ({overallInterviewPct}%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                  {isEn ? 'Screening' : 'Sàng lọc'} ({overallScreeningPct}%)
                </span>
              </div>
            </div>
          </div>

          {/* Quality Distribution & Top Jobs Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Skill Match Quality Breakdown */}
            <div className="bg-white dark:bg-[#1C1B19] rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] flex flex-col justify-between gap-5">
              <div className="space-y-5">
                <div>
                  <h2 className="font-editorial text-xl font-medium text-slate-900 dark:text-slate-50 flex items-center gap-2">
                    <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                    {isEn ? 'Applicant skill match quality' : 'Phân bổ độ khớp kỹ năng'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isEn
                      ? 'Distribution of applicants by CV–JD skill match score.'
                      : 'Tỷ lệ ứng viên theo mức độ khớp giữa hồ sơ CV và yêu cầu vị trí.'}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-600" />
                        {isEn ? 'High match (≥ 75%)' : 'Rất phù hợp (≥ 75%)'}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                        {data.quality.highMatchCount} ({data.quality.highMatchPct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 dark:bg-emerald-400 rounded-full"
                        style={{ width: `${data.quality.highMatchPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400" />
                        {isEn ? 'Moderate match (50%–74%)' : 'Phù hợp khá (50%–74%)'}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                        {data.quality.mediumMatchCount} ({data.quality.mediumMatchPct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-teal-500/85 dark:bg-teal-400/80 rounded-full"
                        style={{ width: `${data.quality.mediumMatchPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-slate-400" />
                        {isEn ? 'Skill gap (< 50%)' : 'Thiếu kỹ năng chính (< 50%)'}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                        {data.quality.lowMatchCount} ({data.quality.lowMatchPct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-slate-400 rounded-full"
                        style={{ width: `${data.quality.lowMatchPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                  {isEn ? 'Suggested next step' : 'Gợi ý tối ưu tuyển dụng'}
                </p>
                <p className="leading-relaxed">
                  {data.quality.highMatchPct >= 40
                    ? isEn
                      ? 'Strong applicant match rate. Prioritize scheduling interviews with profiles scoring 75% or above to shorten hiring turnaround.'
                      : 'Nguồn ứng viên có tỷ lệ phù hợp tốt. Nên ưu tiên đặt lịch phỏng vấn cho các hồ sơ từ 75% trở lên để rút ngắn thời gian chốt nhân sự.'
                    : isEn
                    ? 'Consider clarifying required skills in your job descriptions to attract better-aligned candidates.'
                    : 'Nên rà soát và làm rõ danh sách kỹ năng bắt buộc trong tin tuyển dụng để thu hút ứng viên phù hợp hơn.'}
                </p>
              </div>
            </div>

            {/* Top Performing Jobs Table */}
            <div className="lg:col-span-2 bg-white dark:bg-[#1C1B19] rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] space-y-4">
              <div>
                <h2 className="font-editorial text-xl font-medium text-slate-900 dark:text-slate-50 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                  {isEn ? 'Performance by job opening' : 'Hiệu quả theo từng tin tuyển dụng'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isEn ? 'Applicant flow and overall hire rate per position.' : 'Số lượng hồ sơ và tỷ lệ tuyển thành công của từng vị trí.'}
                </p>
              </div>

              {data.topJobs.length === 0 ? (
                <EmptyState
                  title={isEn ? 'No jobs found' : 'Chưa có tin tuyển dụng nào'}
                  description={isEn ? 'Post your first job opening to see recruitment metrics.' : 'Hãy đăng tin tuyển dụng đầu tiên để xem thống kê.'}
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs">
                        <th className="pb-3 pr-3 font-medium whitespace-nowrap">{isEn ? 'Position' : 'Vị trí tuyển dụng'}</th>
                        <th className="pb-3 px-2 font-medium text-center whitespace-nowrap">{isEn ? 'Applied' : 'Đã nộp'}</th>
                        <th className="pb-3 px-2 font-medium text-center whitespace-nowrap">{isEn ? 'Interview' : 'Phỏng vấn'}</th>
                        <th className="pb-3 px-2 font-medium text-center whitespace-nowrap">{isEn ? 'Hired' : 'Đã tuyển'}</th>
                        <th className="pb-3 pl-2 font-medium text-right whitespace-nowrap">{isEn ? 'Hire rate' : 'Tỷ lệ tuyển'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {data.topJobs.map((tj: TopJobMetric) => {
                        const hireRate = pct(tj.hiredCount, tj.applicationsCount);
                        return (
                          <tr key={tj.jobId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="py-3 pr-3">
                              <Link
                                to={`/jobs/${tj.jobId}`}
                                className="font-medium text-slate-900 dark:text-slate-100 hover:text-emerald-700 dark:hover:text-emerald-400 inline-flex items-center gap-1.5"
                              >
                                <span>{tj.jobTitle}</span>
                                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                              </Link>
                            </td>
                            <td className="py-3 px-2 text-center font-medium tabular-nums text-slate-700 dark:text-slate-300">
                              {tj.applicationsCount}
                            </td>
                            <td className="py-3 px-2 text-center font-medium tabular-nums text-slate-700 dark:text-slate-300">
                              {tj.interviewCount}
                            </td>
                            <td className="py-3 px-2 text-center font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                              {tj.hiredCount}
                            </td>
                            <td className="py-3 pl-2 text-right">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium tabular-nums bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60">
                                {hireRate}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
export default EmployerAnalyticsPage;
