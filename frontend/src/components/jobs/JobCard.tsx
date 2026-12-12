import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bookmark, BookmarkCheck, CheckCircle2, ChevronRight, Clock, Flame, MapPin, Send, Sparkles, Users } from 'lucide-react';
import type { Job, MatchScore } from '../../lib/types';
import { daysLeft, formatSalary, getExpLevels, getJobTypes, label, timeAgo } from '../../lib/format';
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
        ? (language === 'vi' ? 'Đã lưu việc làm' : 'Job saved to wishlist')
        : (language === 'vi' ? 'Đã bỏ lưu việc làm' : 'Job removed from saved list'),
      'info'
    );
  };

  return (
    <button
      onClick={onClick}
      aria-label={saved ? 'Bỏ lưu việc làm' : 'Lưu việc làm'}
      aria-pressed={saved}
      className={`inline-flex items-center justify-center gap-1.5 text-sm rounded-xl transition-colors ${
        withLabel ? '' : 'p-1.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
      } ${saved ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400'} ${className}`}
    >
      {saved ? <BookmarkCheck className="w-5 h-5 fill-emerald-600/20" /> : <Bookmark className="w-5 h-5" />}
      {withLabel && <span className="font-bold">{saved ? (language === 'vi' ? 'Đã lưu' : 'Saved') : (language === 'vi' ? 'Lưu tin' : 'Save')}</span>}
    </button>
  );
};

