import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Calendar, MessageSquare, Video, Building, ExternalLink } from 'lucide-react';
import { applicationApi, interviewApi } from '../lib/api';
import type { Application, InterviewDto } from '../lib/types';
import { getStageLabels, STAGE_STYLES, WITHDRAWABLE_STAGES, formatDate, formatDateTime, formatSalary } from '../lib/format';
import { useMyApplications } from '../context/MyApplicationsContext';
import { useToast } from '../context/ToastContext';
import { CompanyAvatar, ConfirmDialog, EmptyState, ErrorBox, PageLoader } from '../components/ui/primitives';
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
        { key: 'APPLIED', label: '1. Đã nộp' },
        { key: 'SCREENING', label: '2. Sàng lọc' },
        { key: 'INTERVIEW', label: '3. Phỏng vấn' },
        { key: 'OFFERED', label: '4. Đề nghị' },
        { key: 'HIRED', label: '5. Đã tuyển' },
      ]
    : [
        { key: 'APPLIED', label: '1. Applied' },
        { key: 'SCREENING', label: '2. Screening' },
        { key: 'INTERVIEW', label: '3. Interview' },
        { key: 'OFFERED', label: '4. Offered' },
        { key: 'HIRED', label: '5. Hired' },
      ];
  const isRejected = stage === 'REJECTED';
  const isWithdrawn = stage === 'WITHDRAWN';
  const currentIndex = candidateStages.findIndex((s) => s.key === stage);
  const activeIndex = currentIndex >= 0 ? currentIndex : 0;

  return (
    <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 overflow-x-auto pb-1" aria-label={isVi ? 'Tiến độ hồ sơ' : 'Application progress'}>
      <div className="relative min-w-[330px]">
        {/* Track Line */}
        <div className="absolute top-3 left-3 right-3 h-1 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 rounded-full overflow-hidden">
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

        {/* Nodes */}
        <div className="relative flex justify-between items-start">
          {candidateStages.map((s, idx) => {
            const isCompleted = !isRejected && !isWithdrawn && idx < activeIndex;
            const isCurrent = !isRejected && !isWithdrawn && idx === activeIndex;
            return (
              <div key={s.key} className="flex flex-col items-center">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium z-10 ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                        ? 'bg-emerald-600 text-white ring-4 ring-emerald-600/20'
                        : isRejected && idx === activeIndex
                          ? 'bg-rose-600 text-white ring-4 ring-rose-600/20'
                          : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  {isCompleted ? '✓' : isRejected && idx === activeIndex ? '✕' : idx + 1}
                </div>
                <span
                  className={`mt-1.5 text-xs whitespace-nowrap ${
                    isCurrent
                      ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                      : isCompleted
                        ? 'text-slate-700 dark:text-slate-300 font-medium'
                        : isRejected && idx === activeIndex
                          ? 'text-rose-700 dark:text-rose-400 font-medium'
                          : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {s.label}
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
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>{isVi ? `Nộp ngày ${formatDate(app.appliedAt, 'vi')}` : `Applied on ${formatDate(app.appliedAt, 'en')}`}</span>
            {app.jobSalary && <span className="font-mono text-emerald-700 dark:text-emerald-400 font-medium">{formatSalary(app.jobSalary, lang)}</span>}
            {app.cvTitle && <span>CV: {app.cvTitle}</span>}
            {jobClosed && <span className="text-slate-400 dark:text-slate-500">{isVi ? 'Tin đã đóng' : 'Position closed'}</span>}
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
          <div className="mt-3 flex items-center gap-4 flex-wrap">
            <Link
              to={`/messages?applicationId=${app.id}`}
              className="text-sm font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5 hover:underline"
            >
              <MessageSquare className="w-4 h-4 stroke-[1.5]" /> {isVi ? 'Nhắn tin nhà tuyển dụng' : 'Message employer'}
            </Link>
            <button onClick={() => setOpen((o) => !o)} className="text-sm font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 hover:text-emerald-700 cursor-pointer" aria-expanded={open}>
              {isVi ? 'Lịch sử hồ sơ' : 'Application history'} {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {canWithdraw && (
              <button onClick={() => setConfirmWithdrawOpen(true)} disabled={busy} className="text-sm font-medium text-rose-600 dark:text-rose-400 hover:underline disabled:opacity-50 cursor-pointer">
                {busy ? (isVi ? 'Đang rút…' : 'Withdrawing…') : isVi ? 'Rút hồ sơ' : 'Withdraw'}
              </button>
            )}
          </div>
          {open && (
            <ol className="mt-4 border-l-2 border-emerald-200 dark:border-emerald-900 pl-4 space-y-3" data-testid="application-timeline">
              {timeline.length === 0 ? (
                <li className="text-sm text-slate-500">
                  {isVi ? 'Đã nộp hồ sơ' : 'Application submitted'} · {formatDateTime(app.appliedAt, lang)}
                </li>
              ) : (
                timeline.map((h, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[22px] top-1 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900" />
                    <p className="text-sm text-slate-800 dark:text-slate-200">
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
                    {h.note && h.fromStage && <p className="text-xs text-slate-600 dark:text-slate-400">{h.note}</p>}
                    <p className="text-xs text-slate-400">{formatDateTime(h.createdAt, lang)}</p>
                  </li>
                ))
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

  const list = useMemo(() => {
    const sorted = [...applications].sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime());
    if (filter === 'all') return sorted;
    if (filter === 'pending') return sorted.filter((a) => PENDING_STAGES.includes(a.currentStage));
    if (filter === 'closed') return sorted.filter((a) => CLOSED_STAGES.includes(a.currentStage));
    return sorted.filter((a) => a.currentStage === filter);
  }, [applications, filter]);

  if (!loadedOnce && loading) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-slate-50">
        {isVi ? 'Việc đã ứng tuyển' : 'My Applications'}
      </h1>
      <div className="mt-4 flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800">
        {filters.map((f) => {
          const count =
            f.key === 'all'
              ? applications.length
              : f.key === 'pending'
                ? applications.filter((a) => PENDING_STAGES.includes(a.currentStage)).length
                : f.key === 'closed'
                  ? applications.filter((a) => CLOSED_STAGES.includes(a.currentStage)).length
                  : applications.filter((a) => a.currentStage === f.key).length;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px tabular-nums cursor-pointer ${
                filter === f.key
                  ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 dark:border-emerald-400'
                  : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-emerald-700'
              }`}
            >
              {f.label} ({count})
            </button>
          );
        })}
      </div>
      <div className="mt-5">
        {list.length === 0 ? (
          <EmptyState
            title={
              applications.length === 0
                ? isVi
                  ? 'Bạn chưa ứng tuyển công việc nào'
                  : 'You have not applied to any jobs yet'
                : isVi
                  ? 'Không có hồ sơ ở trạng thái này'
                  : 'No applications in this status'
            }
            action={
              applications.length === 0 ? (
                <Link to="/jobs" className="text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                  {isVi ? 'Tìm việc làm' : 'Browse Jobs'}
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ul className="space-y-3">
            {list.map((a) => (
              <ApplicationRow key={a.id} app={a} onWithdrawn={() => void refresh()} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
