import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  Crown,
  DollarSign,
  Flame,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import type { JobFilterOptions } from '../../lib/types';
import { CITIES, getExpLevels, getJobTypes } from '../../lib/format';
import { useLanguage } from '../../i18n/LanguageContext';

export interface AdvancedFilterState {
  cities: string[];
  expLevels: string[];
  jobTypes: string[];
  industries: string[];
  companySizes: string[];
  minSalaryM: string;
  maxSalaryM: string;
  disclosedSalaryOnly: boolean;
  postedWithinDays: string;
  urgentOnly: boolean;
  featuredOnly: boolean;
  verifiedCompanyOnly: boolean;
}

interface JobAdvancedFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  facets: JobFilterOptions | null;
  state: AdvancedFilterState;
  onUpdate: (changes: Record<string, string>) => void;
  onToggleMulti: (paramKey: string, value: string, opts?: { legacyKey?: string; delimiter?: ',' | '|' }) => void;
  onResetAdvanced: () => void;
  activeAdvancedCount: number;
  totalMatching?: number;
}

const SALARY_PRESETS = [
  { key: 'under15', min: '', max: '15', vi: 'Dưới 15 tr', en: 'Under 15M' },
  { key: '15to30', min: '15', max: '30', vi: '15 – 30 tr', en: '15 – 30M' },
  { key: '30to50', min: '30', max: '50', vi: '30 – 50 tr', en: '30 – 50M' },
  { key: 'over50', min: '50', max: '', vi: 'Trên 50 tr', en: '50M+' },
];

const POSTED_DAYS_OPTIONS = [
  { value: '', vi: 'Mọi lúc', en: 'Any time' },
  { value: '1', vi: '24 giờ', en: '24h' },
  { value: '3', vi: '3 ngày', en: '3 days' },
  { value: '7', vi: '7 ngày', en: '7 days' },
  { value: '14', vi: '14 ngày', en: '14 days' },
  { value: '30', vi: '30 ngày', en: '30 days' },
];

const DEFAULT_SIZES = ['50-200', '200-500', '500+', '1,000-5,000', '5,000-10,000', '10,000+'];