export const MatchBadge: React.FC<{ match?: MatchScore }> = ({ match }) => {
  const { language } = useLanguage();
  if (!match || match.score === null || match.score === undefined) return null;
  const color =
    match.score >= 70
      ? 'text-white bg-gradient-to-r from-emerald-500 to-teal-500 border-transparent'
      : match.score >= 40
        ? 'text-amber-800 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/40 dark:border-amber-800/60'
        : 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700';
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-lg border ${color}`}
      title={language === 'vi' ? `Khớp ${match.matchedSkills.length} kỹ năng với hồ sơ của bạn` : `Matches ${match.matchedSkills.length} skills from your profile`}
    >
      <Sparkles className="w-3 h-3" />
      {language === 'vi' ? `Khớp ${match.score}% kỹ năng` : `${match.score}% Match`}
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
  const chip = 'px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300';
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
  const isProCard = (companyTier === 'PRO' && Boolean(job.featured)) || (companyTier === 'VIP' && !job.featured);
  const unselectedBorder = isVipCard
    ? 'border border-amber-300/90 dark:border-amber-500/45 bg-white dark:bg-slate-900/95 shadow-vip-glow hover:border-amber-400 dark:hover:border-amber-400/70'
    : isProCard
      ? 'border border-emerald-300/75 dark:border-emerald-600/50 bg-white dark:bg-slate-900/95 shadow-soft-xs hover:border-emerald-400 dark:hover:border-emerald-500'
      : 'border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900/95 shadow-soft-xs hover:border-emerald-400/80 dark:hover:border-emerald-500/60';

  // In split-view lists (desktop), a plain left-click should only select the job and show
  // the preview panel on the right instead of navigating to the full detail page.
  // Ctrl/Cmd/Shift/middle-click still open the full page; mobile keeps full-page navigation.
  const handleClick = (e: React.MouseEvent) => {
    if (!onClick) return;
    const isPlainLeftClick = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
    const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
    if (isPlainLeftClick && isDesktop) e.preventDefault();
    onClick(e);
  };

  if (compact) {
    return (
      <Link
        to={targetTo}
        onClick={handleClick}
        className={`group flex flex-col relative overflow-hidden transition-all duration-200 cursor-pointer p-4 rounded-2xl ${
          selected
            ? 'border-2 border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40 shadow-soft-sm ring-1 ring-emerald-500/15'
            : `${unselectedBorder} hover:shadow-soft hover:-translate-y-0.5`
        }`}
        data-testid="job-card"
        data-testid-id={`job-card-${job.id}`}
        data-featured={job.featured ? 'true' : 'false'}
        data-company-tier={companyTier}
      >
        {isVipCard && !selected && (
          <div className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500" />
        )}
        {selected && <div className="absolute left-0 top-2.5 bottom-2.5 w-1 bg-emerald-500 rounded-r-full" />}
        <div className="flex items-start gap-2.5">
          <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <p className="flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                  <span className="truncate">{job.companyName}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                </p>
                <TierBadge tier={job.companyPlanTier} featured={job.featured} kind="job" />
              </div>
              <SaveJobButton job={job} className="shrink-0 -mt-1 -mr-1" />
            </div>

            <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors mt-0.5">
              {job.title}
            </h3>

            {/* Salary + Location row */}
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200/70 dark:border-emerald-800/60">
                {salaryDisplay}
              </span>
              {job.locationCity && (
                <span className="text-slate-500 dark:text-slate-400 truncate flex items-center gap-0.5">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {job.locationCity}
                </span>
              )}
              {job.jobType && (
                <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">
                  • {label(jobTypes, job.jobType)}
                </span>
              )}
            </div>

            {/* Skills pills */}
            {orderedSkills.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {orderedSkills.slice(0, 4).map((s) => {
                  const matched = isSkillHighlighted(s);
                  return (
                    <span
                      key={s}
                      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] ${
                        matched
                          ? 'bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200 font-extrabold ring-1 ring-emerald-400/60'
                          : 'bg-slate-100 dark:bg-slate-800 font-medium text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {matched && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-300 shrink-0" />}
                      {s}
                    </span>
                  );
                })}
                {orderedSkills.length > 4 && (
                  <span className="text-[10px] text-slate-400">+{orderedSkills.length - 4}</span>
                )}
              </div>
            )}

            {/* Badges / Match score footer */}
            <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-slate-400 pt-1.5 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 truncate">
                {job.urgent && (
                  <span className="text-rose-600 dark:text-rose-400 font-extrabold flex items-center gap-0.5">
                    <Flame className="w-3 h-3" /> {language === 'vi' ? 'Tuyển gấp' : 'Urgent'}
                  </span>
                )}
                {applied && <span className="text-sky-600 font-bold">{language === 'vi' ? 'Đã nộp' : 'Applied'}</span>}
                <MatchBadge match={match} />
                <span>{postedText}</span>
                {left !== null && left >= 0 && (
                  <span className="text-amber-600 dark:text-amber-400 font-bold">
                    • {language === 'vi' ? `Còn ${left} ngày` : `${left}d left`}
                  </span>
                )}
              </div>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5 shrink-0 text-[11px]">
                {language === 'vi' ? 'Chi tiết' : 'Details'} <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={targetTo}
      onClick={handleClick}
      className={`group flex flex-col relative overflow-hidden transition-all duration-200 cursor-pointer p-5 sm:p-6 rounded-2xl ${
        selected
          ? 'border-2 border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40 shadow-soft ring-1 ring-emerald-500/15'
          : `${unselectedBorder} hover:shadow-card-hover hover:-translate-y-0.5`
      }`}
      data-testid="job-card"
      data-testid-id={`job-card-${job.id}`}
      data-featured={job.featured ? 'true' : 'false'}
      data-company-tier={companyTier}
    >
      {isVipCard && !selected && (
        <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500" />
      )}
      {selected && <div className="absolute left-0 top-2.5 bottom-2.5 w-1.5 bg-emerald-500 rounded-r-full" />}
      <div className="flex items-start gap-2.5">
        <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200">
            <span className="truncate">{job.companyName}</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {postedText}
            </span>
            {left !== null && left >= 0 && (
              <span className="font-bold text-amber-600 dark:text-amber-400">
                {language === 'vi' ? `Còn ${left} ngày` : `${left}d left`}
              </span>
            )}
          </p>
        </div>
        <SaveJobButton job={job} className="shrink-0 -mt-1 -mr-1" />
      </div>

      <div className={`${compact ? 'mt-2' : 'mt-3'} flex flex-wrap items-center gap-1.5 empty:hidden`}>
        <TierBadge tier={job.companyPlanTier} featured={job.featured} kind="job" />
        {job.urgent && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 text-[11px] font-extrabold">
            <Flame className="w-3 h-3" />
            {language === 'vi' ? 'Tuyển gấp' : 'Urgent'}
          </span>
        )}
        {applied && (
          <span className="px-2 py-0.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-900/60 text-[11px] font-extrabold">
            {language === 'vi' ? 'Đã ứng tuyển' : 'Applied'}
          </span>
        )}
        <MatchBadge match={match} />
      </div>

      <h3
        className={`${
          compact ? 'mt-1.5 text-sm font-bold line-clamp-1' : 'mt-3 text-[16px] font-bold line-clamp-2'
        } tracking-[-0.012em] text-slate-900 dark:text-white leading-snug group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors`}
      >
        {job.title}
      </h3>

      <div className={`${compact ? 'mt-2' : 'mt-3'} flex flex-wrap items-center gap-1.5`}>
        <span
          className={`${
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
          } rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold tabular-nums border border-emerald-200/80 dark:border-emerald-500/30`}
        >
          {salaryDisplay}
        </span>
        {job.jobType && (
          <span className={compact ? 'px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300' : chip}>
            {label(jobTypes, job.jobType)}
          </span>
        )}
        {job.expLevel && (
          <span className={compact ? 'px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300' : chip}>
            {label(expLevels, job.expLevel)}
          </span>
        )}
      </div>

      {job.locationCity && (
        <p className={`${compact ? 'mt-1.5 text-xs' : 'mt-3 text-sm'} flex items-center gap-1.5 text-slate-500 dark:text-slate-400`}>
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{job.locationCity}</span>
        </p>
      )}

      {job.skills.length > 0 && (
        <div className={`${compact ? 'mt-2 gap-1' : 'mt-3 gap-1.5'} flex flex-wrap`}>
          {job.skills.slice(0, 3).map((s) => (
            <span
              key={s}
              className={`${
                compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
              } rounded-md bg-slate-100 dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-300`}
            >
              {s}
            </span>
          ))}
          {job.skills.length > 3 && (
            <span className={`${compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-1.5 py-1 text-xs'} text-slate-400`}>
              +{job.skills.length - 3}
            </span>
          )}
        </div>
      )}

      <div className="mt-auto pt-3">
        <div className={`${compact ? 'pt-2' : 'pt-4'} border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2`}>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 min-w-0">
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {job.applicationsCount} {language === 'vi' ? 'ứng tuyển' : 'applicants'}
            </span>
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            {!compact && !applied && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 group-hover:bg-emerald-700 text-white text-xs font-bold shadow-soft-xs transition-colors">
                <Send className="w-3 h-3" />
                {language === 'vi' ? 'Ứng tuyển' : 'Apply'}
              </span>
            )}
            <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
              {language === 'vi' ? 'Chi tiết' : 'Details'}
              <ChevronRight className="w-3 h-3" />
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
};
