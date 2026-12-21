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
import { CITIES, getCityLabel, getExpLevels, getJobTypes } from '../../lib/format';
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

  const chipCls = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors duration-150 cursor-pointer ${
      active
        ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] border-emerald-600 dark:border-[#F2EFE9]'
        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
    }`;

  const sectionTitleCls =
    'flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 mb-2';

  return (
    <div
      data-testid="advanced-filter-panel"
      className="mt-3 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#1C1B19] shadow-soft-sm dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] overflow-hidden"
    >
      <div className="px-4 sm:px-5 py-3.5 flex items-start justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614]/80">
        <div className="flex items-start gap-2.5 min-w-0">
          <SlidersHorizontal className="w-4 h-4 stroke-[1.5] text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 leading-tight">
              {isVi ? 'Bộ lọc tìm kiếm nâng cao' : 'Advanced search filters'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isVi
                ? 'Chọn nhiều tiêu chí cùng lúc, kết quả cập nhật trực tiếp'
                : 'Combine multiple criteria at once, results update live'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {activeAdvancedCount > 0 && (
            <button
              type="button"
              data-testid="btn-reset-advanced-filters"
              onClick={onResetAdvanced}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors duration-150 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[1.5]" />
              {isVi ? 'Xóa bộ lọc nâng cao' : 'Clear advanced'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={isVi ? 'Đóng bộ lọc nâng cao' : 'Close advanced filters'}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors duration-150 cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800">
        {/* Column 1 */}
        <div className="p-5 space-y-4">
          <div>
            <p className={sectionTitleCls}>
              <Briefcase className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
              {isVi ? 'Cấp bậc (chọn nhiều)' : 'Experience level'}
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
                    className={chipCls(active)}
                  >
                    {active && <Check className="w-3 h-3 stroke-[2] shrink-0" />}
                    <span>{item.label}</span>
                    {item.count > 0 && (
                      <span className={`font-mono text-[11px] tabular-nums ${active ? 'opacity-80' : 'text-slate-400'}`}>
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className={sectionTitleCls}>
              <Briefcase className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
              {isVi ? 'Hình thức làm việc' : 'Work arrangement'}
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
                    className={chipCls(active)}
                  >
                    {active && <Check className="w-3 h-3 stroke-[2] shrink-0" />}
                    <span>{item.label}</span>
                    {item.count > 0 && (
                      <span className={`font-mono text-[11px] tabular-nums ${active ? 'opacity-80' : 'text-slate-400'}`}>
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className={sectionTitleCls}>
              <MapPin className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
              {isVi ? 'Tỉnh / Thành phố' : 'Locations'}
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
                    className={chipCls(active)}
                  >
                    {active && <Check className="w-3 h-3 stroke-[2] shrink-0" />}
                    <span>{getCityLabel(item.value, language)}</span>
                    {item.count > 0 && (
                      <span className={`font-mono text-[11px] tabular-nums ${active ? 'opacity-80' : 'text-slate-400'}`}>
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Column 2 */}
        <div className="p-5 space-y-4">
          <div>
            <p className={sectionTitleCls}>
              <DollarSign className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
              {isVi ? 'Khoảng lương (triệu VND / tháng)' : 'Salary range (M VND / mo)'}
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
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
                    className={chipCls(active)}
                  >
                    {isVi ? p.vi : p.en}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="adv-min-salary" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {isVi ? 'Từ (triệu)' : 'Min (M VND)'}
                </label>
                <input
                  id="adv-min-salary"
                  data-testid="filter-min-salary-input"
                  type="number"
                  min={0}
                  max={500}
                  placeholder="15"
                  value={state.minSalaryM}
                  onChange={(e) => onUpdate({ salary: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label htmlFor="adv-max-salary" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {isVi ? 'Đến (triệu)' : 'Max (M VND)'}
                </label>
                <input
                  id="adv-max-salary"
                  data-testid="filter-max-salary-input"
                  type="number"
                  min={0}
                  max={500}
                  placeholder="45"
                  value={state.maxSalaryM}
                  onChange={(e) => onUpdate({ maxSalary: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <label className="mt-3 inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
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
                  <span className="ml-1.5 font-mono text-[11px] text-slate-400 tabular-nums">
                    ({facets.disclosedSalaryCount})
                  </span>
                )}
              </span>
            </label>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className={sectionTitleCls}>
              <CalendarClock className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
              {isVi ? 'Thời gian đăng tin' : 'Date posted'}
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
                    className={chipCls(active)}
                  >
                    {isVi ? opt.vi : opt.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className={sectionTitleCls}>
              <Flame className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
              {isVi ? 'Ưu tiên và xác thực' : 'Highlights and verification'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                data-testid="filter-toggle-urgent"
                onClick={() => onUpdate({ urgent: state.urgentOnly ? '' : '1' })}
                className={chipCls(state.urgentOnly)}
              >
                <Flame className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>{isVi ? 'Tuyển gấp' : 'Urgent'}</span>
                {facets && facets.urgentCount > 0 && (
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">{facets.urgentCount}</span>
                )}
              </button>

              <button
                type="button"
                data-testid="filter-toggle-featured"
                onClick={() => onUpdate({ featured: state.featuredOnly ? '' : '1' })}
                className={chipCls(state.featuredOnly)}
              >
                <Crown className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>{isVi ? 'VIP Nổi bật' : 'VIP Spotlight'}</span>
                {facets && facets.featuredCount > 0 && (
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">{facets.featuredCount}</span>
                )}
              </button>

              <button
                type="button"
                data-testid="filter-toggle-verified"
                onClick={() => onUpdate({ verified: state.verifiedCompanyOnly ? '' : '1' })}
                className={chipCls(state.verifiedCompanyOnly)}
              >
                <BadgeCheck className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>{isVi ? 'Công ty xác thực' : 'Verified employer'}</span>
                {facets && facets.verifiedCompanyCount > 0 && (
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">{facets.verifiedCompanyCount}</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Column 3 */}
        <div className="p-5 space-y-4 flex flex-col">
          <div className="flex-1 flex flex-col min-h-0">
            <p className={sectionTitleCls}>
              <Building2 className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
              {isVi ? 'Ngành nghề / Lĩnh vực' : 'Industry / sector'}
            </p>
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 stroke-[1.5] text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={industryQuery}
                onChange={(e) => setIndustryQuery(e.target.value)}
                data-testid="filter-industry-search"
                placeholder={isVi ? 'Lọc ngành nghề' : 'Filter industries'}
                className="w-full h-8 pl-8 pr-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#FAF9F5] dark:bg-[#151513] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>
            <div className="max-h-44 overflow-y-auto pt-1 flex flex-wrap gap-1.5 content-start">
              {filteredIndustries.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">
                  {isVi ? 'Không có ngành nghề khớp' : 'No matching industries'}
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
                      className={chipCls(active)}
                    >
                      {active && <Check className="w-3 h-3 stroke-[2] shrink-0" />}
                      <span className="truncate max-w-[180px]">{item.value}</span>
                      <span className={`font-mono text-[11px] tabular-nums ${active ? 'opacity-80' : 'text-slate-400'}`}>
                        {item.count}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className={sectionTitleCls}>
              <Users className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
              {isVi ? 'Quy mô công ty' : 'Company size'}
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
                    className={chipCls(active)}
                  >
                    {active && <Check className="w-3 h-3 stroke-[2] shrink-0" />}
                    <span>{item.value}</span>
                    {item.count > 0 && (
                      <span className={`font-mono text-[11px] tabular-nums ${active ? 'opacity-80' : 'text-slate-400'}`}>
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#171614]/80 text-xs">
        <span className="text-slate-600 dark:text-slate-300 tabular-nums">
          {totalMatching !== undefined && (
            <>
              {isVi ? 'Đang khớp ' : 'Matching '}
              <span className="font-mono font-semibold text-slate-900 dark:text-[#F2EFE9]">{totalMatching}</span>
              {isVi ? ' việc làm' : ' open jobs'}
            </>
          )}
          {activeAdvancedCount > 0 && (
            <span className="ml-2 text-emerald-700 dark:text-emerald-400 font-medium">
              · <span className="font-mono font-semibold">{activeAdvancedCount}</span>{' '}
              {isVi ? 'bộ lọc nâng cao' : 'active filters'}
            </span>
          )}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="h-8 px-4 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] font-medium text-xs transition-colors duration-150 cursor-pointer"
        >
          {isVi ? 'Xem kết quả' : 'Done'}
        </button>
      </div>
    </div>
  );
};