export const JobAdvancedFilterDrawer: React.FC<JobAdvancedFilterDrawerProps> = ({
  open,
  onClose,
  facets,
  state,
  onUpdate,
  onToggleMulti,
  onResetAdvanced,
  activeAdvancedCount,
  totalMatching,
}) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const expLevelLabels = getExpLevels(isVi ? 'vi' : 'en');
  const jobTypeLabels = getJobTypes(isVi ? 'vi' : 'en');
  const [industryQuery, setIndustryQuery] = useState('');

  const cityFacets = useMemo(() => {
    if (facets?.cities?.length) return facets.cities;
    return CITIES.map((value) => ({ value, count: 0 }));
  }, [facets]);

  const expFacets = useMemo(() => {
    const countMap = new Map((facets?.expLevels ?? []).map((f) => [f.value.toUpperCase(), f.count]));
    return Object.keys(expLevelLabels).map((key) => ({
      value: key,
      label: expLevelLabels[key],
      count: countMap.get(key) ?? 0,
    }));
  }, [facets, expLevelLabels]);

  const typeFacets = useMemo(() => {
    const countMap = new Map((facets?.jobTypes ?? []).map((f) => [f.value.toUpperCase(), f.count]));
    return Object.keys(jobTypeLabels).map((key) => ({
      value: key,
      label: jobTypeLabels[key],
      count: countMap.get(key) ?? 0,
    }));
  }, [facets, jobTypeLabels]);

  const sizeFacets = useMemo(() => {
    if (facets?.companySizes?.length) return facets.companySizes;
    return DEFAULT_SIZES.map((value) => ({ value, count: 0 }));
  }, [facets]);

  const filteredIndustries = useMemo(() => {
    const list = facets?.industries ?? [];
    const q = industryQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => item.value.toLowerCase().includes(q));
  }, [facets, industryQuery]);

  if (!open) return null;

  const pillCls = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
      active
        ? 'bg-emerald-600 text-white border-emerald-600 shadow-soft-xs'
        : 'bg-slate-50/80 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300'
    }`;

  const sectionTitleCls =
    'flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2';

  return (
    <div
      data-testid="advanced-filter-panel"
      className="mt-2.5 rounded-2xl border border-slate-200/95 dark:border-slate-700/90 bg-slate-50/60 dark:bg-slate-900/95 p-4 sm:p-5 shadow-soft-md space-y-4"
    >
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </span>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
              {isVi ? 'Bộ lọc tìm kiếm nâng cao' : 'Advanced Search Filters'}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isVi
                ? 'Chọn nhiều tiêu chí cùng lúc — kết quả tự động cập nhật theo thời gian thực.'
                : 'Combine multiple criteria at once — results update in real time.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeAdvancedCount > 0 && (
            <button
              type="button"
              data-testid="btn-reset-advanced-filters"
              onClick={onResetAdvanced}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isVi ? 'Xóa bộ lọc nâng cao' : 'Clear Advanced'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={isVi ? 'Đóng bộ lọc nâng cao' : 'Close advanced filters'}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3-Column Clean Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* COLUMN 1: Level + Work Type + Multi-City */}
        <div className="space-y-4 bg-white dark:bg-slate-950/50 rounded-2xl p-3.5 border border-slate-200/70 dark:border-slate-800/80">
          {/* Experience Levels (Multi-select) */}
          <div>
            <p className={sectionTitleCls}>
              <Briefcase className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {isVi ? 'Cấp bậc (chọn nhiều)' : 'Experience Level (multi)'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {expFacets.map((item) => {
                const active = state.expLevels.includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    data-testid={`filter-level-${item.value}`}
                    onClick={() => onToggleMulti('levels', item.value, { legacyKey: 'level', delimiter: ',' })}
                    className={pillCls(active)}
                  >
                    {active && <Check className="w-3 h-3 shrink-0" />}
                    <span>{item.label}</span>
                    {item.count > 0 && (
                      <span className={`text-[10px] ${active ? 'text-emerald-100' : 'text-slate-400'}`}>
                        ({item.count})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Job Types (Multi-select) */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <p className={sectionTitleCls}>
              <Briefcase className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {isVi ? 'Hình thức làm việc (chọn nhiều)' : 'Work Arrangement (multi)'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {typeFacets.map((item) => {
                const active = state.jobTypes.includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    data-testid={`filter-type-${item.value}`}
                    onClick={() => onToggleMulti('types', item.value, { legacyKey: 'type', delimiter: ',' })}
                    className={pillCls(active)}
                  >
                    {active && <Check className="w-3 h-3 shrink-0" />}
                    <span>{item.label}</span>
                    {item.count > 0 && (
                      <span className={`text-[10px] ${active ? 'text-emerald-100' : 'text-slate-400'}`}>
                        ({item.count})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cities (Multi-select) */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <p className={sectionTitleCls}>
              <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {isVi ? 'Tỉnh / Thành phố (chọn nhiều)' : 'Locations (multi)'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {cityFacets.map((item) => {
                const active = state.cities.some((c) => c.toLowerCase() === item.value.toLowerCase());
                return (
                  <button
                    key={item.value}
                    type="button"
                    data-testid={`filter-city-${item.value.replace(/\s+/g, '-')}`}
                    onClick={() => onToggleMulti('cities', item.value, { legacyKey: 'city', delimiter: ',' })}
                    className={pillCls(active)}
                  >
                    {active && <Check className="w-3 h-3 shrink-0" />}
                    <span>{item.value}</span>
                    {item.count > 0 && (
                      <span className={`text-[10px] ${active ? 'text-emerald-100' : 'text-slate-400'}`}>
                        ({item.count})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* COLUMN 2: Salary Range + Posted Date + Quick Highlights */}
        <div className="space-y-4 bg-white dark:bg-slate-950/50 rounded-2xl p-3.5 border border-slate-200/70 dark:border-slate-800/80">
          {/* Salary Range (Min - Max) */}
          <div>
            <p className={sectionTitleCls}>
              <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {isVi ? 'Khoảng lương (triệu VND / tháng)' : 'Salary Range (M VND / mo)'}
            </p>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {SALARY_PRESETS.map((p) => {
                const active = state.minSalaryM === p.min && state.maxSalaryM === p.max;
                return (
                  <button
                    key={p.key}
                    type="button"
                    data-testid={`filter-salary-preset-${p.key}`}
                    onClick={() =>
                      active
                        ? onUpdate({ salary: '', maxSalary: '' })
                        : onUpdate({ salary: p.min, maxSalary: p.max })
                    }
                    className={pillCls(active)}
                  >
                    {isVi ? p.vi : p.en}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="adv-min-salary" className="block text-[10px] font-bold text-slate-400 mb-1">
                  {isVi ? 'Từ (triệu)' : 'Min (M VND)'}
                </label>
                <input
                  id="adv-min-salary"
                  data-testid="filter-min-salary-input"
                  type="number"
                  min={0}
                  max={500}
                  placeholder={isVi ? 'VD: 15' : 'e.g. 15'}
                  value={state.minSalaryM}
                  onChange={(e) => onUpdate({ salary: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>
              <div>
                <label htmlFor="adv-max-salary" className="block text-[10px] font-bold text-slate-400 mb-1">
                  {isVi ? 'Đến (triệu)' : 'Max (M VND)'}
                </label>
                <input
                  id="adv-max-salary"
                  data-testid="filter-max-salary-input"
                  type="number"
                  min={0}
                  max={500}
                  placeholder={isVi ? 'VD: 45' : 'e.g. 45'}
                  value={state.maxSalaryM}
                  onChange={(e) => onUpdate({ maxSalary: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                />
              </div>
            </div>

            <label className="mt-2.5 inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                data-testid="filter-disclosed-salary"
                checked={state.disclosedSalaryOnly}
                onChange={(e) => onUpdate({ disclosed: e.target.checked ? '1' : '' })}
                className="w-4 h-4 accent-emerald-600 rounded"
              />
              <span>
                {isVi ? 'Chỉ hiện tin công khai lương' : 'Disclosed salary only'}
                {facets && facets.disclosedSalaryCount > 0 && (
                  <span className="ml-1 text-[11px] text-slate-400">({facets.disclosedSalaryCount})</span>
                )}
              </span>
            </label>
          </div>

          {/* Posted Date */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <p className={sectionTitleCls}>
              <CalendarClock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {isVi ? 'Thời gian đăng tin' : 'Date Posted'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {POSTED_DAYS_OPTIONS.map((opt) => {
                const active = state.postedWithinDays === opt.value;
                return (
                  <button
                    key={opt.value || 'any'}
                    type="button"
                    data-testid={`filter-posted-${opt.value || 'any'}`}
                    onClick={() => onUpdate({ posted: opt.value })}
                    className={pillCls(active)}
                  >
                    {isVi ? opt.vi : opt.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Highlight Toggles */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <p className={sectionTitleCls}>
              <Flame className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {isVi ? 'Ưu tiên & Nổi bật' : 'Highlights & Trust'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                data-testid="filter-toggle-urgent"
                onClick={() => onUpdate({ urgent: state.urgentOnly ? '' : '1' })}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  state.urgentOnly
                    ? 'bg-rose-600 text-white border-rose-600 shadow-soft-xs'
                    : 'bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60 hover:border-rose-400'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>{isVi ? 'Tuyển gấp' : 'Urgent'}</span>
                {facets && facets.urgentCount > 0 && (
                  <span className="text-[10px] opacity-80">({facets.urgentCount})</span>
                )}
              </button>

              <button
                type="button"
                data-testid="filter-toggle-featured"
                onClick={() => onUpdate({ featured: state.featuredOnly ? '' : '1' })}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  state.featuredOnly
                    ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-soft-xs'
                    : 'bg-amber-50/80 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border-amber-300/80 dark:border-amber-700/60 hover:border-amber-400'
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
                <span>{isVi ? 'VIP Nổi bật' : 'VIP Spotlight'}</span>
                {facets && facets.featuredCount > 0 && (
                  <span className="text-[10px] opacity-80">({facets.featuredCount})</span>
                )}
              </button>

              <button
                type="button"
                data-testid="filter-toggle-verified"
                onClick={() => onUpdate({ verified: state.verifiedCompanyOnly ? '' : '1' })}
                className={pillCls(state.verifiedCompanyOnly)}
              >
                <BadgeCheck className="w-3.5 h-3.5" />
                <span>{isVi ? 'Công ty xác thực' : 'Verified Employer'}</span>
                {facets && facets.verifiedCompanyCount > 0 && (
                  <span className={`text-[10px] ${state.verifiedCompanyOnly ? 'text-emerald-100' : 'text-slate-400'}`}>
                    ({facets.verifiedCompanyCount})
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* COLUMN 3: Industries (Searchable Multi-select) + Company Size */}
        <div className="space-y-4 bg-white dark:bg-slate-950/50 rounded-2xl p-3.5 border border-slate-200/70 dark:border-slate-800/80 flex flex-col">
          {/* Industries */}
          <div className="flex-1 flex flex-col min-h-0">
            <p className={sectionTitleCls}>
              <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {isVi ? 'Ngành nghề / Lĩnh vực (chọn nhiều)' : 'Industry / Sector (multi)'}
            </p>
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={industryQuery}
                onChange={(e) => setIndustryQuery(e.target.value)}
                data-testid="filter-industry-search"
                placeholder={isVi ? 'Lọc nhanh ngành nghề...' : 'Filter industries...'}
                className="w-full h-8 pl-8 pr-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="max-h-44 overflow-y-auto p-2 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/80 flex flex-wrap gap-1.5 content-start custom-scrollbar">
              {filteredIndustries.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">
                  {isVi ? 'Không có ngành nghề khớp.' : 'No matching industries.'}
                </p>
              ) : (
                filteredIndustries.map((item) => {
                  const active = state.industries.some((i) => i.toLowerCase() === item.value.toLowerCase());
                  return (
                    <button
                      key={item.value}
                      type="button"
                      data-testid={`filter-industry-${item.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                      onClick={() => onToggleMulti('industries', item.value, { delimiter: '|' })}
                      className={pillCls(active)}
                    >
                      {active && <Check className="w-3 h-3 shrink-0" />}
                      <span className="truncate max-w-[180px]">{item.value}</span>
                      <span className={`text-[10px] ${active ? 'text-emerald-100' : 'text-slate-400'}`}>
                        ({item.count})
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Company Size */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <p className={sectionTitleCls}>
              <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {isVi ? 'Quy mô công ty (nhân sự)' : 'Company Size'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {sizeFacets.map((item) => {
                const active = state.companySizes.some((s) => s.toLowerCase() === item.value.toLowerCase());
                return (
                  <button
                    key={item.value}
                    type="button"
                    data-testid={`filter-size-${item.value.replace(/[^a-z0-9]+/gi, '-')}`}
                    onClick={() => onToggleMulti('sizes', item.value, { delimiter: '|' })}
                    className={pillCls(active)}
                  >
                    {active && <Check className="w-3 h-3 shrink-0" />}
                    <span>{item.value}</span>
                    {item.count > 0 && (
                      <span className={`text-[10px] ${active ? 'text-emerald-100' : 'text-slate-400'}`}>
                        ({item.count})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
        <span className="text-slate-600 dark:text-slate-300 font-semibold">
          {totalMatching !== undefined
            ? isVi
              ? `Đang khớp ${totalMatching} việc làm`
              : `Matching ${totalMatching} open jobs`
            : ''}
          {activeAdvancedCount > 0 && (
            <span className="ml-1.5 text-emerald-700 dark:text-emerald-400 font-bold">
              · {isVi ? `${activeAdvancedCount} bộ lọc nâng cao` : `${activeAdvancedCount} advanced filters`}
            </span>
          )}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-soft-xs transition-colors cursor-pointer"
        >
          {isVi ? 'Xem kết quả' : 'Done'}
        </button>
      </div>
    </div>
  );
};
