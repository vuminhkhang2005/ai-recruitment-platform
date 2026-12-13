import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Video, MapPin, Users, ArrowUpRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { interviewApi } from '../../lib/api';
import type { InterviewDto } from '../../lib/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatDateTime } from '../../lib/format';
import { usePageTitle } from '../../lib/usePageTitle';
import { ErrorBox } from '../../components/ui/primitives';

export const InterviewsAgendaPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Lịch phỏng vấn sắp tới' : 'Upcoming Interviews');

  const [interviews, setInterviews] = useState<InterviewDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    interviewApi
      .upcoming()
      .then(setInterviews)
      .catch((e: Error) => {
        setInterviews([]);
        setError(e.message || (isVi ? 'Không thể tải lịch phỏng vấn.' : 'Failed to load upcoming interviews.'));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    interviewApi
      .upcoming()
      .then((list) => {
        if (active) setInterviews(list);
      })
      .catch((e: Error) => {
        if (active) {
          setInterviews([]);
          setError(e.message || (isVi ? 'Không thể tải lịch phỏng vấn.' : 'Failed to load upcoming interviews.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isVi]);

  const isSafeUrl = (v?: string | null) => Boolean(v && /^https?:\/\//i.test(v.trim()));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Calendar className="w-5 h-5" />
          </span>
          {isVi ? 'Lịch phỏng vấn sắp tới' : 'Upcoming Interviews'}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5">
          {isVi
            ? 'Theo dõi danh sách các buổi phỏng vấn được phân công cho bạn hoặc trong công ty'
            : 'Track upcoming interview rounds assigned to you or across your company'}
        </p>
      </div>

      {error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-slate-200/70 dark:bg-slate-800 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : interviews.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/95 rounded-2xl p-12 text-center border border-slate-200/85 dark:border-slate-800 shadow-soft-sm">
          <Calendar className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-1">
            {isVi ? 'Chưa có lịch phỏng vấn sắp tới' : 'No upcoming interviews'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isVi
              ? 'Khi ứng viên bước vào vòng phỏng vấn và được lên lịch, thông tin sẽ hiển thị tại đây.'
              : 'Scheduled rounds will appear here when candidates advance to interview.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900/95 rounded-2xl p-6 shadow-soft-sm border border-slate-200/85 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-emerald-400/70 hover:shadow-card-hover transition-colors"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60 tabular-nums">
                    {isVi ? `Vòng ${item.roundNumber}` : `Round ${item.roundNumber}`}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {item.format === 'ONLINE'
                      ? isVi ? 'Phỏng vấn Trực tuyến' : 'Online Interview'
                      : isVi ? 'Phỏng vấn Trực tiếp' : 'In-person Interview'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-y-1.5 gap-x-5 text-sm text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>{formatDateTime(item.scheduledStart, language)}</span>
                  </div>

                  {item.location && (
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 min-w-0">
                      {item.format === 'ONLINE' ? <Video className="w-4 h-4 text-sky-500 shrink-0" /> : <MapPin className="w-4 h-4 text-rose-500 shrink-0" />}
                      {isSafeUrl(item.location) ? (
                        <a
                          href={item.location}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline truncate max-w-xs font-medium"
                        >
                          <span className="truncate">{item.location}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="truncate max-w-xs">{item.location}</span>
                      )}
                    </div>
                  )}

                  {item.panelists && item.panelists.length > 0 && (
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <Users className="w-4 h-4 shrink-0" />
                      <span>{item.panelists.map((p) => p.fullName).join(', ')}</span>
                    </div>
                  )}
                </div>

                {item.notesToCandidate && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    "{item.notesToCandidate}"
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 self-end md:self-center shrink-0">
                <Link
                  to={`/employer/applicants?id=${item.applicationId}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-soft-xs transition-colors whitespace-nowrap"
                >
                  <span>{isVi ? 'Xem hồ sơ & Chấm điểm' : 'View Profile & Scorecard'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
