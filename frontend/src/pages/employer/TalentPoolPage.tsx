import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  MapPin,
  Briefcase,
  Compass,
  Crown,
  Send,
  CheckCircle2,
  Filter,
  RefreshCw,
  Mail,
  Target,
} from 'lucide-react';
import { talentPoolApi, jobApi } from '../../lib/api';
import type { TalentPoolCandidate, Job, SkillMatchMode } from '../../lib/types';
import { usePageTitle } from '../../lib/usePageTitle';
import { useLanguage } from '../../i18n/LanguageContext';
import { EmptyState, ErrorBox, Modal, PageLoader, btnPrimary, btnSecondary } from '../../components/ui/primitives';
import { Avatar } from '../../components/layout/Navbar';
import { TierBadge } from '../../components/ui/TierBadge';
import { MultiSkillSelector } from '../../components/ui/MultiSkillSelector';
import { getCityLabel, translateMatchRating } from '../../lib/format';

/** Honest match-band label: never label 0% or <40% matches as "Tiềm năng". */
function honestMatchLabel(score: number, rawRating: string | null | undefined, isEn: boolean): string {
  if (score < 40) return isEn ? 'Low skill match' : 'Chưa khớp kỹ năng';
  if (rawRating && rawRating.toUpperCase() !== 'LOW MATCH') {
    return translateMatchRating(rawRating, isEn ? 'en' : 'vi');
  }
  if (score >= 80) return isEn ? 'Strong match' : 'Rất phù hợp';
  if (score >= 60) return isEn ? 'Good match' : 'Phù hợp tốt';
  return isEn ? 'Potential fit' : 'Tiềm năng';
}

