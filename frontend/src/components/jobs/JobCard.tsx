import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BadgeCheck, Bookmark, BookmarkCheck, Briefcase, CheckCircle2, ChevronRight, Clock, Flame, MapPin, Users } from 'lucide-react';
import type { Job, MatchScore } from '../../lib/types';
import { daysLeft, formatSalary, getCityLabel, getExpLevels, getJobTypes, label, timeAgo } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useSavedJobs } from '../../lib/savedJobs';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { CompanyAvatar } from '../ui/primitives';
import { TierBadge } from '../ui/TierBadge';

export const SaveJobButton: React.FC<{ job: Job; className?: string; withLabel?: boolean }> = ({ job, className = '', withLabel }) => {
  const { isAuthenticated, isCandidate } = useAuth();
  const { language } = useLanguage();
  const { isSaved, toggle } = useSavedJobs();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const saved = isSaved(job.id);

  if (isAuthenticated && !isCandidate) return null;

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    const nowSaved = toggle(job);
    toast(
      nowSaved
        ? (language === 'vi' ? 'Đã lưu việc làm' : 'Job saved')
        : (language === 'vi' ? 'Đã bỏ lưu việc làm' : 'Removed from saved jobs'),
      'info'
    );
  };

  return (
    <button
      onClick={onClick}
      aria-label={saved ? 'Bỏ lưu việc làm' : 'Lưu việc làm'}
      aria-pressed={saved}
      className={`inline-flex items-center justify-center gap-1.5 text-sm rounded-lg transition-colors duration-150 cursor-pointer ${
        withLabel ? '' : 'p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800'
      } ${saved ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'} ${className}`}
    >
      {saved ? <BookmarkCheck className="w-4 h-4 stroke-[1.5] fill-emerald-600/15" /> : <Bookmark className="w-4 h-4 stroke-[1.5]" />}
      {withLabel && <span className="font-medium">{saved ? (language === 'vi' ? 'Đã lưu' : 'Saved') : (language === 'vi' ? 'Lưu tin' : 'Save')}</span>}
    </button>
  );
};

export const MatchBadge: React.FC<{ match?: MatchScore }> = ({ match }) => {
  const { language } = useLanguage();
  if (!match || match.score === null || match.score === undefined) return null;
  const tone =
    match.score >= 70
      ? 'text-emerald-800 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800/60'
      : match.score >= 40
        ? 'text-amber-800 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/50 dark:border-amber-800/60'
        : 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700';
  return (
    <span
      className={`inline-flex items-center font-mono text-[11px] font-medium tabular-nums px-1.5 py-0.5 rounded-md border ${tone}`}
      title={language === 'vi' ? `Khớp ${match.matchedSkills.length} kỹ năng với hồ sơ` : `Matches ${match.matchedSkills.length} profile skills`}
    >
      {language === 'vi' ? `Khớp ${match.score}%` : `${match.score}% fit`}
    </span>
  );
};

