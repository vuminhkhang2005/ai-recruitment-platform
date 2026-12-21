import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Users, Briefcase, BadgeCheck, Star, Crown, X, ArrowRight } from 'lucide-react';
import { companyApi } from '../lib/api';
import type { Company } from '../lib/types';
import { CompanyAvatar, EmptyState, ErrorBox, PageLoader, btnSecondary, inputCls, resolveCompanyBanner } from '../components/ui/primitives';
import { getCityLabel } from '../lib/format';
import { TierBadge } from '../components/ui/TierBadge';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';

type CompanySort = 'priority' | 'jobs' | 'rating' | 'name';

const selectCls =
  'h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 cursor-pointer transition-colors duration-150';

export const CompaniesPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Danh sách công ty' : 'Companies Directory');
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState('');
  const [city, setCity] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [vipOnly, setVipOnly] = useState(false);
  const [hiringOnly, setHiringOnly] = useState(false);
  const [sortBy, setSortBy] = useState<CompanySort>('priority');

  useEffect(() => {
    companyApi
      .list()
      .then((list) =>
        setCompanies(
          [...list].sort(
            (a, b) =>
              (b.priorityWeight ?? 0) - (a.priorityWeight ?? 0) ||
              b.openJobsCount - a.openJobsCount
          )
        )
      )
      .catch((e: Error) => setError(e.message));
  }, []);

  const industries = useMemo(() => {
    if (!companies) return [];
    return Array.from(new Set(companies.map((c) => c.industry).filter((i): i is string => Boolean(i)))).sort();
  }, [companies]);

  const cities = useMemo(() => {
    if (!companies) return [];
    return Array.from(new Set(companies.map((c) => c.city).filter((c): c is string => Boolean(c)))).sort();
  }, [companies]);

  const sizes = useMemo(() => {
    if (!companies) return [];
    const order = ['50-200', '200-500', '500+', '1,000-5,000', '5,000-10,000', '10,000+'];
    return Array.from(new Set(companies.map((c) => c.companySize).filter((s): s is string => Boolean(s)))).sort(
      (a, b) => {
        const ia = order.indexOf(a);
        const ib = order.indexOf(b);
        return (ia >= 0 ? ia : 99) - (ib >= 0 ? ib : 99) || a.localeCompare(b);
      }
    );
  }, [companies]);

  const hasCompanyFilters = !!(query.trim() || industry || city || companySize || vipOnly || hiringOnly || sortBy !== 'priority');

  const resetCompanyFilters = () => {
    setQuery('');
    setIndustry('');
    setCity('');
    setCompanySize('');
    setVipOnly(false);
    setHiringOnly(false);
    setSortBy('priority');
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!companies) return [];
    const list = companies.filter((c) => {
      if (industry && c.industry !== industry) return false;
      if (city && c.city !== city) return false;
      if (companySize && c.companySize !== companySize) return false;
      if (vipOnly && (c.planTier ?? 'FREE').toUpperCase() !== 'VIP') return false;
      if (hiringOnly && (c.openJobsCount ?? 0) <= 0) return false;
      if (!q) return true;
      return `${c.name} ${c.industry ?? ''} ${c.city ?? ''} ${c.description ?? ''}`.toLowerCase().includes(q);
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'jobs') return b.openJobsCount - a.openJobsCount || (b.priorityWeight ?? 0) - (a.priorityWeight ?? 0);
      if (sortBy === 'rating') return (b.ratingAverage ?? 0) - (a.ratingAverage ?? 0) || (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return (b.priorityWeight ?? 0) - (a.priorityWeight ?? 0) || b.openJobsCount - a.openJobsCount;
    });
  }, [companies, query, industry, city, companySize, vipOnly, hiringOnly, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-slate-900 dark:text-slate-50">
              {isVi ? 'Doanh nghiệp đang tuyển dụng' : 'Featured employers'}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums" data-testid="companies-result-count">
              {companies
                ? isVi
                  ? `${filtered.length} / ${companies.length} doanh nghiệp đa lĩnh vực`
                  : `${filtered.length} of ${companies.length} verified companies`
                : ''}
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 stroke-[1.5] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              data-testid="company-search-input"
              placeholder={isVi ? 'Tìm công ty, ngành nghề, thành phố…' : 'Search company, industry, or city...'}
              aria-label={isVi ? 'Tìm công ty' : 'Search companies'}
              className={`${inputCls} !h-10 pl-9 pr-8`}
            />
            {query && (
              <button
                type="button"
                aria-label={isVi ? 'Xóa từ khóa' : 'Clear search'}
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Multi-option Company Filter Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-3 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2">
          {industries.length > 0 && (
            <select
              aria-label={isVi ? 'Lọc theo lĩnh vực' : 'Filter by industry'}
              data-testid="company-filter-industry"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className={`${selectCls} w-full sm:w-auto sm:max-w-[220px]`}
            >
              <option value="">{isVi ? 'Tất cả lĩnh vực' : 'All industries'}</option>
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          )}

          {cities.length > 0 && (
            <select
              aria-label={isVi ? 'Lọc theo thành phố' : 'Filter by city'}
              data-testid="company-filter-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={`${selectCls} w-full sm:w-auto`}
            >
              <option value="">{isVi ? 'Tất cả thành phố' : 'All cities'}</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {getCityLabel(c, language)}
                </option>
              ))}
            </select>
          )}

          {sizes.length > 0 && (
            <select
              aria-label={isVi ? 'Lọc theo quy mô' : 'Filter by size'}
              data-testid="company-filter-size"
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
              className={`${selectCls} w-full sm:w-auto`}
            >
              <option value="">{isVi ? 'Mọi quy mô' : 'All sizes'}</option>
              {sizes.map((s) => (
                <option key={s} value={s}>
                  {s} {isVi ? 'nhân viên' : 'employees'}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label={isVi ? 'Sắp xếp công ty' : 'Sort companies'}
            data-testid="company-filter-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as CompanySort)}
            className={`${selectCls} w-full sm:w-auto`}
          >
            <option value="priority">{isVi ? 'Ưu tiên VIP Partner' : 'VIP priority'}</option>
            <option value="jobs">{isVi ? 'Nhiều việc làm nhất' : 'Most open jobs'}</option>
            <option value="rating">{isVi ? 'Đánh giá cao nhất' : 'Highest rated'}</option>
            <option value="name">{isVi ? 'Tên A → Z' : 'Name A → Z'}</option>
          </select>

          <button
            type="button"
            data-testid="company-filter-vip"
            onClick={() => setVipOnly((v) => !v)}
            className={`h-10 px-3 rounded-lg text-xs font-medium border inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              vipOnly
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-amber-50/60 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-700/60 hover:border-amber-500'
            }`}
          >
            <Crown className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
            <span>VIP Partner</span>
          </button>

          <button
            type="button"
            data-testid="company-filter-hiring"
            onClick={() => setHiringOnly((v) => !v)}
            className={`h-10 px-3 rounded-lg text-xs font-medium border inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              hiringOnly
                ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] border-emerald-600 dark:border-[#F2EFE9]'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
            <span>{isVi ? 'Đang tuyển' : 'Actively hiring'}</span>
          </button>

          {hasCompanyFilters && (
            <button
              type="button"
              data-testid="company-filter-reset"
              onClick={resetCompanyFilters}
              className="col-span-2 sm:col-span-1 h-10 px-3 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer sm:ml-auto"
            >
              {isVi ? 'Đặt lại' : 'Reset'}
            </button>
          )}
        </div>
      </div>

      <div className="mt-6">
        {error ? (
          <ErrorBox message={error} />
        ) : !companies ? (
          <PageLoader />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={isVi ? 'Không tìm thấy công ty phù hợp' : 'No matching companies found'}
            description={
              hasCompanyFilters
                ? isVi
                  ? 'Thử nới lỏng bộ lọc ngành nghề, khu vực hoặc từ khóa tìm kiếm để xem thêm doanh nghiệp.'
                  : 'Try broadening your industry, city, or keyword filters to explore more companies.'
                : undefined
            }
            action={
              hasCompanyFilters ? (
                <button type="button" onClick={resetCompanyFilters} className={btnSecondary}>
                  {isVi ? 'Đặt lại bộ lọc' : 'Reset filters'}
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => {
              const bannerSrc = resolveCompanyBanner(c.name, c.bannerUrl);
              const cTier = (c.planTier ?? 'FREE').toUpperCase();
              const isVipCompany = cTier === 'VIP';
              const isProCompany = cTier === 'PRO';
              return (
                <Link
                  key={c.id}
                  to={`/companies/${c.id}`}
                  data-testid="company-card"
                  data-company-tier={cTier}
                  className={`group relative bg-white dark:bg-[#1C1B19] rounded-xl shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] transition-[border-color,box-shadow] duration-150 flex flex-col overflow-hidden ${
                    isVipCompany
                      ? 'border border-amber-300/90 dark:border-amber-600/50 hover:border-amber-500 hover:shadow-card-hover'
                      : 'border border-slate-200/90 dark:border-slate-800 hover:border-slate-400/80 dark:hover:border-slate-600 hover:shadow-card-hover'
                  }`}
                >
                  <div className="relative">
                    <div className="h-36 relative overflow-hidden bg-slate-800">
                      {bannerSrc ? (
                        <img
                          src={bannerSrc}
                          alt={`${c.name} cover`}
                          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                        />
                      ) : (
                        <div className="w-full h-full bg-slate-800 dark:bg-slate-800" />
                      )}
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: 'linear-gradient(to top, rgba(17,17,16,0.62) 0%, rgba(17,17,16,0.08) 55%, transparent 100%)',
                        }}
                      />
                      {(isVipCompany || isProCompany) && (
                        <div className="absolute top-3 left-3">
                          <TierBadge tier={c.planTier} kind="company" size="sm" />
                        </div>
                      )}
                      {c.industry && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#151513]/80 backdrop-blur-sm text-[#F2EFE9] text-[11px] font-medium rounded-md border border-white/10">
                          {c.industry}
                        </span>
                      )}
                    </div>
                    <div className="absolute -bottom-6 left-5 rounded-xl ring-4 ring-white dark:ring-[#1C1B19] shadow-soft-xs">
                      <CompanyAvatar name={c.name} logoUrl={c.logoUrl} size="md" />
                    </div>
                  </div>

                  <div className="px-5 pt-9 pb-5 flex flex-col flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="font-semibold tracking-tight text-base text-slate-900 dark:text-slate-100 truncate group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                        {c.name}
                      </p>
                      {c.verificationStatus === 'VERIFIED' && (
                        <BadgeCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-slate-500 dark:text-slate-400">
                      {c.city && (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.5]" />
                          {getCityLabel(c.city, language)}
                        </span>
                      )}
                      {c.companySize && (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono tabular-nums">
                          <Users className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.5]" />
                          {c.companySize} {isVi ? 'NV' : 'staff'}
                        </span>
                      )}
                      {c.reviewCount ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono tabular-nums text-amber-700 dark:text-amber-400 font-medium" data-testid="company-card-rating">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                          {c.ratingAverage?.toFixed(1)}
                          <span className="text-slate-400 font-normal">({c.reviewCount})</span>
                        </span>
                      ) : null}
                    </div>
                    {c.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-2.5 line-clamp-2 flex-1 leading-relaxed">
                        {c.description}
                      </p>
                    )}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono tabular-nums text-xs">
                        <Briefcase className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                        {c.openJobsCount
                          ? isVi
                            ? `${c.openJobsCount} vị trí đang tuyển`
                            : `${c.openJobsCount} open roles`
                          : isVi
                          ? 'Chưa có vị trí mở'
                          : 'No active roles'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        {isVi ? 'Xem chi tiết' : 'View details'}
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
