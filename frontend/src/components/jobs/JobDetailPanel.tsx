import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  BarChart3,
  Briefcase,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  HelpCircle,
  Lightbulb,
  MapPin,
  Send,
  Share2,
  Users,
} from 'lucide-react';
import { aiApi } from '../../lib/api';
import type { AtsMatchAnalysis, Company, Job, MatchScore, RecommendedJob } from '../../lib/types';
import { daysLeft, formatDate, formatSalary, getCityLabel, getExpLevels, getJobTypes, label, timeAgo, toLines, toSafeExternalUrl } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useMyApplications } from '../../context/MyApplicationsContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { CompanyAvatar, Tag } from '../ui/primitives';
import { TierBadge } from '../ui/TierBadge';
import { SaveJobButton } from './JobCard';
import { ApplyModal } from './ApplyModal';

export const Section: React.FC<{ title: string; text: string | null }> = ({ title, text }) => {
  const lines = toLines(text);
  if (!lines.length) return null;
  return (
    <section className="mt-7 first:mt-0">
      <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-slate-900 dark:text-slate-50 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800/90">
        {title}
      </h2>
      {lines.length === 1 ? (
        <p className="text-sm leading-[1.7] text-slate-700 dark:text-slate-300 selectable-text max-w-[68ch]">{lines[0]}</p>
      ) : (
        <ul className="space-y-2 text-sm leading-[1.68] text-slate-700 dark:text-slate-300 selectable-text max-w-[68ch]">
          {lines.map((l, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-emerald-600/75 dark:bg-emerald-400/75 shrink-0" />
              <span>{l}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const ctaBase = 'inline-flex items-center justify-center gap-2 rounded-lg px-4 h-10 text-sm font-medium w-full sm:w-auto transition-[background-color,border-color,transform] duration-150 cursor-pointer';

export interface JobDetailPanelProps {
  job: Job;
  company: Company | null;
  match?: MatchScore;
  recommendedJobs?: RecommendedJob[];
  selectedCvId?: number | null;
  onSelectJob?: (job: Job) => void;
  onApplied?: () => void;
  standalone?: boolean;
}

export const JobDetailPanel: React.FC<JobDetailPanelProps> = ({
  job,
  company,
  recommendedJobs = [],
  selectedCvId,
  onSelectJob,
  onApplied,
  standalone = false,
}) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isCandidate, isRecruiter } = useAuth();
  const { appliedJobIds, applications } = useMyApplications();
  const [applyOpen, setApplyOpen] = useState(false);
  const [defaultEnableAi, setDefaultEnableAi] = useState(false);
  const [copied, setCopied] = useState(false);
  const [atsData, setAtsData] = useState<AtsMatchAnalysis | null>(null);
  const [analyzingCvJd, setAnalyzingCvJd] = useState(false);
  const [showTips, setShowTips] = useState(false);

  useEffect(() => {
    setAtsData(null);
    setAnalyzingCvJd(false);
    setShowTips(false);
  }, [job.id, selectedCvId]);

  const handleQuickAnalyzeCvJd = async () => {
    if (!isAuthenticated) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    setAnalyzingCvJd(true);
    try {
      const res = await aiApi.matchAnalysis(job.id, selectedCvId);
      setAtsData(res);
    } catch {
      setDefaultEnableAi(true);
      setApplyOpen(true);
    } finally {
      setAnalyzingCvJd(false);
    }
  };

  const left = daysLeft(job.deadline);
  const isOpen = job.status === 'PUBLISHED' && (left === null || left >= 0);
  const applied = appliedJobIds.has(job.id);
  const myApp = applications.find((a) => a.jobId === job.id);
  const expLevels = getExpLevels(language);
  const jobTypes = getJobTypes(language);
  const salaryDisplay = formatSalary(job.salaryFormatted, language);
  const postedText = timeAgo(job.createdAt, language) || job.postedTimeAgo;

  const onApplyClick = (enableAi = false) => {
    if (!isAuthenticated) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    setDefaultEnableAi(enableAi);
    setApplyOpen(true);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.origin + `/jobs/${job.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  let applyButton: React.ReactNode = null;
  if (!isRecruiter) {
    if (!isOpen) {
      applyButton = (
        <button disabled className={`${ctaBase} bg-slate-200 dark:bg-slate-800 text-slate-500 cursor-not-allowed`}>
          {isVi ? 'Đã ngừng nhận hồ sơ' : 'Applications closed'}
        </button>
      );
    } else if (applied) {
      applyButton = (
        <Link
          to="/applications"
          className={`${ctaBase} bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 hover:border-emerald-400`}
        >
          <CheckCircle2 className="w-4 h-4 stroke-[1.5]" />
          {isVi ? 'Đã ứng tuyển · Xem trạng thái' : 'Applied · View status'}
        </Link>
      );
    } else {
      applyButton = (
        <button
          onClick={() => onApplyClick(false)}
          className={`${ctaBase} bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] shadow-[0_1px_2px_rgba(16,76,59,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] active:scale-[0.98]`}
          data-testid="apply-button"
        >
          <Send className="w-4 h-4 stroke-[1.5]" />
          {isVi ? 'Ứng tuyển ngay' : 'Apply now'}
        </button>
      );
    }
  }

  return (
    <div className={`flex flex-col bg-white dark:bg-[#1C1B19] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-soft-sm dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] overflow-hidden ${standalone ? '' : 'h-full'}`}>
      {/* Quiet Sticky Editorial Header */}
      <div className="p-5 sm:p-6 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#1C1B19] shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <div className="mt-1 shrink-0">
              <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="md" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {standalone ? (
                  <h1 className="font-editorial text-2xl sm:text-[26px] font-medium tracking-[-0.015em] text-slate-900 dark:text-slate-50 leading-tight">
                    {job.title}
                  </h1>
                ) : (
                  <h2 className="font-editorial text-xl sm:text-2xl font-medium tracking-[-0.015em] text-slate-900 dark:text-slate-50 leading-tight">
                    {job.title}
                  </h2>
                )}
                <TierBadge tier={job.companyPlanTier} featured={job.featured} kind="job" size="sm" />
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                <Link
                  to={`/companies/${job.companyId}`}
                  className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150"
                >
                  <span className="truncate">{job.companyName}</span>
                  <BadgeCheck className="w-3.5 h-3.5 stroke-[1.5] text-emerald-600 dark:text-emerald-400 shrink-0" />
                </Link>
                {company?.industry && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-slate-500 dark:text-slate-400">{company.industry}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              title={isVi ? 'Sao chép liên kết việc làm' : 'Copy job link'}
              aria-label={isVi ? 'Chia sẻ việc làm' : 'Share job'}
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors duration-150 cursor-pointer relative"
            >
              {copied ? <Check className="w-4 h-4 stroke-[1.5] text-emerald-600 dark:text-emerald-400" /> : <Share2 className="w-4 h-4 stroke-[1.5]" />}
              {copied && (
                <span className="absolute -bottom-7 right-0 text-xs bg-slate-900 dark:bg-slate-700 text-white px-2 py-0.5 rounded-md whitespace-nowrap z-20">
                  {isVi ? 'Đã chép liên kết' : 'Link copied'}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
            {salaryDisplay}
          </span>
          {job.urgent && (
            <span className="px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/60 text-xs font-medium">
              {isVi ? 'Tuyển gấp' : 'Urgent'}
            </span>
          )}
          {job.jobType && (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs">
              {label(jobTypes, job.jobType)}
            </span>
          )}
          {job.expLevel && (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs">
              {label(expLevels, job.expLevel)}
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {applyButton}
          {isCandidate || !isAuthenticated ? (
            <SaveJobButton
              job={job}
              withLabel
              className="h-10 px-4 border border-slate-200 dark:border-slate-700 rounded-lg justify-center hover:border-slate-400 text-sm"
            />
          ) : null}
        </div>
        {applied && myApp && (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {isVi
              ? `Bạn đã nộp hồ sơ ngày ${formatDate(myApp.appliedAt, 'vi')}`
              : `Applied on ${formatDate(myApp.appliedAt, 'en')}`}
          </p>
        )}
      </div>

      {/* Scrollable Editorial Dossier Body (Hairline-separated bands — zero nested cards) */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/90">
        <dl className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2 text-xs text-slate-600 dark:text-slate-300 px-5 sm:px-6 py-4 bg-[#FAF9F5] dark:bg-[#161513]">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 stroke-[1.5] text-slate-400 shrink-0 mt-0.5" />
            <span>
              {job.locationAddress &&
              job.locationAddress !== job.locationCity &&
              !job.locationAddress.includes(job.locationCity || '')
                ? `${job.locationAddress}, ${getCityLabel(job.locationCity, language)}`
                : job.locationAddress || getCityLabel(job.locationCity, language)}
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <Briefcase className="w-4 h-4 stroke-[1.5] text-slate-400 shrink-0 mt-0.5" />
            <span>
              {label(expLevels, job.expLevel)} · {label(jobTypes, job.jobType)}
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 stroke-[1.5] text-slate-400 shrink-0 mt-0.5" />
            <span className="tabular-nums">
              {isVi ? `Đăng ${postedText.toLowerCase()}` : `Posted ${postedText}`}
            </span>
          </div>
          {job.deadline && (
            <div className="flex items-start gap-2.5">
              <CalendarClock className="w-4 h-4 stroke-[1.5] text-slate-400 shrink-0 mt-0.5" />
              <span className={`tabular-nums ${isOpen && left !== null && left <= 7 ? 'text-rose-700 dark:text-rose-400 font-medium' : ''}`}>
                {isVi ? `Hạn nộp ${formatDate(job.deadline, 'vi')}` : `Deadline ${formatDate(job.deadline, 'en')}`}
                {isOpen && left !== null ? (isVi ? ` (còn ${left} ngày)` : ` (${left}d left)`) : ''}
              </span>
            </div>
          )}
          <div className="flex items-start gap-2.5 sm:col-span-2">
            <Users className="w-4 h-4 stroke-[1.5] text-slate-400 shrink-0 mt-0.5" />
            <span className="tabular-nums">
              {job.applicationsCount} {isVi ? 'người đã ứng tuyển cho vị trí này' : 'applicants for this role'}
            </span>
          </div>
        </dl>

        {/* Explainable ATS Match Band */}
        {atsData ? (
          <div
            className="px-5 sm:px-6 py-5 bg-[#FAF9F5]/80 dark:bg-[#161513] space-y-4"
            data-testid="ats-match-panel"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-lg text-white flex items-center justify-center font-mono font-medium text-base tabular-nums shrink-0 ${
                    atsData.matchScore >= 75
                      ? 'bg-emerald-600 dark:bg-emerald-500'
                      : atsData.matchScore >= 50
                        ? 'bg-amber-600 dark:bg-amber-500'
                        : 'bg-rose-600 dark:bg-rose-500'
                  }`}
                >
                  {atsData.matchScore}%
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-900 dark:text-slate-50">
                    {isVi ? 'Độ phù hợp hồ sơ ATS' : 'ATS profile compatibility'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {isVi ? 'Mức đánh giá: ' : 'Rating: '}
                    <span
                      className={`font-medium ${
                        atsData.matchScore >= 75
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : atsData.matchScore >= 50
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                      }`}
                      data-testid="ats-match-rating-label"
                    >
                      {atsData.matchRating === 'STRONG MATCH' || atsData.matchRating === 'HIGH'
                        ? (isVi ? 'Rất cao (Ưu tiên phỏng vấn)' : 'Strong match (Interview priority)')
                        : atsData.matchRating === 'GOOD MATCH'
                        ? (isVi ? 'Phù hợp tốt' : 'Good match')
                        : atsData.matchRating === 'POTENTIAL FIT' || atsData.matchRating === 'MEDIUM'
                        ? (isVi ? 'Tiềm năng' : 'Potential fit')
                        : (isVi ? 'Cần bổ sung kỹ năng' : 'Needs skill growth')}
                    </span>
                  </p>
                </div>
              </div>
              <span className={`text-xs font-medium px-2.5 py-0.5 rounded-md border shrink-0 ${
                atsData.matchScore >= 75
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                  : atsData.matchScore >= 50
                  ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60'
                  : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/60'
              }`}>
                {isVi
                  ? atsData.matchScore >= 75
                    ? 'Ứng viên nổi bật'
                    : atsData.matchScore >= 50
                      ? 'Phù hợp tốt'
                      : 'Cần bổ sung kỹ năng'
                  : atsData.matchScore >= 75
                    ? 'Top candidate'
                    : atsData.matchScore >= 50
                      ? 'Good match'
                      : 'Skill gap'}
              </span>
            </div>

            {atsData.analyzedCvName && (() => {
              const cleanCvTitle = atsData.analyzedCvName.replace(/\s*\([^()]*\.(pdf|docx?)\)\s*$/i, '').trim();
              return (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isVi ? 'CV đối chiếu: ' : 'Analyzed CV: '}
                  <span className="font-medium text-slate-800 dark:text-slate-200">{cleanCvTitle || atsData.analyzedCvName}</span>
                </p>
              );
            })()}

            <div className="h-1.5 rounded-full bg-slate-200/90 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-300 ease-unslop ${
                  atsData.matchScore >= 75
                    ? 'bg-emerald-600 dark:bg-emerald-400'
                    : atsData.matchScore >= 50
                      ? 'bg-amber-500 dark:bg-amber-400'
                      : 'bg-rose-500 dark:bg-rose-400'
                }`}
                style={{ width: `${atsData.matchScore}%` }}
              />
            </div>

            {atsData.jdCriteriaComparison && atsData.jdCriteriaComparison.length > 0 && (
              <div className="border-t border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800/90 text-xs">
                {atsData.jdCriteriaComparison.map((row) => {
                  const isMatch = row.status === 'MATCH';
                  const isPartial = row.status === 'PARTIAL';
                  const criterionViMap: Record<string, string> = {
                    'Technical Skills': 'Kỹ năng chuyên môn',
                    'Experience & Seniority': 'Kinh nghiệm & Cấp bậc',
                    'Location & Work Mode': 'Địa điểm & Hình thức làm việc',
                    'Location & Flexibility': 'Địa điểm & Hình thức làm việc',
                    'Role & Domain Fit': 'Mức độ phù hợp vị trí',
                    'Domain & Role Fit': 'Mức độ phù hợp vị trí',
                    'Education & Qualifications': 'Học vấn & Chứng chỉ',
                    'Salary Alignment': 'Mức lương kỳ vọng',
                    'Language & Communication': 'Ngoại ngữ & Giao tiếp',
                  };
                  const displayCriterion = isVi ? (criterionViMap[row.criterion] ?? row.criterion) : row.criterion;
                  return (
                    <div key={row.criterion} className="py-3 flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isMatch ? 'bg-emerald-600' : isPartial ? 'bg-amber-500' : 'bg-rose-500'}`} />
                          <span>{displayCriterion}</span>
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                          {isVi ? 'Yêu cầu JD: ' : 'JD: '}{row.jdValue}
                        </p>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          {isVi ? 'Hồ sơ của bạn: ' : 'Your CV: '}{row.cvValue}
                        </p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-md font-medium text-[11px] shrink-0 ${
                        isMatch
                          ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : isPartial
                          ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                      }`}>
                        {isMatch ? (isVi ? 'Đạt' : 'Match') : isPartial ? (isVi ? 'Một phần' : 'Partial') : (isVi ? 'Thiếu' : 'Gap')}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-800 text-xs">
              <div>
                <p className="text-emerald-800 dark:text-emerald-400 font-medium mb-2 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 stroke-[1.75]" />
                  {isVi ? `Kỹ năng đã khớp (${atsData.matchedSkills.length})` : `Matched skills (${atsData.matchedSkills.length})`}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {atsData.matchedSkills.length > 0 ? (
                    atsData.matchedSkills.map((s) => (
                      <span key={s.name} className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/50 text-[11px]">
                        {s.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">{isVi ? 'Chưa khớp kỹ năng nào' : 'No matched skills'}</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-amber-800 dark:text-amber-400 font-medium mb-2 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 stroke-[1.5]" />
                  {isVi ? `Kỹ năng còn thiếu (${atsData.missingSkills.length})` : `Skill gap (${atsData.missingSkills.length})`}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {atsData.missingSkills.length > 0 ? (
                    atsData.missingSkills.map((s) => (
                      <span key={s.name} className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/50 text-[11px]">
                        + {s.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-emerald-700 dark:text-emerald-400 text-[11px]">
                      {isVi ? 'Đáp ứng đầy đủ kỹ năng yêu cầu' : 'All required skills matched'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {atsData.keyStrengths && atsData.keyStrengths.length > 0 && (
              <div className="pt-3.5 border-t border-slate-200/80 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-900 dark:text-slate-100 mb-1.5">
                  {isVi ? 'Điểm mạnh nổi bật với vị trí này' : 'Key strengths for this role'}
                </p>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {atsData.keyStrengths.map((str: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-emerald-600 shrink-0" />
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {atsData.preparationTips && atsData.preparationTips.length > 0 && (
              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowTips(!showTips)}
                  data-testid="btn-toggle-interview-tips"
                  className="w-full py-1 flex items-center justify-between text-xs font-medium text-slate-800 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 stroke-[1.5] text-slate-500 dark:text-slate-400" />
                    {isVi ? 'Gợi ý chuẩn bị phỏng vấn' : 'Interview preparation tips'}
                  </span>
                  {showTips ? <ChevronUp className="w-4 h-4 stroke-[1.5]" /> : <ChevronDown className="w-4 h-4 stroke-[1.5]" />}
                </button>
                {showTips && (
                  <div className="mt-2.5 divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
                    {atsData.preparationTips.map((tip: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2.5 py-2 first:pt-0 last:pb-0 text-slate-700 dark:text-slate-300">
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0 mt-0.5">
                          0{idx + 1}
                        </span>
                        <p className="flex-1 leading-relaxed">{tip}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate mr-2">
                CV: <span className="font-medium text-slate-800 dark:text-slate-200">{atsData.analyzedCvName || (isVi ? 'CV mặc định' : 'Default CV')}</span>
              </span>
              {!applied && isOpen && (
                <button
                  type="button"
                  onClick={() => onApplyClick(true)}
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer shrink-0"
                >
                  {isVi ? 'Đổi CV khác để so sánh →' : 'Compare another CV →'}
                </button>
              )}
            </div>
          </div>
        ) : !isRecruiter ? (
          <div
            className="px-5 sm:px-6 py-4 bg-[#F5F9F7] dark:bg-[#141E1A]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            data-testid="opt-in-ai-cv-jd-banner"
          >
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 font-medium text-sm text-slate-900 dark:text-slate-50">
                <BarChart3 className="w-4 h-4 stroke-[1.5] text-emerald-700 dark:text-emerald-400 shrink-0" />
                {isVi
                  ? 'Đối chiếu độ phù hợp CV với vị trí này'
                  : 'Check CV compatibility for this role'}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                {isVi
                  ? 'Xem điểm khớp kỹ năng, khoảng cách còn thiếu và gợi ý phỏng vấn trước khi nộp hồ sơ'
                  : 'Review skill match score, gaps, and interview prep notes before submitting'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleQuickAnalyzeCvJd}
              disabled={analyzingCvJd}
              data-testid="btn-quick-analyze-cv-jd"
              className="shrink-0 h-9 px-3.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300/90 dark:border-slate-700 shadow-soft-xs text-slate-800 dark:text-slate-100 hover:border-emerald-600/60 dark:hover:border-emerald-500/60 font-medium text-xs transition-colors duration-150 cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <BarChart3 className={`w-3.5 h-3.5 stroke-[1.5] text-emerald-700 dark:text-emerald-400 ${analyzingCvJd ? 'animate-spin' : ''}`} />
              {analyzingCvJd
                ? isVi
                  ? 'Đang phân tích...'
                  : 'Analyzing...'
                : isVi
                ? 'Phân tích CV & JD'
                : 'Analyze CV & JD'}
            </button>
          </div>
        ) : null}

        <div className="px-5 sm:px-6 py-6 job-description-content">
          <Section title={isVi ? 'Mô tả công việc' : 'Job description'} text={job.description} />
          <Section title={isVi ? 'Yêu cầu' : 'Requirements'} text={job.requirements} />
          <Section title={isVi ? 'Quyền lợi' : 'Benefits'} text={job.benefits} />
        </div>

        {job.skills.length > 0 && (
          <div className="px-5 sm:px-6 py-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
              {isVi ? 'Kỹ năng chuyên môn' : 'Required skills'}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {job.skills.map((s) => (
                <Tag key={s} to={`/jobs?q=${encodeURIComponent(s)}`}>
                  {s}
                </Tag>
              ))}
            </div>
          </div>
        )}

        <div className="px-5 sm:px-6 py-5">
          <div className="flex items-center gap-3">
            <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="md" />
            <div className="min-w-0">
              <Link
                to={`/companies/${job.companyId}`}
                className="font-medium text-slate-900 dark:text-slate-50 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150"
              >
                {job.companyName}
              </Link>
              {company?.industry && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{company.industry}</p>}
            </div>
          </div>
          {company && (
            <dl className="mt-4 space-y-2 text-xs sm:text-sm">
              {company.companySize && (
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Quy mô' : 'Company size'}</dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200 text-right tabular-nums">
                    {company.companySize} {isVi ? 'nhân viên' : 'employees'}
                  </dd>
                </div>
              )}
              {company.city && (
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Địa điểm' : 'Location'}</dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200 text-right">{company.city}</dd>
                </div>
              )}
              {company.website && toSafeExternalUrl(company.website) && (
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">Website</dt>
                  <dd className="text-right min-w-0">
                    <a
                      href={toSafeExternalUrl(company.website)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 break-all"
                    >
                      {company.website.replace(/^https?:\/\//, '')} <ExternalLink className="w-3 h-3 stroke-[1.5] shrink-0" />
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          )}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Link
              to={`/companies/${job.companyId}`}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              {isVi ? 'Xem trang công ty và vị trí khác →' : 'View company profile and open roles →'}
            </Link>
          </div>
        </div>

        {isAuthenticated && !isRecruiter && recommendedJobs.filter((r) => r.job.id !== job.id).length > 0 && (
          <div className="px-5 sm:px-6 py-5 space-y-3" data-testid="similar-recommended-jobs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                {isVi ? 'Việc làm tương tự phù hợp' : 'Similar matched openings'}
              </h2>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {isVi ? 'Theo CV' : 'CV match'}
              </span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {recommendedJobs
                .filter((r) => r.job.id !== job.id)
                .slice(0, 4)
                .map((rec) => {
                  const sj = rec.job;
                  return (
                    <div
                      key={sj.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if (onSelectJob) onSelectJob(sj);
                        else navigate(`/jobs/${sj.id}`);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (onSelectJob) onSelectJob(sj);
                          else navigate(`/jobs/${sj.id}`);
                        }
                      }}
                      className="group p-3 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#151513] hover:border-emerald-600/50 dark:hover:border-emerald-500/50 transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CompanyAvatar name={sj.companyName} logoUrl={sj.companyLogo} size="sm" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-900 dark:text-slate-50 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 truncate">
                              {sj.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{sj.companyName}</p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {rec.matchScore}%
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px] pt-1.5 border-t border-slate-200/70 dark:border-slate-800">
                        <span className="font-mono font-medium text-slate-700 dark:text-slate-300 truncate tabular-nums">
                          {formatSalary(sj.salaryFormatted, language)}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 truncate">
                          {rec.matchedSkills.slice(0, 2).join(', ') || getCityLabel(sj.locationCity, language)}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {!applied && isOpen && !isRecruiter && (
          <div className="px-5 sm:px-6 py-4 bg-[#FAF9F5] dark:bg-[#161513] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
                {isVi ? 'Sẵn sàng ứng tuyển cho vị trí này?' : 'Ready to apply for this role?'}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {isVi
                  ? 'Hồ sơ và CV của bạn sẽ được gửi trực tiếp tới nhà tuyển dụng'
                  : 'Your profile and selected CV go straight to the hiring team'}
              </p>
            </div>
            <button
              onClick={() => onApplyClick(false)}
              className="h-9 px-4 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] shadow-[0_1px_2px_rgba(16,76,59,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] font-medium text-xs transition-colors duration-150 shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5 stroke-[1.5]" />
              {isVi ? 'Ứng tuyển ngay' : 'Apply now'}
            </button>
          </div>
        )}
      </div>

      {applyOpen && (
        <ApplyModal
          job={job}
          defaultEnableAi={defaultEnableAi}
          onClose={() => setApplyOpen(false)}
          onApplied={() => {
            setApplyOpen(false);
            onApplied?.();
          }}
        />
      )}
    </div>
  );
};
