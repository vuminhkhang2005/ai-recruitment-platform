import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ExternalLink, MapPin, Users, Building2, BadgeCheck } from 'lucide-react';
import { ApiError, companyApi } from '../lib/api';
import type { Company, Job } from '../lib/types';
import { CompanyAvatar, EmptyState, ErrorBox, PageLoader, resolveCompanyBanner } from '../components/ui/primitives';
import { toSafeExternalUrl } from '../lib/format';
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

  return (
    <>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <div className={`relative bg-white dark:bg-slate-900/95 border rounded-2xl overflow-hidden ${
          (company.planTier ?? '').toUpperCase() === 'VIP'
            ? 'border-amber-300/80 dark:border-amber-700/60 shadow-vip-glow'
            : 'border-slate-200/85 dark:border-slate-800 shadow-soft-sm'
        }`}>
          {(company.planTier ?? '').toUpperCase() === 'VIP' && (
            <div className="absolute inset-x-0 top-0 z-10 h-[3px] bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500" />
          )}
          {/* Tall Cover Banner with Real Company Photo */}
          <div className="relative h-56 sm:h-72 lg:h-80 overflow-hidden bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600">
            {bannerSrc ? (
              <img
                src={bannerSrc}
                alt={`${company.name} cover`}
                className="w-full h-full object-cover object-center"
                onError={() => setBannerFailed(true)}
              />
            ) : (
              <div className="absolute inset-0 bg-dot-subtle opacity-25" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent" />
          </div>

          {/* Company Header + Integrated About Company Section */}
          <div className="relative px-5 sm:px-8 pb-7">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
              <div className="-mt-12 sm:-mt-14 p-1.5 bg-white dark:bg-slate-900 rounded-2xl shadow-soft-md ring-4 ring-white dark:ring-slate-900 w-fit shrink-0">
                <CompanyAvatar name={company.name} logoUrl={company.logoUrl} size="xl" />
              </div>
              <div className="min-w-0 flex-1 pt-1 sm:pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {company.name}
                  </h1>
                  {company.verificationStatus === 'VERIFIED' && (
                    <BadgeCheck className="w-6 h-6 text-emerald-500 shrink-0" />
                  )}
                  <TierBadge tier={company.planTier} kind="company" size="sm" />
                </div>
                <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {company.city && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-500" />
                      {company.city}
                    </span>
                  )}
                  {company.industry && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-emerald-500" />
                      {company.industry}
                    </span>
                  )}
                  {company.companySize && (
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-emerald-500" />
                      {company.companySize} {isVi ? 'nhân viên' : 'employees'}
                    </span>
                  )}
                  <a href="#reviews" className="inline-flex items-center gap-1.5 hover:text-amber-600" data-testid="company-rating-chip">
                    {company.reviewCount ? (
                      <>
                        <StarRating value={company.ratingAverage ?? 0} />
                        <span className="text-slate-800 dark:text-slate-200">{company.ratingAverage?.toFixed(1)}</span>
                        <span>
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
              <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                <span className="w-1.5 h-4 rounded-full bg-gradient-to-b from-emerald-500 to-teal-500" />
                {isVi ? 'Giới thiệu công ty' : 'About Company'}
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
                    <p className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {isVi ? 'Địa chỉ:' : 'Address:'}
                      </span>
                      <span>
                        {company.address}
                        {company.city && !company.address.includes(company.city)
                          ? `, ${company.city}`
                          : ''}
                      </span>
                    </p>
                  )}
                  {company.website && toSafeExternalUrl(company.website) && (
                    <a
                      href={toSafeExternalUrl(company.website)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      {company.website.replace(/^https?:\/\//, '')}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 3-Column Open Jobs Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h2 className="text-xl font-black text-slate-900 dark:text-white mb-5">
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
