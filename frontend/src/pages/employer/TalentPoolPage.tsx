import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  MapPin,
  Briefcase,
  Sparkles,
  Send,
  CheckCircle2,
  Filter,
  RefreshCw,
  X,
  Mail,
  Zap,
} from 'lucide-react';
import { talentPoolApi, jobApi } from '../../lib/api';
import type { TalentPoolCandidate, Job, SkillMatchMode } from '../../lib/types';
import { usePageTitle } from '../../lib/usePageTitle';
import { useLanguage } from '../../i18n/LanguageContext';
import { EmptyState, ErrorBox, PageLoader, btnPrimary, btnSecondary } from '../../components/ui/primitives';
import { TierBadge } from '../../components/ui/TierBadge';
import { MultiSkillSelector } from '../../components/ui/MultiSkillSelector';
import { translateMatchRating } from '../../lib/format';

export const TalentPoolPage: React.FC = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  usePageTitle(isEn ? 'Talent Pool & Candidate Sourcing' : 'Săn Ứng Viên & Talent Pool AI');

  const [candidates, setCandidates] = useState<TalentPoolCandidate[]>([]);
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [keyword, setKeyword] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [skillMatchMode, setSkillMatchMode] = useState<SkillMatchMode>('ALL');
  const [city, setCity] = useState('All');
  const [selectedJobId, setSelectedJobId] = useState<number | undefined>(undefined);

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
      ? `Hello ${candName},\n\nWe are very impressed with your engineering profile and technical skills. We are currently hiring for "${jobTitle}" and believe you would be an excellent fit.\n\nWe warmly invite you to review the role and submit your application!`
      : `Chào ${candName},\n\nChúng tôi rất ấn tượng với hồ sơ và kỹ năng chuyên môn của bạn. Công ty chúng tôi hiện đang tìm kiếm nhân sự cho vị trí "${jobTitle}" và tin rằng bạn rất phù hợp.\n\nTrân trọng mời bạn tham khảo và nộp hồ sơ ứng tuyển!`;

  // Load recruiter's jobs for matching dropdown before first talent search (avoids double-fetch race)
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
      .catch(() => {
        // Non-blocking if fails
      })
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

  useEffect(() => {
    if (!inviteModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInviteModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inviteModalOpen]);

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
          ? res.message || 'Job invitation sent successfully!'
          : 'Đã gửi lời mời ứng tuyển thành công!',
      );
      setInvitedCandidateIds((prev) => new Set(prev).add(invitingCandidate.userId));
      closeTimerRef.current = window.setTimeout(() => {
        setInviteModalOpen(false);
        setInviteSuccessMsg(null);
        closeTimerRef.current = null;
      }, 1600);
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6" data-testid="talent-pool-page">
      {/* Calm Unified Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-soft-xs shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
              {isEn ? 'Talent Pool & AI Sourcing' : 'Săn Ứng Viên & Talent Pool AI'}
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800">
                AI Sourcing
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {isEn
                ? 'Discover ready-to-work candidates with AI-powered skill matching against your job openings.'
                : 'Chủ động tiếp cận nhân tài đang mở tìm việc và đối chiếu mức độ phù hợp kỹ năng qua AI.'}
            </p>
          </div>
        </div>

        <button
          onClick={() => fetchCandidates()}
          className={`${btnSecondary} text-xs py-2 px-3.5 flex items-center gap-1.5 self-start md:self-auto`}
          title={isEn ? 'Refresh candidate pool' : 'Làm mới danh sách'}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {isEn ? 'Refresh' : 'Làm mới'}
        </button>
      </div>

      {/* Streamlined 2-Row Filter Console */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-soft-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          {/* Keyword Search */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={isEn ? 'Search candidate name, role, bio...' : 'Tìm tên ứng viên, vị trí, kinh nghiệm...'}
              className="w-full h-10 pl-9 pr-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-900 dark:text-white"
            />
          </div>

          {/* Location Selector */}
          <div className="md:col-span-3 relative">
            <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-10 pl-9 pr-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100 truncate cursor-pointer"
            >
              <option value="All">{isEn ? 'All Locations' : 'Tất cả địa điểm'}</option>
              <option value="Ha Noi">Ha Noi</option>
              <option value="Ho Chi Minh City">Ho Chi Minh City</option>
              <option value="Da Nang">Da Nang</option>
            </select>
          </div>

          {/* Job Target Selector for ATS Matching */}
          <div className="md:col-span-4 relative">
            <Briefcase className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 dark:text-emerald-400 pointer-events-none" />
            <select
              value={selectedJobId ?? ''}
              onChange={(e) => setSelectedJobId(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full h-10 pl-9 pr-7 bg-emerald-50/40 dark:bg-emerald-950/25 border border-emerald-200/90 dark:border-emerald-800/60 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-900 dark:text-white font-medium truncate cursor-pointer"
            >
              <option value="">{isEn ? 'Select job to match ATS' : 'Chọn tin tuyển dụng để so khớp AI'}</option>
              {myJobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
          </div>

          {/* Submit Search */}
          <div className="md:col-span-1">
            <button
              type="submit"
              aria-label={isEn ? 'Apply filters' : 'Lọc ứng viên'}
              className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Clean Multi-skill Sourcing Filter (quick-picks live inside dropdown on focus) */}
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
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-xl border border-slate-200/70 dark:border-slate-800">
            <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">
              {isEn ? 'AI ranking candidates against:' : 'AI đang xếp hạng ứng viên theo tin:'}{' '}
              <strong className="font-bold text-slate-900 dark:text-white">
                {myJobs.find((j) => j.id === selectedJobId)?.title}
              </strong>
            </span>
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
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 px-1">
            <span>
              {isEn
                ? `Showing ${candidates.length} candidates ready to work`
                : `Tìm thấy ${candidates.length} ứng viên đang sẵn sàng nhận việc`}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {candidates.map((cand) => {
              const isInvited = invitedCandidateIds.has(cand.userId);
              const score = cand.matchScore ?? 0;
              const candTier = (cand.planTier ?? 'FREE').toUpperCase();
              const isVipCand = candTier === 'VIP' || Boolean(cand.featuredProfile);
              const ratingColor =
                score >= 80
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800'
                  : score >= 60
                  ? 'bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300 border-sky-200/80 dark:border-sky-800'
                  : 'bg-slate-50 text-slate-700 dark:bg-slate-800/70 dark:text-slate-300 border-slate-200 dark:border-slate-700';

              return (
                <div
                  key={cand.candidateProfileId}
                  data-testid="talent-pool-card"
                  data-candidate-tier={candTier}
                  className={`relative overflow-hidden rounded-2xl p-5 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group ${
                    isVipCand
                      ? 'bg-white dark:bg-slate-900 border border-amber-300/90 dark:border-amber-500/45 shadow-vip-glow hover:border-amber-400'
                      : 'bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 shadow-soft-sm hover:border-emerald-400/80 dark:hover:border-emerald-600'
                  }`}
                >
                  {isVipCand && (
                    <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500" />
                  )}
                  <div className="space-y-3.5">
                    {/* Header info */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-11 h-11 rounded-xl bg-emerald-600 text-white font-bold text-base flex items-center justify-center shrink-0 overflow-hidden ${isVipCand ? 'ring-2 ring-amber-400 ring-offset-2 dark:ring-offset-slate-900' : ''}`}>
                          {cand.avatarUrl ? (
                            <img
                              src={cand.avatarUrl}
                              alt={cand.fullName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            cand.fullName.slice(0, 1).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate">
                              {cand.fullName}
                            </h3>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {cand.headline || (isEn ? 'Software Professional' : 'Kỹ sư phần mềm')}
                          </p>
                        </div>
                      </div>

                      {/* VIP Badge or Open-to-Work Badge */}
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        {isVipCand && <TierBadge tier={candTier === 'FREE' ? 'VIP' : candTier} kind="candidate" />}
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {isEn ? 'Open' : 'Mở tìm việc'}
                        </span>
                      </div>
                    </div>

                    {/* Match Score Badge (if available) */}
                    {cand.matchScore !== undefined && cand.matchScore !== null && (
                      <div
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold ${ratingColor}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            {cand.matchRating
                              ? translateMatchRating(cand.matchRating, isEn ? 'en' : 'vi')
                              : score >= 80
                                ? isEn
                                  ? 'Excellent Match'
                                  : 'Xuất sắc'
                                : isEn
                                  ? 'Good Match'
                                  : 'Phù hợp'}
                          </span>
                        </div>
                        <span className="font-extrabold text-xs">
                          {isEn ? `${score}% Match` : `Khớp ${score}%`}
                        </span>
                      </div>
                    )}

                    {/* Location & Contact info */}
                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{cand.city || (isEn ? 'Vietnam' : 'Việt Nam')}</span>
                      </div>
                      <div className="flex items-center gap-1 min-w-0">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{cand.email}</span>
                      </div>
                    </div>

                    {/* Bio Snippet */}
                    {cand.bio && (
                      <div className="bg-slate-50/80 dark:bg-slate-800/40 px-3 py-2 rounded-xl">
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          "{cand.bio}"
                        </p>
                      </div>
                    )}

                    {/* Skills list */}
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {isEn ? 'Key Skills' : 'Kỹ năng nổi bật'}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {cand.skills && cand.skills.length > 0 ? (
                          cand.skills.slice(0, 6).map((sk) => {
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
                                className={`text-[11px] px-2 py-0.5 rounded-lg border font-medium ${
                                  isFilterMatched
                                    ? 'bg-emerald-600 text-white border-emerald-600 font-semibold'
                                    : isMatched
                                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 font-semibold'
                                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                {sk.name}
                                {sk.yearsExperience ? ` · ${sk.yearsExperience}${isEn ? 'y' : 'n'}` : ''}
                              </span>
                            );
                          })
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            {isEn ? 'No skills specified' : 'Chưa cập nhật kỹ năng'}
                          </span>
                        )}
                        {cand.skills && cand.skills.length > 6 && (
                          <span className="text-[11px] px-1.5 py-0.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-slate-400">
                            +{cand.skills.length - 6}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="pt-3.5 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {cand.skills?.length || 0} {isEn ? 'skills' : 'kỹ năng'}
                    </span>
                    <button
                      onClick={() => openInviteModal(cand)}
                      disabled={isInvited}
                      className={`text-xs font-bold py-2 px-3.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                        isInvited
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-200 dark:border-slate-700'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-soft-xs'
                      }`}
                    >
                      {isInvited ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          {isEn ? 'Invited' : 'Đã gửi lời mời'}
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          {isEn ? 'Invite Candidate' : 'Mời ứng tuyển'}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Invitation Modal */}
      {inviteModalOpen && invitingCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInviteModalOpen(false);
          }}
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 max-w-lg w-full shadow-2xl space-y-5 animate-scale-in">
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Send className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  {isEn ? 'Invite Candidate to Apply' : 'Mời ứng viên nộp hồ sơ'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {isEn
                    ? `Sending personal invitation to ${invitingCandidate.fullName}`
                    : `Gửi thông báo & lời mời trực tiếp tới ${invitingCandidate.fullName}`}
                </p>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close modal' : 'Đóng hộp thoại'}
                onClick={() => setInviteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Target Job Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isEn ? 'Target Job Position' : 'Vị trí công việc mời ứng tuyển'}{' '}
                <span className="text-rose-500">*</span>
              </label>
              <select
                value={inviteJobId ?? ''}
                onChange={(e) => {
                  const newJobId = Number(e.target.value);
                  setInviteJobId(newJobId);
                  const jTitle = myJobs.find((j) => j.id === newJobId)?.title || (isEn ? 'our open position' : 'vị trí tại công ty');
                  setCustomMessage(buildInviteTemplate(invitingCandidate.fullName, jTitle));
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-900 dark:text-white font-medium"
              >
                {myJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} {j.locationCity ? `(${j.locationCity})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Invitation Message */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isEn ? 'Invitation Message' : 'Nội dung thư mời cá nhân hóa'}
              </label>
              <textarea
                rows={5}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-900 dark:text-white resize-none"
              />
            </div>

            {inviteError && <ErrorBox message={inviteError} />}

            {inviteSuccessMsg && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{inviteSuccessMsg}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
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
                    <Send className="w-3.5 h-3.5" />
                    {isEn ? 'Send Invitation' : 'Gửi lời mời'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
