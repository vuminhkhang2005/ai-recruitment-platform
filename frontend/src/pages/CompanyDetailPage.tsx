import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, MapPin, Users, Building2, BadgeCheck } from 'lucide-react';
import { ApiError, companyApi } from '../lib/api';
import type { Company, Job } from '../lib/types';
import { CompanyAvatar, EmptyState, ErrorBox, PageLoader, resolveCompanyBanner } from '../components/ui/primitives';
import { getCityLabel, toSafeExternalUrl } from '../lib/format';
import { TierBadge } from '../components/ui/TierBadge';
import { JobCard } from '../components/jobs/JobCard';
import { useMatchScores } from '../lib/useMatchScores';
import { useMyApplications } from '../context/MyApplicationsContext';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { NotFoundPage } from './NotFoundPage';
import { CompanyReviewsSection, StarRating } from '../components/companies/CompanyReviewsSection';

export const CompanyDetailPage: React.FC = () => {
  const { id } = useParams();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [bannerFailed, setBannerFailed] = useState(false);
  const scores = useMatchScores(jobs?.map((j) => j.id) ?? []);
  const { appliedJobIds } = useMyApplications();
  usePageTitle(company?.name ?? (isVi ? 'Công ty' : 'Company'));

  useEffect(() => {
    setCompany(null);
    setJobs(null);
    setError(null);
    setBannerFailed(false);
    companyApi.get(id!).then(setCompany).catch(setError);
    companyApi.jobs(id!).then(setJobs).catch(() => setJobs([]));
  }, [id]);

  if (error && (error.status === 404 || error.status === 400)) {
    return <NotFoundPage message={isVi ? 'Công ty không tồn tại.' : 'Company not found.'} />;
  }
  if (error)
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <ErrorBox message={error.message} />
      </div>
    );
  if (!company) return <PageLoader />;

  const bannerSrc = !bannerFailed ? resolveCompanyBanner(company.name, company.bannerUrl) : undefined;
  const isVip = (company.planTier ?? '').toUpperCase() === 'VIP';

  return (
    <>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <div className="mb-4">
          <Link
            to="/companies"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.6]" />
            <span>{isVi ? 'Danh sách doanh nghiệp' : 'All companies'}</span>
          </Link>
        </div>

        <div
          className={`relative bg-white dark:bg-[#1C1B19] border rounded-2xl overflow-hidden shadow-soft-sm ${
            isVip
              ? 'border-amber-300/80 dark:border-amber-600/45 border-t-2 border-t-amber-600 dark:border-t-amber-500'
              : 'border-slate-200/90 dark:border-slate-800'
          }`}
        >
          {/* Tall Cover Banner with Real Company Photo */}
          <div className="relative h-56 sm:h-72 lg:h-80 overflow-hidden bg-slate-800">
            {bannerSrc ? (
              <img
                src={bannerSrc}
                alt={`${company.name} cover`}
                className="w-full h-full object-cover object-center"
                onError={() => setBannerFailed(true)}
              />
            ) : (
              <div className="w-full h-full bg-slate-800" />
            )}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(to top, rgba(17,17,16,0.6) 0%, rgba(17,17,16,0.12) 55%, transparent 100%)',
              }}
            />
          </div>

          {/* Company Header + Integrated About Company Section */}
          <div className="relative px-5 sm:px-8 pb-7">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
              <div className="-mt-12 sm:-mt-14 p-1.5 bg-white dark:bg-[#1C1B19] rounded-2xl ring-4 ring-white dark:ring-[#1C1B19] w-fit shrink-0">
                <CompanyAvatar name={company.name} logoUrl={company.logoUrl} size="xl" />
              </div>
              <div className="min-w-0 flex-1 pt-1 sm:pt-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-slate-50">
                    {company.name}
                  </h1>
                  {company.verificationStatus === 'VERIFIED' && (
                    <BadgeCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
                  )}
                  <TierBadge tier={company.planTier} kind="company" size="sm" />
                </div>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-500 dark:text-slate-400">
                  {company.city && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400 stroke-[1.5]" />
                      {getCityLabel(company.city, language)}
                    </span>
                  )}
                  {company.industry && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-slate-400 stroke-[1.5]" />
                      {company.industry}
                    </span>
                  )}
                  {company.companySize && (
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-slate-400 stroke-[1.5]" />
                      <span className="font-mono tabular-nums">{company.companySize}</span>{' '}
                      <span>{isVi ? 'nhân viên' : 'employees'}</span>
                    </span>
                  )}
                  <a href="#reviews" className="inline-flex items-center gap-1.5 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors" data-testid="company-rating-chip">
                    {company.reviewCount ? (
                      <>
                        <StarRating value={company.ratingAverage ?? 0} />
                        <span className="font-mono tabular-nums font-medium text-slate-800 dark:text-slate-200">{company.ratingAverage?.toFixed(1)}</span>
                        <span className="tabular-nums">
                          ({company.reviewCount} {isVi ? 'đánh giá' : company.reviewCount === 1 ? 'review' : 'reviews'})
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-400">{isVi ? 'Chưa có đánh giá' : 'No reviews yet'}</span>
                    )}
                  </a>
                </div>
              </div>
            </div>

            {/* Integrated About Company directly below metadata */}
            <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isVi ? 'Giới thiệu công ty' : 'About company'}
              </h2>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed selectable-text">
                {company.description ||
                  (isVi
                    ? 'Công ty chưa cập nhật phần giới thiệu.'
                    : 'No company introduction provided yet.')}
              </p>

              {(company.address || company.website) && (
                <div className="mt-3.5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
                  {company.address && (
                    <p className="inline-flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5 stroke-[1.5]" />
                      <span className="font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0">
                        {isVi ? 'Địa chỉ:' : 'Address:'}
                      </span>
                      <span className="min-w-0">
                        {company.address}
                        {company.city && !company.address.includes(company.city)
                          ? `, ${getCityLabel(company.city, language)}`
                          : ''}
                      </span>
                    </p>
                  )}
                  {company.website && toSafeExternalUrl(company.website) && (
                    <a
                      href={toSafeExternalUrl(company.website)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      {company.website.replace(/^https?:\/\//, '')}
                      <ExternalLink className="w-3.5 h-3.5 stroke-[1.5]" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
          {/* Flush Company Snapshot Strip */}
          <div className="border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5]/80 dark:bg-[#161513] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800 [&>*:nth-child(even)]:border-l [&>*:nth-child(even)]:border-slate-200/80 [&>*:nth-child(even)]:dark:border-slate-800">
            <div className="px-5 sm:px-7 py-4">
              <p className="font-mono text-xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                {jobs ? jobs.length : company.openJobsCount}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {isVi ? 'Vị trí đang mở' : 'Open roles'}
              </p>
            </div>
            <a href="#reviews" className="px-5 sm:px-7 py-4 hover:bg-white/70 dark:hover:bg-[#1C1B19] transition-colors duration-150">
              <p className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                {company.reviewCount ? `${company.ratingAverage?.toFixed(1)} / 5` : '—'}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {company.reviewCount
                  ? isVi
                    ? `Từ ${company.reviewCount} đánh giá`
                    : `From ${company.reviewCount} reviews`
                  : isVi
                    ? 'Chưa có đánh giá'
                    : 'No reviews yet'}
              </p>
            </a>
            <div className="px-5 sm:px-7 py-4">
              <p className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50 truncate">
                {company.companySize || '—'}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {isVi ? 'Quy mô nhân sự' : 'Team size'}
              </p>
            </div>
            <div className="px-5 sm:px-7 py-4">
              <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 truncate pt-0.5">
                {company.city ? getCityLabel(company.city, language) : '—'}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {isVi ? 'Trụ sở chính' : 'Headquarters'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 3-Column Open Jobs Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-9">
        <h2 className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-slate-900 dark:text-slate-50 mb-5 tabular-nums">
          {jobs
            ? isVi
              ? `${jobs.length} việc làm đang tuyển`
              : `${jobs.length} open ${jobs.length === 1 ? 'job' : 'jobs'} hiring`
            : isVi
            ? 'Việc làm đang tuyển'
            : 'Open jobs'}
        </h2>
        {!jobs ? (
          <PageLoader />
        ) : jobs.length === 0 ? (
          <EmptyState
            title={
              isVi
                ? 'Công ty hiện chưa có tin tuyển dụng nào đang mở.'
                : 'No open job listings for this company at the moment.'
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((j) => (
              <JobCard key={j.id} job={j} match={scores[j.id]} applied={appliedJobIds.has(j.id)} />
            ))}
          </div>
        )}
      </div>

      <CompanyReviewsSection
        companyId={company.id}
        companyName={company.name}
        onSummaryChange={() => companyApi.get(id!).then(setCompany).catch(() => undefined)}
      />
    </>
  );
};
