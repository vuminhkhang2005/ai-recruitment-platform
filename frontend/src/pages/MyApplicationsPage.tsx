import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, ChevronDown, ChevronUp, Calendar, MessageSquare, Search, Video, Building, ExternalLink, X } from 'lucide-react';
import { applicationApi, interviewApi } from '../lib/api';
import type { Application, InterviewDto } from '../lib/types';
import { getStageLabels, STAGE_STYLES, WITHDRAWABLE_STAGES, formatDate, formatDateTime, formatSalary } from '../lib/format';
import { useMyApplications } from '../context/MyApplicationsContext';
import { useToast } from '../context/ToastContext';
import { CompanyAvatar, ConfirmDialog, EmptyState, ErrorBox, PageLoader, btnPrimary, btnSecondary, inputCls } from '../components/ui/primitives';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';

const PENDING_STAGES = ['APPLIED', 'SCREENING'];
const CLOSED_STAGES = ['HIRED', 'REJECTED', 'WITHDRAWN'];

export const StageBadge: React.FC<{ stage: string }> = ({ stage }) => {
  const { language } = useLanguage();
  const stageLabels = getStageLabels(language === 'en' ? 'en' : 'vi');
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-md ${STAGE_STYLES[stage] ?? 'bg-slate-100 text-slate-700'}`}>
      {stageLabels[stage] ?? stage}
    </span>
  );
};

export const ApplicationProgressTracker: React.FC<{ stage: string }> = ({ stage }) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const candidateStages = isVi
    ? [
        { key: 'APPLIED', label: '1. Đã nộp', short: 'Đã nộp' },
        { key: 'SCREENING', label: '2. Sàng lọc', short: 'Sàng lọc' },
        { key: 'INTERVIEW', label: '3. Phỏng vấn', short: 'PV' },
        { key: 'OFFERED', label: '4. Đề nghị', short: 'Offer' },
        { key: 'HIRED', label: '5. Đã tuyển', short: 'Tuyển' },
      ]
    : [
        { key: 'APPLIED', label: '1. Applied', short: 'Applied' },
        { key: 'SCREENING', label: '2. Screening', short: 'Screen' },
        { key: 'INTERVIEW', label: '3. Interview', short: 'Interview' },
        { key: 'OFFERED', label: '4. Offered', short: 'Offer' },
        { key: 'HIRED', label: '5. Hired', short: 'Hired' },
      ];
  const isRejected = stage === 'REJECTED';
  const isWithdrawn = stage === 'WITHDRAWN';
  const currentIndex = candidateStages.findIndex((s) => s.key === stage);
  const activeIndex = currentIndex >= 0 ? currentIndex : 0;

  return (
    <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800" aria-label={isVi ? 'Tiến độ hồ sơ' : 'Application progress'}>
      <div className="relative">
        {/* Track Line aligned between first and last column centers */}
        <div className="absolute top-3 left-[10%] right-[10%] h-1 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 rounded-full overflow-hidden">
          <div
            className={`h-full transition-[width] duration-300 rounded-full ${
              isRejected ? 'bg-rose-600' : 'bg-emerald-600'
            }`}
            style={{
              width: isWithdrawn
                ? '0%'
                : isRejected
                  ? `${Math.max(10, (activeIndex / (candidateStages.length - 1)) * 100)}%`
                  : `${(activeIndex / (candidateStages.length - 1)) * 100}%`,
            }}
          />
        </div>

        {/* 5-Column Responsive Nodes — zero horizontal clipping on 390px phones */}
        <div className="relative grid grid-cols-5 gap-1">
          {candidateStages.map((s, idx) => {
            const isCompleted = !isRejected && !isWithdrawn && idx < activeIndex;
            const isCurrent = !isRejected && !isWithdrawn && idx === activeIndex;
            return (
              <div key={s.key} className="flex flex-col items-center text-center min-w-0">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium z-10 ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                        ? 'bg-emerald-600 text-white ring-4 ring-emerald-600/20'
                        : isRejected && idx === activeIndex
                          ? 'bg-rose-600 text-white ring-4 ring-rose-600/20'
                          : 'bg-white dark:bg-[#1C1B19] border border-slate-300 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  {isCompleted ? '✓' : isRejected && idx === activeIndex ? '✕' : idx + 1}
                </div>
                <span
                  className={`mt-1.5 text-[11px] sm:text-xs leading-tight truncate max-w-full ${
                    isCurrent
                      ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                      : isCompleted
                        ? 'text-slate-700 dark:text-slate-300 font-medium'
                        : isRejected && idx === activeIndex
                          ? 'text-rose-700 dark:text-rose-400 font-medium'
                          : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <span className="sm:hidden">{s.short}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const ApplicationRow: React.FC<{ app: Application; onWithdrawn: () => void }> = ({ app, onWithdrawn }) => {
  const toast = useToast();
  const { language } = useLanguage();
  const lang: 'vi' | 'en' = language === 'en' ? 'en' : 'vi';
  const isVi = lang === 'vi';
  const stageLabels = getStageLabels(lang);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmWithdrawOpen, setConfirmWithdrawOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [interviews, setInterviews] = useState<InterviewDto[]>([]);
  const canWithdraw = WITHDRAWABLE_STAGES.includes(app.currentStage);
  const jobClosed = app.jobStatus !== 'PUBLISHED';

  useEffect(() => {
    if (app.currentStage === 'INTERVIEW') {
      interviewApi
        .listForApplication(app.id)
        .then(setInterviews)
        .catch(() => {});
    }
  }, [app.id, app.currentStage]);

  const confirmWithdraw = async () => {
    setBusy(true);
    setError(null);
    try {
      await applicationApi.withdraw(app.id);
      setConfirmWithdrawOpen(false);
      toast(isVi ? 'Đã rút hồ sơ' : 'Application withdrawn');
      onWithdrawn();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const timeline = [...(app.history ?? [])].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const interviewStatusLabel = (status: string) => {
    const map: Record<string, [string, string]> = {
      SCHEDULED: ['Đã lên lịch', 'Scheduled'],
      COMPLETED: ['Hoàn thành', 'Completed'],
      CANCELLED: ['Đã hủy', 'Cancelled'],
      RESCHEDULED: ['Đã dời lịch', 'Rescheduled'],
      NO_SHOW: ['Vắng mặt', 'No show'],
    };
    const pair = map[status];
    return pair ? (isVi ? pair[0] : pair[1]) : status;
  };

  return (
    <li className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-soft-sm transition-[border-color,box-shadow] duration-150" data-testid="application-row">
      <div className="p-5 sm:p-6 flex gap-4">
        <CompanyAvatar name={app.companyName} logoUrl={app.companyLogo} />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <Link to={`/jobs/${app.jobId}`} className="font-semibold text-base text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
                {app.jobTitle}
              </Link>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{app.companyName}</p>
            </div>
            <StageBadge stage={app.currentStage} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>{isVi ? `Nộp ngày ${formatDate(app.appliedAt, 'vi')}` : `Applied on ${formatDate(app.appliedAt, 'en')}`}</span>
            {app.jobSalary && (
              <>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400 font-medium">{formatSalary(app.jobSalary, lang)}</span>
              </>
            )}
            {app.cvTitle && (
              <>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                <span>CV: {app.cvTitle}</span>
              </>
            )}
            {jobClosed && (
              <>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                <span className="text-slate-400 dark:text-slate-500">{isVi ? 'Tin đã đóng' : 'Position closed'}</span>
              </>
            )}
          </div>
          <ApplicationProgressTracker stage={app.currentStage} />
          {interviews.length > 0 && (
            <div className="mt-3.5 p-3.5 rounded-xl bg-[#F3FAF6] dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-800/70 text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5] shrink-0" />
                  {isVi
                    ? `Lịch phỏng vấn · Vòng ${interviews[0].roundNumber} (${interviews[0].title || 'Phỏng vấn'})`
                    : `Interview · Round ${interviews[0].roundNumber} (${interviews[0].title || 'Interview'})`}
                </span>
                <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-emerald-100/90 dark:bg-emerald-900/70 text-emerald-900 dark:text-emerald-100 whitespace-nowrap">
                  {interviewStatusLabel(interviews[0].status)}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-700 dark:text-slate-300">
                <span className="flex items-center gap-1 tabular-nums">
                  <strong className="font-medium">{isVi ? 'Thời gian:' : 'Time:'}</strong> {formatDateTime(interviews[0].scheduledStart, lang)}
                </span>
                <span className="flex items-center gap-1">
                  {interviews[0].format === 'ONLINE' ? (
                    <Video className="w-3.5 h-3.5 text-emerald-600 stroke-[1.5]" />
                  ) : (
                    <Building className="w-3.5 h-3.5 text-teal-600 stroke-[1.5]" />
                  )}
                  <strong className="font-medium">{interviews[0].format === 'ONLINE' ? (isVi ? 'Trực tuyến' : 'Online') : isVi ? 'Trực tiếp' : 'In-person'}:</strong>{' '}
                  {interviews[0].location ? (
                    interviews[0].location.startsWith('http') ? (
                      <a
                        href={interviews[0].location}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline inline-flex items-center gap-0.5"
                      >
                        {isVi ? 'Vào phòng họp' : 'Join meeting'} <ExternalLink className="w-3 h-3 stroke-[1.5]" />
                      </a>
                    ) : (
                      interviews[0].location
                    )
                  ) : isVi ? (
                    'Sẽ thông báo qua email'
                  ) : (
                    'To be sent via email'
                  )}
                </span>
              </div>
              {interviews[0].notesToCandidate && (
                <p className="text-slate-600 dark:text-slate-400 italic">
                  "{interviews[0].notesToCandidate}"
                </p>
              )}
            </div>
          )}
          {app.currentStage === 'REJECTED' && app.rejectionReason && (
            <p className="mt-3.5 text-sm text-slate-700 dark:text-slate-300 bg-[#FAF9F5] dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 leading-relaxed">
              <span className="font-medium text-slate-900 dark:text-slate-100">{isVi ? 'Phản hồi từ nhà tuyển dụng: ' : 'Employer feedback: '}</span>
              {app.rejectionReason}
            </p>
          )}
          {error && (
            <div className="mt-2">
              <ErrorBox message={error} />
            </div>
          )}
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2.5 flex-wrap">
            <Link
              to={`/messages?applicationId=${app.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/60 transition-colors duration-150"
            >
              <MessageSquare className="w-3.5 h-3.5 stroke-[1.6]" />
              <span>{isVi ? 'Nhắn tin nhà tuyển dụng' : 'Message employer'}</span>
            </Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-600 transition-colors duration-150 cursor-pointer"
              aria-expanded={open}
            >
              <span>{isVi ? 'Lịch sử hồ sơ' : 'Application history'}</span>
              {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {canWithdraw && (
              <button
                type="button"
                onClick={() => setConfirmWithdrawOpen(true)}
                disabled={busy}
                className="ml-auto text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline disabled:opacity-50 cursor-pointer"
              >
                {busy ? (isVi ? 'Đang rút…' : 'Withdrawing…') : isVi ? 'Rút hồ sơ' : 'Withdraw'}
              </button>
            )}
          </div>
          {open && (
            <ol className="mt-4 space-y-0" data-testid="application-timeline">
              {timeline.length === 0 ? (
                <li className="text-sm text-slate-500 dark:text-slate-400">
                  {isVi ? 'Đã nộp hồ sơ' : 'Application submitted'} · {formatDateTime(app.appliedAt, lang)}
                </li>
              ) : (
                timeline.map((h, i) => {
                  const isLast = i === timeline.length - 1;
                  const stageDot =
                    h.toStage === 'REJECTED'
                      ? 'bg-rose-500 dark:bg-rose-400'
                      : h.toStage === 'WITHDRAWN'
                        ? 'bg-slate-400 dark:bg-slate-500'
                        : h.toStage === 'INTERVIEW'
                          ? 'bg-sky-500 dark:bg-sky-400'
                          : h.toStage === 'SCREENING'
                            ? 'bg-amber-500 dark:bg-amber-400'
                            : 'bg-emerald-600 dark:bg-emerald-400';
                  return (
                    <li key={i} className={`relative pl-6 ${isLast ? '' : 'pb-4'}`}>
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className="absolute left-[5px] top-3.5 bottom-0 w-px bg-slate-200 dark:bg-slate-700/80"
                        />
                      )}
                      <span
                        className={`absolute left-0 top-1.5 w-[11px] h-[11px] rounded-full ring-4 ring-white dark:ring-[#1C1B19] ${stageDot}`}
                      />
                      <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
                        {h.fromStage ? (
                          <>
                            {isVi ? 'Chuyển sang ' : 'Moved to '}
                            <span className="font-semibold">{stageLabels[h.toStage] ?? h.toStage}</span>
                          </>
                        ) : isVi ? (
                          'Đã nộp hồ sơ'
                        ) : (
                          'Application submitted'
                        )}
                      </p>
                      {h.note && h.fromStage && (
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{h.note}</p>
                      )}
                      <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                        {formatDateTime(h.createdAt, lang)}
                      </p>
                    </li>
                  );
                })
              )}
            </ol>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={confirmWithdrawOpen}
        title={isVi ? 'Rút hồ sơ ứng tuyển?' : 'Withdraw application?'}
        message={
          isVi
            ? `Bạn có muốn rút hồ sơ khỏi vị trí "${app.jobTitle}"? Bạn vẫn có thể nộp lại sau nếu tin tuyển dụng còn mở.`
            : `Withdraw your application for "${app.jobTitle}"? You can still re-apply later if the role remains open.`
        }
        confirmLabel={isVi ? 'Rút hồ sơ' : 'Withdraw'}
        danger
        busy={busy}
        onConfirm={confirmWithdraw}
        onCancel={() => setConfirmWithdrawOpen(false)}
      />
    </li>
  );
};

export const MyApplicationsPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Việc đã ứng tuyển' : 'My Applications');
  const { applications, loading, refresh } = useMyApplications();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [loadedOnce, setLoadedOnce] = useState(false);

  // Mutually exclusive stage tabs so individual counts always sum cleanly to Total (F20)
  const filters = isVi
    ? [
        { key: 'all', label: 'Tất cả' },
        { key: 'pending', label: 'Chờ duyệt' },
        { key: 'INTERVIEW', label: 'Phỏng vấn' },
        { key: 'OFFERED', label: 'Đề nghị' },
        { key: 'closed', label: 'Đã kết thúc' },
      ]
    : [
        { key: 'all', label: 'All' },
        { key: 'pending', label: 'Under review' },
        { key: 'INTERVIEW', label: 'Interview' },
        { key: 'OFFERED', label: 'Offered' },
        { key: 'closed', label: 'Closed' },
      ];

  React.useEffect(() => {
    void refresh().then(() => setLoadedOnce(true));
  }, [refresh]);

  const counts = useMemo(() => {
    const pending = applications.filter((a) => PENDING_STAGES.includes(a.currentStage)).length;
    const interview = applications.filter((a) => a.currentStage === 'INTERVIEW').length;
    const offered = applications.filter((a) => a.currentStage === 'OFFERED').length;
    const hired = applications.filter((a) => a.currentStage === 'HIRED').length;
    const closed = applications.filter((a) => CLOSED_STAGES.includes(a.currentStage)).length;
    return { total: applications.length, pending, interview, offered, hired, closed };
  }, [applications]);

  const list = useMemo(() => {
    const sorted = [...applications].sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime());
    const byStage =
      filter === 'all'
        ? sorted
        : filter === 'pending'
          ? sorted.filter((a) => PENDING_STAGES.includes(a.currentStage))
          : filter === 'closed'
            ? sorted.filter((a) => CLOSED_STAGES.includes(a.currentStage))
            : sorted.filter((a) => a.currentStage === filter);
    const q = query.trim().toLowerCase();
    if (!q) return byStage;
    return byStage.filter(
      (a) =>
        (a.jobTitle || '').toLowerCase().includes(q) ||
        (a.companyName || '').toLowerCase().includes(q)
    );
  }, [applications, filter, query]);

  if (!loadedOnce && loading) return <PageLoader />;

  const kpiLedger = [
    { key: 'all', value: counts.total, label: isVi ? 'Tổng hồ sơ đã nộp' : 'Total submitted' },
    { key: 'pending', value: counts.pending, label: isVi ? 'Đang chờ duyệt' : 'Under review' },
    { key: 'INTERVIEW', value: counts.interview, label: isVi ? 'Đang phỏng vấn' : 'Interviews', accent: true },
    { key: 'OFFERED', value: counts.offered + counts.hired, label: isVi ? 'Đề nghị & Đã tuyển' : 'Offers & hired' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-slate-50">
            {isVi ? 'Việc đã ứng tuyển' : 'My applications'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isVi
              ? 'Theo dõi minh bạch tiến trình 5 vòng, lịch phỏng vấn và trao đổi trực tiếp với nhà tuyển dụng.'
              : 'Track your 5-stage progress, interview schedules, and direct recruiter messages in one place.'}
          </p>
        </div>
        <Link to="/jobs" className={btnSecondary}>
          <span>{isVi ? 'Tìm thêm việc làm' : 'Browse open jobs'}</span>
          <ArrowRight className="w-4 h-4 stroke-[1.6]" />
        </Link>
      </div>

      {/* Flush Hairline Pipeline Ledger Strip */}
      {applications.length > 0 && (
        <div className="mt-6 bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-soft-xs grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800 [&>*:nth-child(even)]:border-l [&>*:nth-child(even)]:border-slate-200/80 [&>*:nth-child(even)]:dark:border-slate-800">
          {kpiLedger.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`px-5 py-4 text-left transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/25'
                    : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                }`}
              >
                <span
                  className={`block font-mono text-2xl font-semibold tabular-nums ${
                    item.accent
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-900 dark:text-slate-50'
                  }`}
                >
                  {item.value}
                </span>
                <span className="block mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Stage Filter Tabs + Instant Search */}
      <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-2 md:pb-0">
        <div className="flex gap-1 overflow-x-auto">
          {filters.map((f) => {
            const count =
              f.key === 'all'
                ? counts.total
                : f.key === 'pending'
                  ? counts.pending
                  : f.key === 'closed'
                    ? counts.closed
                    : applications.filter((a) => a.currentStage === f.key).length;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`px-3.5 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px tabular-nums transition-colors duration-150 cursor-pointer ${
                  filter === f.key
                    ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 dark:border-emerald-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}
        </div>
        {applications.length > 0 && (
          <div className="relative w-full md:w-64 md:mb-1.5">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              data-testid="applications-search-input"
              aria-label={isVi ? 'Tìm hồ sơ ứng tuyển' : 'Search applications'}
              placeholder={isVi ? 'Tìm vị trí, công ty...' : 'Search role or company...'}
              className={`${inputCls} !py-1.5 pl-8 pr-7 text-xs`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={isVi ? 'Xóa tìm kiếm' : 'Clear search'}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-5">
        {list.length === 0 ? (
          applications.length === 0 ? (
            <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-soft-sm grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5 relative min-h-[200px] md:min-h-[240px] bg-slate-100 dark:bg-slate-800">
                <img
                  src="/images/employer-interview-lounge.webp"
                  alt=""
                  aria-hidden="true"
                  width={1344}
                  height={756}
                  className="w-full h-full object-cover object-center dark:brightness-[0.82] dark:contrast-[1.04]"
                />
              </div>
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Briefcase className="w-4 h-4 stroke-[1.6]" />
                  <span>{isVi ? 'Hành trình ứng tuyển' : 'Application tracker'}</span>
                </div>
                <h2 className="mt-3 font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-slate-900 dark:text-slate-50">
                  {isVi ? 'Bạn chưa ứng tuyển công việc nào' : 'You haven’t applied to any roles yet'}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-md">
                  {isVi
                    ? 'Khám phá việc làm đa ngành, đối chiếu mức độ phù hợp CV–JD và theo dõi phản hồi trực tiếp từ nhà tuyển dụng tại đây.'
                    : 'Explore verified openings, check your CV–JD match score, and track every interview update right here.'}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/jobs" className={btnPrimary}>
                    <span>{isVi ? 'Tìm việc làm ngay' : 'Browse open jobs'}</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.6]" />
                  </Link>
                  <Link to="/cv-builder" className={btnSecondary}>
                    {isVi ? 'Chuẩn bị CV A4' : 'Prepare A4 CV'}
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              title={
                query.trim()
                  ? isVi
                    ? `Không tìm thấy hồ sơ khớp "${query.trim()}"`
                    : `No applications matching "${query.trim()}"`
                  : isVi
                    ? 'Không có hồ sơ ở trạng thái này'
                    : 'No applications in this status'
              }
              action={
                query.trim() ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    {isVi ? 'Xóa bộ lọc tìm kiếm' : 'Clear search'}
                  </button>
                ) : undefined
              }
            />
          )
        ) : (
          <ul className="space-y-3.5">
            {list.map((a) => (
              <ApplicationRow key={a.id} app={a} onWithdrawn={() => void refresh()} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