export interface JobCardProps {
  job: Job;
  match?: MatchScore;
  applied?: boolean;
  selected?: boolean;
  compact?: boolean;
  preserveSearch?: boolean;
  highlightedSkills?: string[];
  onClick?: (e: React.MouseEvent) => void;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  match,
  applied,
  selected = false,
  compact = false,
  preserveSearch = false,
  highlightedSkills = [],
  onClick,
}) => {
  const { language } = useLanguage();
  const location = useLocation();
  const left = daysLeft(job.deadline);
  const expLevels = getExpLevels(language);
  const jobTypes = getJobTypes(language);
  const salaryDisplay = formatSalary(job.salaryFormatted, language);
  const postedText = timeAgo(job.createdAt, language) || job.postedTimeAgo;
  const chip = 'px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300';
  const highlightedLower = highlightedSkills.map((s) => s.toLowerCase());
  const isSkillHighlighted = (skillName: string) => {
    const sl = skillName.toLowerCase();
    return highlightedLower.some((h) => sl === h || (h.length >= 4 && h !== 'java' && sl.includes(h)));
  };
  const orderedSkills = highlightedLower.length > 0
    ? [...job.skills].sort((a, b) => Number(isSkillHighlighted(b)) - Number(isSkillHighlighted(a)))
    : job.skills;
  const targetTo = preserveSearch ? `/jobs/${job.id}${location.search}` : `/jobs/${job.id}`;
  const companyTier = (job.companyPlanTier ?? 'FREE').toUpperCase();
  const isVipCard = companyTier === 'VIP' && Boolean(job.featured);

  const handleClick = (e: React.MouseEvent) => {
    if (!onClick) return;
    const isPlainLeftClick = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
    const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
    if (isPlainLeftClick && isDesktop) e.preventDefault();
    onClick(e);
  };

  if (compact) {
    return (
      <article
        className={`group flex flex-col relative overflow-hidden transition-[border-color,background-color,box-shadow] duration-150 cursor-pointer p-4 rounded-xl border has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-600 dark:has-[:focus-visible]:ring-emerald-400 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-[#F6F5F0] dark:has-[:focus-visible]:ring-offset-[#151513] ${
          selected
            ? 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#1C1B19] shadow-soft-xs lg:border-emerald-600/80 dark:lg:border-emerald-500/75 lg:bg-[#F3FAF6] dark:lg:bg-emerald-950/30 lg:shadow-soft-sm'
            : isVipCard
            ? 'border-amber-300/85 dark:border-amber-700/60 bg-white dark:bg-[#1C1B19] shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] hover:border-amber-500/80 dark:hover:border-amber-500/80 hover:shadow-soft-sm'
            : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#1C1B19] shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-soft-sm'
        }`}
        data-testid="job-card"
        data-testid-id={`job-card-${job.id}`}
        data-featured={job.featured ? 'true' : 'false'}
        data-company-tier={companyTier}
      >
        <div className="flex items-start gap-3">
          <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <p className="flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
                  <span className="truncate">{job.companyName}</span>
                  <BadgeCheck className="w-3.5 h-3.5 stroke-[1.5] text-emerald-600 dark:text-emerald-400 shrink-0" />
                </p>
                <TierBadge tier={job.companyPlanTier} featured={job.featured} kind="job" />
              </div>
              <SaveJobButton job={job} className="relative z-10 shrink-0 -mt-1 -mr-1 min-w-[28px] min-h-[28px]" />
            </div>

            <h2 className="text-[15px] font-medium text-slate-900 dark:text-slate-50 line-clamp-2 lg:line-clamp-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors duration-150 mt-0.5">
              <Link to={targetTo} onClick={handleClick} className="after:absolute after:inset-0 after:z-0 focus:outline-none">
                {job.title}
              </Link>
            </h2>

            {/* Crisp salary + location */}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                {salaryDisplay}
              </span>
              {job.locationCity && (
                <span className="text-slate-500 dark:text-slate-400 truncate inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 stroke-[1.5] shrink-0" />
                  {getCityLabel(job.locationCity, language)}
                </span>
              )}
              {job.jobType && (
                <span className="text-slate-500 dark:text-slate-400 hidden sm:inline-flex items-center gap-1 whitespace-nowrap">
                  <Briefcase className="w-3 h-3 stroke-[1.5] shrink-0" />
                  {label(jobTypes, job.jobType)}
                </span>
              )}
            </div>

            {orderedSkills.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {orderedSkills.slice(0, 4).map((s) => {
                  const matched = isSkillHighlighted(s);
                  return (
                    <span
                      key={s}
                      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs ${
                        matched
                          ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 font-medium border border-emerald-300/70 dark:border-emerald-700/60'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {matched && <CheckCircle2 className="w-2.5 h-2.5 stroke-[1.75] shrink-0" />}
                      {s}
                    </span>
                  );
                })}
                {orderedSkills.length > 4 && (
                  <span className="font-mono text-xs text-slate-400 tabular-nums">+{orderedSkills.length - 4}</span>
                )}
              </div>
            )}

            <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 truncate">
                {job.urgent && (
                  <span className="text-red-700 dark:text-red-400 font-medium inline-flex items-center gap-0.5 shrink-0">
                    <Flame className="w-3 h-3 stroke-[1.5]" />
                    {language === 'vi' ? 'Gấp' : 'Urgent'}
                  </span>
                )}
                {applied && <span className="text-emerald-700 dark:text-emerald-400 font-medium shrink-0">{language === 'vi' ? 'Đã nộp' : 'Applied'}</span>}
                <MatchBadge match={match} />
                <span className="tabular-nums truncate">{postedText}</span>
                {left !== null && left >= 0 && (
                  <span className={`tabular-nums shrink-0 ${job.urgent || applied ? 'hidden sm:inline' : ''}`}>
                    · {language === 'vi' ? `Còn ${left} ngày` : `${left}d left`}
                  </span>
                )}
              </div>
              <span className="text-slate-600 dark:text-slate-300 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 font-medium inline-flex items-center gap-0.5 shrink-0">
                {language === 'vi' ? 'Chi tiết' : 'Details'}
                <ChevronRight className="w-3.5 h-3.5 stroke-[1.5] transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group flex flex-col relative overflow-hidden transition-[border-color,background-color,box-shadow] duration-150 cursor-pointer p-5 rounded-xl border has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-600 dark:has-[:focus-visible]:ring-emerald-400 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-[#F6F5F0] dark:has-[:focus-visible]:ring-offset-[#151513] ${
        selected
          ? 'border-emerald-600/80 dark:border-emerald-500/75 bg-[#F3FAF6] dark:bg-emerald-950/30 shadow-soft-sm'
          : isVipCard
          ? 'border-amber-300/85 dark:border-amber-700/60 bg-white dark:bg-[#1C1B19] shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] hover:border-amber-500/80 dark:hover:border-amber-500/80 hover:shadow-card-hover'
          : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#1C1B19] shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] hover:border-slate-400/80 dark:hover:border-slate-600 hover:shadow-card-hover'
      }`}
      data-testid="job-card"
      data-testid-id={`job-card-${job.id}`}
      data-featured={job.featured ? 'true' : 'false'}
      data-company-tier={companyTier}
    >
      <div className="flex items-start gap-3">
        <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span className="truncate">{job.companyName}</span>
            <BadgeCheck className="w-3.5 h-3.5 stroke-[1.5] text-emerald-600 dark:text-emerald-400 shrink-0" />
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 stroke-[1.5]" />
              {postedText}
            </span>
            {left !== null && left >= 0 && (
              <span className="whitespace-nowrap">
                {language === 'vi' ? `Còn ${left} ngày` : `${left}d left`}
              </span>
            )}
          </p>
        </div>
        <SaveJobButton job={job} className="relative z-10 shrink-0 -mt-1 -mr-1 min-w-[28px] min-h-[28px]" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 empty:hidden">
        <TierBadge tier={job.companyPlanTier} featured={job.featured} kind="job" />
        {job.urgent && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/60 text-xs font-medium">
            <Flame className="w-3 h-3 stroke-[1.5]" />
            {language === 'vi' ? 'Tuyển gấp' : 'Urgent'}
          </span>
        )}
        {applied && (
          <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 text-xs font-medium">
            {language === 'vi' ? 'Đã ứng tuyển' : 'Applied'}
          </span>
        )}
        <MatchBadge match={match} />
      </div>

      <h3 className="mt-3 text-[15px] font-medium line-clamp-2 text-slate-900 dark:text-slate-50 leading-snug group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors duration-150">
        <Link to={targetTo} onClick={handleClick} className="after:absolute after:inset-0 after:z-0 focus:outline-none">
          {job.title}
        </Link>
      </h3>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
          {salaryDisplay}
        </span>
        {job.jobType && <span className={chip}>{label(jobTypes, job.jobType)}</span>}
        {job.expLevel && <span className={chip}>{label(expLevels, job.expLevel)}</span>}
      </div>

      {job.locationCity && (
        <p className="mt-2.5 text-xs flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          <MapPin className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
          <span className="truncate">{getCityLabel(job.locationCity, language)}</span>
        </p>
      )}

      {job.skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 3).map((s) => (
            <span
              key={s}
              className="px-2 py-0.5 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              {s}
            </span>
          ))}
          {job.skills.length > 3 && (
            <span className="px-1 py-0.5 font-mono text-xs text-slate-400 tabular-nums">
              +{job.skills.length - 3}
            </span>
          )}
        </div>
      )}

      <div className="mt-auto pt-4">
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums min-w-0">
            <Users className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
            <span className="truncate">
              {job.applicationsCount} {language === 'vi' ? 'ứng tuyển' : 'applicants'}
            </span>
          </span>
          <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 text-xs font-medium shrink-0">
            {language === 'vi' ? 'Xem chi tiết' : 'View details'}
            <ChevronRight className="w-3.5 h-3.5 stroke-[1.5]" />
          </span>
        </div>
      </div>
    </article>
  );
};
