import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, CalendarClock, CheckCircle2, Clock, ExternalLink, FileCheck2, MapPin, Send, Users } from 'lucide-react';
import { ApiError, companyApi, jobApi } from '../lib/api';
import type { Company, Job } from '../lib/types';
import { daysLeft, formatDate, formatSalary, getCityLabel, getExpLevels, getJobTypes, label, timeAgo, toLines, toSafeExternalUrl } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useMyApplications } from '../context/MyApplicationsContext';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { CompanyAvatar, ErrorBox, PageLoader, Tag, btnPrimary, cardCls, resolveCompanyBanner } from '../components/ui/primitives';
import { TierBadge } from '../components/ui/TierBadge';
import { JobCard, SaveJobButton } from '../components/jobs/JobCard';
import { ApplyModal } from '../components/jobs/ApplyModal';
import { NotFoundPage } from './NotFoundPage';

const Section: React.FC<{ title: string; text: string | null }> = ({ title, text }) => {
  const lines = toLines(text);
  if (!lines.length) return null;
  return (
    <section className="mt-8 first:mt-0">
      <h2 className="flex items-center gap-2.5 text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
        <span className="w-0.5 h-4 rounded-full bg-emerald-600 dark:bg-emerald-400" />
        {title}
      </h2>
      {lines.length === 1 ? (
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 selectable-text">{lines[0]}</p>
      ) : (
        <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300 selectable-text">
          {lines.map((l, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
              <span>{l}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const ctaBase = 'inline-flex items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-sm font-medium w-full sm:w-auto transition-colors duration-150 cursor-pointer';

export const JobDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useLanguage();
  const { isAuthenticated, isCandidate, isRecruiter } = useAuth();
  const { appliedJobIds, applications } = useMyApplications();
  const [job, setJob] = useState<Job | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [related, setRelated] = useState<Job[]>([]);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);
  const [applyOpen, setApplyOpen] = useState(false);
  const [defaultEnableAi, setDefaultEnableAi] = useState(false);

  usePageTitle(job ? `${job.title} - ${job.companyName}` : language === 'vi' ? 'Chi tiết việc làm' : 'Job Details');

  useEffect(() => {
    let active = true;
    setJob(null);
    setCompany(null);
    setRelated([]);
    setError(null);
    jobApi
      .get(id!)
      .then((j) => {
        if (!active) return;
        setJob(j);
        companyApi.get(j.companyId).then((c) => active && setCompany(c)).catch(() => undefined);
        companyApi
          .jobs(j.companyId)
          .then((list) => active && setRelated(list.filter((x) => x.id !== j.id).slice(0, 3)))
          .catch(() => undefined);
      })
      .catch((e: ApiError) => active && setError({ status: e.status, message: e.message }));
    return () => {
      active = false;
    };
  }, [id]);

  if (error?.status === 404 || error?.status === 400) {
    return (
      <NotFoundPage
        message={
          language === 'en'
            ? 'This job posting does not exist or has been removed.'
            : 'Tin tuyển dụng không tồn tại hoặc đã bị gỡ.'
        }
      />
    );
  }
  if (error)
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <ErrorBox message={error.message} />
      </div>
    );
  if (!job) return <PageLoader />;

  const left = daysLeft(job.deadline);
  const isOpen = job.status === 'PUBLISHED' && (left === null || left >= 0);
  const applied = appliedJobIds.has(job.id);
  const myApp = applications.find((a) => a.jobId === job.id);

  const onApplyClick = (enableAi = false) => {
    if (!isAuthenticated) {
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }
    setDefaultEnableAi(enableAi);
    setApplyOpen(true);
  };

  let applyButton: React.ReactNode = null;
  if (!isRecruiter) {
    if (!isOpen) {
      applyButton = (
        <button disabled className={`${ctaBase} bg-slate-200 dark:bg-slate-800 text-slate-500 cursor-not-allowed`}>
          {language === 'vi' ? 'Đã ngừng nhận hồ sơ' : 'Applications closed'}
        </button>
      );
    } else if (applied) {
      applyButton = (
        <Link
          to="/applications"
          className={`${ctaBase} bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:border-slate-400`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
          {language === 'vi' ? 'Đã ứng tuyển · Xem trạng thái' : 'Applied · View status'}
        </Link>
      );
    } else {
      applyButton = (
        <button
          onClick={() => onApplyClick(false)}
          className={`${btnPrimary} w-full sm:w-auto px-6 py-2.5 cursor-pointer`}
          data-testid="apply-button"
        >
          <Send className="w-4 h-4 stroke-[1.5]" />
          {language === 'vi' ? 'Ứng tuyển' : 'Apply now'}
        </button>
      );
    }
  }

  const metaItem = 'flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300';
  const companyBanner = resolveCompanyBanner(job.companyName, company?.bannerUrl);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
      <div className="mb-5">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.6]" />
          <span>{language === 'vi' ? 'Tất cả việc làm' : 'All jobs'}</span>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0">
        <div className={`${cardCls} p-6 sm:p-8`}>
          <div className="flex items-start gap-4">
            <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="lg" />
            <div className="min-w-0 flex-1">
              <h1 className="font-editorial text-2xl sm:text-[34px] font-normal tracking-tight text-slate-900 dark:text-slate-50 leading-[1.14]">{job.title}</h1>
              <Link
                to={`/companies/${job.companyId}`}
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
              >
                {job.companyName}
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
              </Link>
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 tabular-nums font-semibold text-sm border border-emerald-200/80 dark:border-emerald-800/60 whitespace-nowrap">
                  {formatSalary(job.salaryFormatted, language)}
                </span>
                <TierBadge tier={job.companyPlanTier} featured={job.featured} kind="job" size="sm" />
                {job.urgent && (
                  <span className="px-2 py-1 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 text-xs font-medium">
                    {language === 'vi' ? 'Tuyển gấp' : 'Urgent'}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
            {applyButton}
            {isCandidate || !isAuthenticated ? (
              <SaveJobButton
                job={job}
                withLabel
                className="px-5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg justify-center hover:border-slate-400"
              />
            ) : null}
          </div>
          {applied && myApp && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {language === 'vi' ? `Bạn đã nộp hồ sơ ngày ${formatDate(myApp.appliedAt, 'vi')}.` : `You applied on ${formatDate(myApp.appliedAt, 'en')}.`}
            </p>
          )}

          <dl className="mt-6 pt-6 border-t border-slate-200/80 dark:border-slate-800 grid gap-3.5 sm:grid-cols-2">
            <div className={metaItem}>
              <MapPin className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 stroke-[1.6]" />
              <span>
                {job.locationAddress &&
                job.locationAddress !== job.locationCity &&
                !job.locationAddress.includes(job.locationCity || '')
                  ? `${job.locationAddress}, ${getCityLabel(job.locationCity, language)}`
                  : job.locationAddress || getCityLabel(job.locationCity, language)}
              </span>
            </div>
            <div className={metaItem}>
              <Briefcase className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 stroke-[1.6]" />
              <span>
                {label(getExpLevels(language), job.expLevel)} · {label(getJobTypes(language), job.jobType)}
              </span>
            </div>
            <div className={metaItem}>
              <Clock className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 stroke-[1.6]" />
              <span>
                {language === 'vi'
                  ? `Đăng ${timeAgo(job.createdAt, 'vi').toLowerCase()}`
                  : `Posted ${timeAgo(job.createdAt, 'en').toLowerCase()}`}
              </span>
            </div>
            {job.deadline && (
              <div className={metaItem}>
                <CalendarClock className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 stroke-[1.6]" />
                <span className={`tabular-nums ${isOpen && left !== null && left <= 7 ? 'text-rose-700 dark:text-rose-400 font-medium' : ''}`}>
                  {language === 'vi'
                    ? `Hạn nộp ${formatDate(job.deadline, 'vi')}${isOpen && left !== null ? ` (còn ${left} ngày)` : ''}`
                    : `Deadline ${formatDate(job.deadline, 'en')}${isOpen && left !== null ? ` (${left}d left)` : ''}`}
                </span>
              </div>
            )}
            <div className={metaItem}>
              <Users className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 stroke-[1.6]" />
              <span className="tabular-nums">{language === 'vi' ? `${job.applicationsCount} người đã ứng tuyển` : `${job.applicationsCount} applicants`}</span>
            </div>
          </dl>

          {job.skills.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
                {language === 'vi' ? 'Kỹ năng yêu cầu' : 'Required skills'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {job.skills.map((s) => (
                  <Tag key={s} to={`/jobs?q=${encodeURIComponent(s)}`}>
                    {s}
                  </Tag>
                ))}
              </div>
            </div>
          )}
        </div>

        {!isRecruiter && isOpen && !applied && (
          <div
            className="mt-5 rounded-xl p-5 sm:p-6 border border-emerald-200/90 dark:border-emerald-800/60 bg-white dark:bg-[#1C1B19] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            data-testid="opt-in-ai-cv-jd-banner"
          >
            <div>
              <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
                {language === 'vi'
                  ? 'Đối chiếu mức độ phù hợp giữa CV và JD'
                  : 'CV vs JD compatibility analysis'}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                {language === 'vi'
                  ? 'Chọn CV ứng tuyển để hệ thống đối chiếu trực tiếp với mô tả công việc (JD) và trả về báo cáo chi tiết.'
                  : 'Select your CV to compare it directly against this Job Description (JD) and view a structured fit breakdown.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onApplyClick(true)}
              className="px-4 py-2.5 rounded-lg border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/75 dark:bg-emerald-950/40 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 font-medium text-xs sm:text-sm shrink-0 cursor-pointer inline-flex items-center justify-center gap-2 transition-colors duration-150 whitespace-nowrap"
            >
              <FileCheck2 className="w-4 h-4 stroke-[1.5]" />
              {language === 'vi' ? 'Chọn CV & Phân tích' : 'Select CV & analyze'}
            </button>
          </div>
        )}

        <div className={`${cardCls} mt-5 p-6 sm:p-8 job-description-content`}>
          <Section title={language === 'vi' ? 'Mô tả công việc' : 'Job description'} text={job.description} />
          <Section title={language === 'vi' ? 'Yêu cầu' : 'Requirements'} text={job.requirements} />
          <Section title={language === 'vi' ? 'Quyền lợi' : 'Benefits and perks'} text={job.benefits} />
        </div>
      </div>

      <aside className="space-y-5">
        <div className={`${cardCls} overflow-hidden`}>
          {companyBanner && (
            <div className="relative h-28 bg-slate-800 overflow-hidden">
              <img
                src={companyBanner}
                alt={`${job.companyName} office`}
                className="w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'linear-gradient(180deg, rgba(21,21,19,0.08) 0%, rgba(21,21,19,0.52) 100%)',
                }}
                aria-hidden="true"
              />
            </div>
          )}
          <div className="p-6">
          <div className={`flex items-center gap-3 ${companyBanner ? '-mt-11 relative z-10' : ''}`}>
            <div className={companyBanner ? 'rounded-xl ring-4 ring-white dark:ring-[#1C1B19] shadow-soft-xs shrink-0' : 'shrink-0'}>
              <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="md" />
            </div>
            <div className={`min-w-0 ${companyBanner ? 'pt-6' : ''}`}>
              <Link
                to={`/companies/${job.companyId}`}
                className="font-semibold text-slate-900 dark:text-slate-100 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
              >
                {job.companyName}
              </Link>
              {company?.industry && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{company.industry}</p>}
            </div>
          </div>
          {company && (
            <dl className="mt-5 space-y-2.5 text-sm">
              {company.companySize && (
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">{language === 'vi' ? 'Quy mô' : 'Size'}</dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200 text-right tabular-nums">
                    {company.companySize} {language === 'vi' ? 'nhân viên' : 'employees'}
                  </dd>
                </div>
              )}
              {company.city && (
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">{language === 'vi' ? 'Địa điểm' : 'Location'}</dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200 text-right">{getCityLabel(company.city, language)}</dd>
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
                      {company.website.replace(/^https?:\/\//, '')} <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          )}
          <Link
            to={`/companies/${job.companyId}`}
            className="mt-5 block text-center text-sm font-medium text-slate-700 dark:text-slate-200 bg-[#FAF9F5] dark:bg-[#151513] border border-slate-200 dark:border-slate-700 rounded-lg py-2.5 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
          >
            {language === 'vi' ? 'Xem công ty' : 'View company'}
          </Link>
          </div>
        </div>

        {related.length > 0 && (
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {language === 'vi' ? `Việc làm khác tại ${job.companyName}` : `Other jobs at ${job.companyName}`}
            </p>
            <div className="space-y-3">
              {related.map((j) => (
                <JobCard key={j.id} job={j} applied={appliedJobIds.has(j.id)} />
              ))}
            </div>
          </div>
        )}
      </aside>
      </div>

      {applyOpen && (
        <ApplyModal
          job={job}
          defaultEnableAi={defaultEnableAi}
          onClose={() => setApplyOpen(false)}
          onApplied={() => setApplyOpen(false)}
        />
      )}
    </div>
  );
};