export const TalentPoolPage: React.FC = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  usePageTitle(isEn ? 'Talent Pool' : 'Kho ứng viên');

  const [candidates, setCandidates] = useState<TalentPoolCandidate[]>([]);
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & transparent sort mode (VIP Spotlight separated vs pure AI match order)
  const [keyword, setKeyword] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [skillMatchMode, setSkillMatchMode] = useState<SkillMatchMode>('ALL');
  const [city, setCity] = useState('All');
  const [selectedJobId, setSelectedJobId] = useState<number | undefined>(undefined);
  const [sortMode, setSortMode] = useState<'vip_then_match' | 'match_only'>('vip_then_match');

  // Invitation Modal State
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [invitingCandidate, setInvitingCandidate] = useState<TalentPoolCandidate | null>(null);
  const [inviteJobId, setInviteJobId] = useState<number | undefined>(undefined);
  const [customMessage, setCustomMessage] = useState('');
  const [sendingInvite, setSendingInvite] = useState(false);
  const [inviteSuccessMsg, setInviteSuccessMsg] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [invitedCandidateIds, setInvitedCandidateIds] = useState<Set<number>>(new Set());
  const [jobsLoaded, setJobsLoaded] = useState(false);
  const searchEpochRef = useRef(0);
  const closeTimerRef = useRef<number | null>(null);

  const buildInviteTemplate = (candName: string, jobTitle: string) =>
    isEn
      ? `Hello ${candName},\n\nWe are impressed with your profile and technical skills. We are currently hiring for "${jobTitle}" and believe you could be a strong fit.\n\nWe invite you to review the role and submit your application.`
      : `Chào ${candName},\n\nChúng tôi ấn tượng với hồ sơ và kỹ năng chuyên môn của bạn. Công ty hiện đang tìm kiếm nhân sự cho vị trí "${jobTitle}" và tin rằng bạn rất phù hợp.\n\nTrân trọng mời bạn tham khảo và nộp hồ sơ ứng tuyển.`;

  useEffect(() => {
    let active = true;
    jobApi
      .mine()
      .then((jobs) => {
        if (!active) return;
        setMyJobs(jobs);
        if (jobs.length > 0) {
          setSelectedJobId((prev) => prev ?? jobs[0].id);
        }
      })
      .catch(() => {})
      .finally(() => active && setJobsLoaded(true));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const fetchCandidates = (skillsOverride?: string[], modeOverride?: SkillMatchMode) => {
    const epoch = ++searchEpochRef.current;
    const activeSkills = skillsOverride ?? selectedSkills;
    const activeMode = modeOverride ?? skillMatchMode;
    setLoading(true);
    setError(null);
    talentPoolApi
      .search({
        keyword: keyword.trim() || undefined,
        skills: activeSkills.length > 0 ? activeSkills : undefined,
        skillMatchMode: activeSkills.length > 0 ? activeMode : undefined,
        city: city !== 'All' ? city : undefined,
        jobId: selectedJobId,
      })
      .then((res) => {
        if (epoch !== searchEpochRef.current) return;
        setCandidates(res);
      })
      .catch((e: Error) => {
        if (epoch !== searchEpochRef.current) return;
        setError(e.message);
      })
      .finally(() => {
        if (epoch === searchEpochRef.current) setLoading(false);
      });
  };

  useEffect(() => {
    if (!jobsLoaded) return;
    fetchCandidates();
  }, [jobsLoaded, city, selectedJobId, selectedSkills, skillMatchMode]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCandidates();
  };

  const openInviteModal = (candidate: TalentPoolCandidate) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setInvitingCandidate(candidate);
    const targetJob = selectedJobId || (myJobs.length > 0 ? myJobs[0].id : undefined);
    setInviteJobId(targetJob);
    const jobTitle = myJobs.find((j) => j.id === targetJob)?.title || (isEn ? 'our open position' : 'vị trí tại công ty');
    setCustomMessage(buildInviteTemplate(candidate.fullName, jobTitle));
    setInviteSuccessMsg(null);
    setInviteError(null);
    setInviteModalOpen(true);
  };

  const handleSendInvite = async () => {
    if (!invitingCandidate || !inviteJobId) return;
    setSendingInvite(true);
    setInviteSuccessMsg(null);
    setInviteError(null);
    try {
      const res = await talentPoolApi.invite({
        candidateUserId: invitingCandidate.userId,
        jobId: inviteJobId,
        customMessage,
      });
      setInviteSuccessMsg(
        isEn
          ? res.message || 'Job invitation sent successfully.'
          : 'Đã gửi lời mời ứng tuyển thành công.',
      );
      setInvitedCandidateIds((prev) => new Set(prev).add(invitingCandidate.userId));
      closeTimerRef.current = window.setTimeout(() => {
        setInviteModalOpen(false);
        setInviteSuccessMsg(null);
        closeTimerRef.current = null;
      }, 1500);
    } catch (e: unknown) {
      setInviteError(
        e instanceof Error
          ? e.message
          : isEn
            ? 'Failed to send job invitation'
            : 'Không thể gửi lời mời ứng tuyển',
      );
    } finally {
      setSendingInvite(false);
    }
  };

  const isVipCandidate = (c: TalentPoolCandidate) =>
    (c.planTier ?? 'FREE').toUpperCase() === 'VIP' || Boolean(c.featuredProfile);

  const vipCandidates = useMemo(
    () =>
      candidates
        .filter(isVipCandidate)
        .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0)),
    [candidates]
  );

  const regularCandidates = useMemo(
    () =>
      candidates
        .filter((c) => !isVipCandidate(c))
        .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0)),
    [candidates]
  );

  const sortedAllByMatch = useMemo(
    () => [...candidates].sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0)),
    [candidates]
  );

  const renderCandidateCard = (cand: TalentPoolCandidate, featuredWide = false) => {
    const isInvited = invitedCandidateIds.has(cand.userId);
    const score = cand.matchScore ?? 0;
    const candTier = (cand.planTier ?? 'FREE').toUpperCase();
    const isVipCand = isVipCandidate(cand);
    const matchTextTone =
      score >= 80
        ? 'text-emerald-700 dark:text-emerald-400'
        : score >= 60
        ? 'text-sky-700 dark:text-sky-400'
        : score >= 40
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-slate-600 dark:text-slate-400';
    const matchBarTone =
      score >= 80
        ? 'bg-emerald-600 dark:bg-emerald-400'
        : score >= 60
        ? 'bg-sky-600 dark:bg-sky-400'
        : score >= 40
        ? 'bg-amber-500'
        : 'bg-slate-400 dark:bg-slate-600';

    return (
      <div
        key={cand.candidateProfileId}
        data-testid="talent-pool-card"
        data-candidate-tier={candTier}
        className={`rounded-2xl p-5 transition-[border-color,box-shadow] duration-150 flex flex-col justify-between group ${
          isVipCand
            ? 'bg-white dark:bg-[#1C1B19] border border-amber-300/90 dark:border-amber-600/50 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] hover:border-amber-500 hover:shadow-card-hover'
            : 'bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] hover:border-slate-400/80 dark:hover:border-slate-600 hover:shadow-card-hover'
        } ${featuredWide ? 'lg:flex-row lg:items-center lg:gap-8' : ''}`}
      >
        <div className={featuredWide ? 'flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center' : 'space-y-3.5'}>
          {/* Header info + contact */}
          <div className={featuredWide ? 'lg:col-span-5 space-y-3' : 'space-y-3'}>
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className={isVipCand ? 'rounded-lg ring-2 ring-amber-400/90 ring-offset-2 dark:ring-offset-[#1C1B19] shrink-0' : 'shrink-0'}>
                  <Avatar name={cand.fullName} url={cand.avatarUrl} size="w-11 h-11 text-sm" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-50 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate">
                    {cand.fullName}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                    {cand.headline || (isEn ? 'Software professional' : 'Chuyên viên công nghệ')}
                  </p>
                </div>
              </div>

              <div className="shrink-0 flex flex-col items-end gap-1">
                {isVipCand && <TierBadge tier={candTier === 'FREE' ? 'VIP' : candTier} kind="candidate" />}
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  {isEn ? 'Open' : 'Mở tìm việc'}
                </span>
              </div>
            </div>

            {/* Location & Contact */}
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1 shrink-0">
                <MapPin className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
                <span>{cand.city ? getCityLabel(cand.city, language) : isEn ? 'Vietnam' : 'Việt Nam'}</span>
              </div>
              <div className="flex items-center gap-1 min-w-0">
                <Mail className="w-3.5 h-3.5 stroke-[1.5] text-slate-400 shrink-0" />
                <span className="truncate">{cand.email}</span>
              </div>
            </div>

            {cand.bio && (
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                “{cand.bio}”
              </p>
            )}
          </div>

          <div className={featuredWide ? 'lg:col-span-7 space-y-3.5 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-6' : 'space-y-3.5'}>
            {/* Honest Match Score Meter — flat hairline meter, zero nested box */}
            {cand.matchScore !== undefined && cand.matchScore !== null && (
              <div className={featuredWide ? 'space-y-1.5' : 'pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5'}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`inline-flex items-center gap-1.5 font-medium ${matchTextTone}`}>
                    <Target className="w-3.5 h-3.5 stroke-[1.5]" />
                    <span>{honestMatchLabel(score, cand.matchRating, isEn)}</span>
                  </span>
                  <span className={`font-medium tabular-nums ${matchTextTone}`}>
                    {isEn ? (
                      <>
                        <span className="font-mono font-semibold">{score}%</span> match
                      </>
                    ) : (
                      <>
                        Khớp <span className="font-mono font-semibold">{score}%</span>
                      </>
                    )}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${matchBarTone}`}
                    style={{ width: score > 0 ? `${Math.max(score, 4)}%` : '0%' }}
                  />
                </div>
              </div>
            )}

            {/* Skills list */}
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isEn ? 'Key skills' : 'Kỹ năng nổi bật'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {cand.skills && cand.skills.length > 0 ? (
                  cand.skills.slice(0, featuredWide ? 10 : 6).map((sk) => {
                    const isJobMatched =
                      cand.matchedSkills &&
                      cand.matchedSkills.some(
                        (m) => m.toLowerCase() === sk.name.toLowerCase()
                      );
                    const isFilterMatched = selectedSkills.some(
                      (s) =>
                        sk.name.toLowerCase() === s.toLowerCase() ||
                        (s.length >= 4 && s.toLowerCase() !== 'java' && sk.name.toLowerCase().includes(s.toLowerCase()))
                    );
                    const isMatched = isJobMatched || isFilterMatched;
                    return (
                      <span
                        key={sk.name}
                        className={`text-xs px-2 py-0.5 rounded-md border ${
                          isFilterMatched
                            ? 'bg-emerald-600 text-white border-emerald-600 font-medium'
                            : isMatched
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 font-medium'
                              : 'bg-[#FAF9F5] dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200/90 dark:border-slate-700'
                        }`}
                      >
                        {sk.name}
                        {sk.yearsExperience ? ` · ${sk.yearsExperience}${isEn ? 'y' : 'n'}` : ''}
                      </span>
                    );
                  })
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400 italic">
                    {isEn ? 'No skills listed yet' : 'Chưa cập nhật kỹ năng'}
                  </span>
                )}
                {cand.skills && cand.skills.length > (featuredWide ? 10 : 6) && (
                  <span className="text-xs font-mono px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                    +{cand.skills.length - (featuredWide ? 10 : 6)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Actions footer */}
        <div
          className={
            featuredWide
              ? 'pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 lg:pt-0 lg:mt-0 lg:border-t-0 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-6 flex items-center lg:flex-col lg:items-end justify-between gap-2.5 shrink-0'
              : 'pt-3.5 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between'
          }
        >
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {cand.skills?.length || 0} {isEn ? 'skills' : 'kỹ năng'}
          </span>
          <button
            type="button"
            onClick={() => openInviteModal(cand)}
            disabled={isInvited}
            className={`text-xs font-medium py-2 px-3.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              isInvited
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-200 dark:border-slate-700'
                : 'bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513]'
            }`}
          >
            {isInvited ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 stroke-[1.5]" />
                {isEn ? 'Invited' : 'Đã gửi lời mời'}
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5 stroke-[1.5]" />
                {isEn ? 'Invite to apply' : 'Mời ứng tuyển'}
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6" data-testid="talent-pool-page">
      {/* Unified Header — clean editorial h1 without eyebrow above heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-slate-50">
            {isEn ? 'Talent Pool' : 'Kho ứng viên'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 stroke-[1.5]" />
              {isEn ? 'Proactive sourcing' : 'Tìm kiếm ứng viên chủ động'}
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
            <span>
              {isEn
                ? 'Compare skills directly against your job openings and send direct invitations.'
                : 'Đối chiếu mức độ khớp kỹ năng theo từng tin tuyển dụng và gửi lời mời trực tiếp.'}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchCandidates()}
          className={`${btnSecondary} text-xs py-2 px-3.5 flex items-center gap-1.5 self-start md:self-auto`}
          title={isEn ? 'Refresh candidate pool' : 'Làm mới danh sách'}
        >
          <RefreshCw className={`w-3.5 h-3.5 stroke-[1.5] ${loading ? 'animate-spin' : ''}`} />
          {isEn ? 'Refresh' : 'Làm mới'}
        </button>
      </div>

      {/* 2-Row Filter Console with labeled Filter button */}
      <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] space-y-3">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 stroke-[1.5]" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              aria-label={isEn ? 'Search candidate keyword' : 'Tìm từ khóa ứng viên'}
              placeholder={isEn ? 'Name, role, keywords...' : 'Tên ứng viên, vị trí...'}
              className="w-full h-10 pl-9 pr-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-3 relative">
            <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none stroke-[1.5]" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label={isEn ? 'Filter by location' : 'Lọc theo địa điểm'}
              className="w-full h-10 pl-9 pr-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-800 dark:text-slate-100 truncate cursor-pointer"
            >
              <option value="All">{isEn ? 'All locations' : 'Tất cả địa điểm'}</option>
              <option value="Ha Noi">{getCityLabel('Ha Noi', language)}</option>
              <option value="Ho Chi Minh City">{getCityLabel('Ho Chi Minh City', language)}</option>
              <option value="Da Nang">{getCityLabel('Da Nang', language)}</option>
            </select>
          </div>

          <div className="md:col-span-3 relative">
            <Briefcase className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 dark:text-emerald-400 pointer-events-none stroke-[1.5]" />
            <select
              value={selectedJobId ?? ''}
              onChange={(e) => setSelectedJobId(e.target.value ? Number(e.target.value) : undefined)}
              aria-label={isEn ? 'Target job for skill matching' : 'Chọn tin tuyển dụng để đối chiếu kỹ năng'}
              className="w-full h-10 pl-9 pr-7 bg-emerald-50/40 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-900 dark:text-slate-100 font-medium truncate cursor-pointer"
            >
              <option value="">{isEn ? 'Select job to match skills' : 'Chọn tin tuyển dụng để đối chiếu kỹ năng'}</option>
              {myJobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full h-10 bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] font-medium rounded-lg text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Filter className="w-4 h-4 stroke-[1.5]" />
              <span>{isEn ? 'Filter' : 'Lọc'}</span>
            </button>
          </div>
        </form>

        <MultiSkillSelector
          selectedSkills={selectedSkills}
          matchMode={skillMatchMode}
          onChangeSkills={setSelectedSkills}
          onChangeMatchMode={setSkillMatchMode}
          tone="emerald"
          compact
          testIdPrefix="talent-skill-filter"
          placeholder={
            isEn
              ? 'Filter candidates by multiple skills (e.g. Java, Spring Boot, Docker)...'
              : 'Lọc ứng viên theo nhiều kỹ năng (VD: Java, Spring Boot, Docker)...'
          }
        />

        {selectedJobId && (
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <Target className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
              <span className="truncate">
                {isEn ? 'Comparing skills against:' : 'Đang đối chiếu kỹ năng theo tin:'}{' '}
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  {myJobs.find((j) => j.id === selectedJobId)?.title}
                </strong>
              </span>
            </span>
            <div className="inline-flex items-center gap-1 bg-[#FAF9F5] dark:bg-[#151513] p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0">
              <button
                type="button"
                onClick={() => setSortMode('vip_then_match')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  sortMode === 'vip_then_match'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isEn ? 'VIP Spotlight first' : 'Ưu tiên VIP'}
              </button>
              <button
                type="button"
                onClick={() => setSortMode('match_only')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  sortMode === 'match_only'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isEn ? 'Highest match first' : 'Độ khớp cao nhất'}
              </button>
            </div>
          </div>
        )}
      </div>

      {error && <ErrorBox message={error} />}

      {/* Candidate Grid */}
      {loading ? (
        <PageLoader />
      ) : candidates.length === 0 ? (
        <EmptyState
          title={isEn ? 'No candidates found' : 'Không tìm thấy ứng viên phù hợp'}
          description={
            isEn
              ? 'Try adjusting your keyword filter or select another target job.'
              : 'Thử tìm kiếm với từ khóa kỹ năng khác hoặc đổi địa điểm lọc.'
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 px-0.5">
            <span>
              {isEn
                ? `Showing ${candidates.length} candidates open to work`
                : `Tìm thấy ${candidates.length} ứng viên đang mở tìm việc`}
            </span>
          </div>

          {sortMode === 'vip_then_match' && vipCandidates.length > 0 ? (
            <>
              <section className="space-y-3" aria-label={isEn ? 'VIP Spotlight Profiles' : 'Hồ sơ VIP ưu tiên'}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400 stroke-[1.5]" />
                    <span>{isEn ? `VIP Spotlight Profiles (${vipCandidates.length})` : `Hồ sơ VIP nổi bật (${vipCandidates.length})`}</span>
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn
                      ? 'Featured placement · Skill match scores remain unmodified'
                      : 'Hiển thị ưu tiên gói VIP · Điểm độ khớp kỹ năng giữ nguyên trung thực'}
                  </span>
                </div>
                {vipCandidates.length === 1 ? (
                  <div>{renderCandidateCard(vipCandidates[0], true)}</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {vipCandidates.map((cand) => renderCandidateCard(cand, false))}
                  </div>
                )}
              </section>

              {regularCandidates.length > 0 && (
                <section className="space-y-3" aria-label={isEn ? 'Ranked by skill match' : 'Xếp hạng theo độ khớp kỹ năng'}>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {isEn
                      ? `Ranked by Skill Match (${regularCandidates.length})`
                      : `Ứng viên xếp theo độ khớp kỹ năng (${regularCandidates.length})`}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {regularCandidates.map((cand) => renderCandidateCard(cand, false))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {sortedAllByMatch.map((cand) => renderCandidateCard(cand, false))}
            </div>
          )}
        </div>
      )}

      {/* Accessible Invitation Modal */}
      {inviteModalOpen && invitingCandidate && (
        <Modal
          title={isEn ? 'Invite candidate to apply' : 'Mời ứng viên nộp hồ sơ'}
          onClose={() => setInviteModalOpen(false)}
          testId="talent-invite-modal"
        >
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEn ? 'Recipient:' : 'Ứng viên nhận lời mời:'}{' '}
                <strong className="font-medium text-slate-900 dark:text-[#F2EFE9]">{invitingCandidate.fullName}</strong>
                {invitingCandidate.headline ? (
                  <span className="text-slate-500 dark:text-slate-400"> · {invitingCandidate.headline}</span>
                ) : null}
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="invite-job-select" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {isEn ? 'Target job position' : 'Vị trí mời ứng tuyển'} <span className="text-rose-600">*</span>
              </label>
              <select
                id="invite-job-select"
                value={inviteJobId ?? ''}
                onChange={(e) => {
                  const newJobId = Number(e.target.value);
                  setInviteJobId(newJobId);
                  const jTitle = myJobs.find((j) => j.id === newJobId)?.title || (isEn ? 'our open position' : 'vị trí tại công ty');
                  setCustomMessage(buildInviteTemplate(invitingCandidate.fullName, jTitle));
                }}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#151513] border border-slate-200 dark:border-slate-700 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-900 dark:text-slate-100 font-medium cursor-pointer"
              >
                {myJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} {j.locationCity ? `(${getCityLabel(j.locationCity, language)})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="invite-custom-msg" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {isEn ? 'Personal invitation message' : 'Nội dung thư mời cá nhân hóa'}
              </label>
              <textarea
                id="invite-custom-msg"
                rows={5}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#151513] border border-slate-200 dark:border-slate-700 rounded-lg text-base sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-900 dark:text-slate-100 resize-none"
              />
            </div>

            {inviteError && <ErrorBox message={inviteError} />}

            {inviteSuccessMsg && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 stroke-[1.5]" />
                <span>{inviteSuccessMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3.5 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className={`${btnSecondary} text-xs py-2 px-4`}
              >
                {isEn ? 'Cancel' : 'Hủy'}
              </button>
              <button
                type="button"
                onClick={handleSendInvite}
                disabled={sendingInvite || !inviteJobId || !!inviteSuccessMsg}
                className={`${btnPrimary} text-xs py-2.5 px-5 flex items-center gap-1.5 disabled:opacity-50`}
              >
                {sendingInvite ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    {isEn ? 'Sending...' : 'Đang gửi...'}
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 stroke-[1.5]" />
                    {isEn ? 'Send invitation' : 'Gửi lời mời'}
                  </>
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
export default TalentPoolPage;
