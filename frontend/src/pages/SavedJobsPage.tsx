import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Trash2 } from 'lucide-react';
import { useSavedJobs } from '../lib/savedJobs';
import { useMyApplications } from '../context/MyApplicationsContext';
import { jobApi } from '../lib/api';
import type { Job } from '../lib/types';
import { daysLeft, formatDate, formatSalary, getCityLabel } from '../lib/format';
import { CompanyAvatar, btnPrimary, btnSecondary } from '../components/ui/primitives';
import { JobCard } from '../components/jobs/JobCard';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';

export const SavedJobsPage: React.FC = () => {
  const { language } = useLanguage();
  const vi = language !== 'en';
  usePageTitle(vi ? 'Việc đã lưu' : 'Saved jobs');
  const { saved, remove } = useSavedJobs();
  const { appliedJobIds } = useMyApplications();
  const [suggested, setSuggested] = useState<Job[]>([]);

  useEffect(() => {
    if (saved.length > 0) return;
    let active = true;
    jobApi
      .featured()
      .then((list) => {
        if (active && Array.isArray(list)) setSuggested(list.slice(0, 3));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [saved.length]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-slate-200/90 dark:border-slate-800">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-slate-50">
            {vi ? 'Việc đã lưu' : 'Saved jobs'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
            <span className="font-mono font-medium text-slate-700 dark:text-slate-200">{saved.length}</span>
            {vi ? ' vị trí trong danh sách theo dõi' : saved.length === 1 ? ' saved role' : ' saved roles'}
          </p>
        </div>
        <Link to="/jobs" className={btnSecondary}>
          <span>{vi ? 'Khám phá thêm việc làm' : 'Browse all jobs'}</span>
          <ArrowRight className="w-4 h-4 stroke-[1.6]" />
        </Link>
      </div>

      <div className="mt-7">
        {saved.length === 0 ? (
          <div className="space-y-10">
            {/* Editorial Architectural Empty State */}
            <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-soft-sm grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5 relative min-h-[200px] md:min-h-[250px] bg-slate-100 dark:bg-slate-800">
                <img
                  src="/images/employer-interview-lounge.webp"
                  alt=""
                  aria-hidden="true"
                  width={1344}
                  height={756}
                  className="w-full h-full object-cover object-center dark:brightness-[0.82] dark:contrast-[1.04]"
                />
              </div>
              <div className="md:col-span-7 p-6 sm:p-8 lg:p-9 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Bookmark className="w-4 h-4 stroke-[1.6]" />
                  <span>{vi ? 'Danh sách theo dõi cá nhân' : 'Personal shortlist'}</span>
                </div>
                <h2 className="mt-3 font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-slate-900 dark:text-slate-50 leading-snug">
                  {vi ? 'Bạn chưa lưu vị trí nào' : 'Your shortlist is currently empty'}
                </h2>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg">
                  {vi
                    ? 'Nhấn biểu tượng lưu trên bất kỳ tin tuyển dụng nào để so sánh mức lương, đối chiếu điểm khớp CV–JD và theo dõi hạn nộp hồ sơ tại đây.'
                    : 'Bookmark roles while browsing to compare salary bands, check CV–JD compatibility, and keep track of upcoming application deadlines here.'}
                </p>
                <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <Link to="/jobs" className={`${btnPrimary} w-full sm:w-auto justify-center`}>
                    <span>{vi ? 'Tìm việc làm phù hợp' : 'Explore open roles'}</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.6]" />
                  </Link>
                  <Link to="/companies" className={`${btnSecondary} w-full sm:w-auto justify-center`}>
                    {vi ? 'Xem doanh nghiệp' : 'Browse employers'}
                  </Link>
                </div>
              </div>
            </div>

            {/* Live Featured Suggestions so candidates can bookmark immediately */}
            {suggested.length > 0 && (
              <section aria-labelledby="saved-suggestions-heading">
                <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
                  <div>
                    <h2
                      id="saved-suggestions-heading"
                      className="font-editorial text-2xl font-normal tracking-tight text-slate-900 dark:text-slate-50"
                    >
                      {vi ? 'Vị trí nổi bật bạn có thể lưu nhanh' : 'Featured openings worth bookmarking'}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {vi
                        ? 'Bấm biểu tượng đánh dấu ở góc phải mỗi tin để thêm vào danh sách theo dõi.'
                        : 'Click the bookmark icon on any role below to save it immediately.'}
                    </p>
                  </div>
                  <Link
                    to="/jobs"
                    className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <span>{vi ? 'Xem tất cả' : 'View all'}</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.6]" />
                  </Link>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {suggested.map((job) => (
                    <JobCard key={job.id} job={job} applied={appliedJobIds.has(job.id)} />
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <ul className="space-y-3">
            {saved.map((s) => {
              const left = daysLeft(s.deadline);
              const expired = left !== null && left < 0;
              return (
                <li
                  key={s.id}
                  className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-start gap-4 shadow-soft-xs hover:border-emerald-600/50 dark:hover:border-emerald-400/50 hover:shadow-card-hover transition-colors duration-150"
                  data-testid="saved-job"
                >
                  <div className="flex gap-4 flex-1 min-w-0">
                    <CompanyAvatar name={s.companyName} logoUrl={s.companyLogo} />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/jobs/${s.id}`}
                        className="font-semibold text-base text-slate-900 dark:text-slate-50 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                      >
                        {s.title}
                      </Link>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{s.companyName}</p>
                      <p className="mt-2 inline-block px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono font-medium text-xs border border-emerald-200/80 dark:border-emerald-800/60 tabular-nums">
                        {formatSalary(s.salaryFormatted, language)}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        {s.locationCity && (
                          <>
                            <span>{getCityLabel(s.locationCity, language)}</span>
                            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                          </>
                        )}
                        <span className="tabular-nums">
                          {vi ? 'Đã lưu ' : 'Saved '}
                          {formatDate(s.savedAt, language)}
                        </span>
                        {expired ? (
                          <>
                            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                            <span className="text-slate-400">{vi ? 'Đã hết hạn nộp' : 'Applications closed'}</span>
                          </>
                        ) : (
                          left !== null && (
                            <>
                              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {vi ? <>Còn {left} ngày</> : <>{left} {left === 1 ? 'day' : 'days'} left</>}
                              </span>
                            </>
                          )
                        )}
                        {appliedJobIds.has(s.id) && (
                          <>
                            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                              {vi ? 'Đã ứng tuyển' : 'Applied'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                    <Link
                      to={`/jobs/${s.id}`}
                      className={`${btnSecondary} text-xs py-1.5 px-3`}
                    >
                      <span>{vi ? 'Xem chi tiết' : 'View job'}</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[1.6]" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(s.id)}
                      aria-label={vi ? `Bỏ lưu ${s.title}` : `Unsave ${s.title}`}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 stroke-[1.6]" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};
