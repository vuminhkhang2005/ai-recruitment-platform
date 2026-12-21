import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock, MapPin, Search, X } from 'lucide-react';
import { CITIES, getCityLabel } from '../../lib/format';
import { useLanguage } from '../../i18n/LanguageContext';

const RECENT_KEY = 'talentbridge_recent_job_searches';

const SUGGESTED_QUERIES_VI = [
  'Backend Java',
  'Frontend React',
  'Fullstack Developer',
  'Data Engineer',
  'DevOps / Cloud',
  'Business Analyst',
  'Digital Marketing',
  'Kinh doanh B2B',
  'Tài chính Ngân hàng',
  'Logistics & Supply Chain',
  'UI/UX Designer',
  'Thực tập sinh IT',
];

const SUGGESTED_QUERIES_EN = [
  'Java Backend',
  'React Frontend',
  'Fullstack Engineer',
  'Data Engineer',
  'DevOps / AWS',
  'Business Analyst',
  'Digital Marketing',
  'B2B Sales',
  'Finance & Banking',
  'Supply Chain & Logistics',
  'UI/UX Designer',
  'Software Intern',
];

function readRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(term: string) {
  const clean = term.trim();
  if (!clean) return;
  try {
    const prev = readRecentSearches().filter((s) => s.toLowerCase() !== clean.toLowerCase());
    localStorage.setItem(RECENT_KEY, JSON.stringify([clean, ...prev].slice(0, 5)));
  } catch {
    /* ignore storage quota errors */
  }
}

/** Calm editorial search console with nested radius math and clean recents/suggestions. */
export const SearchBar: React.FC<{
  keyword?: string;
  city?: string;
  cities?: string[];
  compact?: boolean;
  onSearch: (keyword: string, city: string) => void;
}> = ({ keyword = '', city = '', cities, compact = false, onSearch }) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const [kw, setKw] = useState(keyword);
  const [ct, setCt] = useState(city);
  const [focused, setFocused] = useState(false);
  const [recents, setRecents] = useState<string[]>(() => readRecentSearches());
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => setKw(keyword), [keyword]);
  useEffect(() => setCt(city), [city]);

  useEffect(() => {
    if (!focused) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [focused]);

  const cityOptions = useMemo(() => {
    const merged = new Set<string>([...(cities && cities.length > 0 ? cities : CITIES)]);
    if (ct && !merged.has(ct)) merged.add(ct);
    return Array.from(merged);
  }, [cities, ct]);

  const suggestions = useMemo(() => {
    const pool = isVi ? SUGGESTED_QUERIES_VI : SUGGESTED_QUERIES_EN;
    const q = kw.trim().toLowerCase();
    if (!q) return pool.slice(0, 6);
    return pool.filter((item) => item.toLowerCase().includes(q)).slice(0, 6);
  }, [kw, isVi]);

  const triggerSearch = (nextKw: string, nextCity: string) => {
    const trimmed = nextKw.trim();
    if (trimmed) {
      saveRecentSearch(trimmed);
      setRecents(readRecentSearches());
    }
    setFocused(false);
    onSearch(trimmed, nextCity);
  };

  const clearRecents = () => {
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {
      /* ignore */
    }
    setRecents([]);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div
        className={
          compact
            ? 'rounded-xl border border-slate-200/95 dark:border-slate-700/90 bg-white dark:bg-slate-900 shadow-soft-xs focus-within:ring-2 focus-within:ring-emerald-600/15 focus-within:border-emerald-600 dark:focus-within:border-emerald-400 transition-[border-color,box-shadow] duration-150'
            : 'rounded-2xl border border-slate-300/80 dark:border-slate-700/85 bg-white/95 dark:bg-[#1C1B19]/95 backdrop-blur-md shadow-[0_14px_38px_-10px_rgba(28,25,23,0.14),0_2px_6px_rgba(28,25,23,0.05)] dark:shadow-[0_18px_42px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(242,239,233,0.06)] focus-within:ring-4 focus-within:ring-emerald-600/12 dark:focus-within:ring-emerald-400/15 focus-within:border-emerald-600/80 dark:focus-within:border-emerald-400/80 transition-[background-color,border-color,box-shadow] duration-500 ease-in-out'
        }
      >
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            triggerSearch(kw, ct);
          }}
          className={`${compact ? 'p-1.5' : 'p-2'} flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-0`}
        >
          <div className="relative flex-1 min-w-0">
            <Search
              className={`${
                compact ? 'w-4 h-4 left-3' : 'w-4 h-4 left-3.5'
              } stroke-[1.5] text-slate-400 absolute top-1/2 -translate-y-1/2 pointer-events-none`}
            />
            <input
              value={kw}
              onFocus={() => setFocused(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setFocused(false);
              }}
              onChange={(e) => setKw(e.target.value)}
              placeholder={
                isVi
                  ? 'Chức vụ, kỹ năng, công ty…'
                  : 'Job title, skill, or company'
              }
              aria-label={isVi ? 'Từ khóa' : 'Keywords'}
              data-testid="search-keyword-input"
              className={`w-full ${
                compact ? 'h-9 pl-9 text-base sm:text-sm' : 'h-11 pl-10 text-base sm:text-[15px]'
              } pr-8 rounded-lg bg-transparent font-normal text-slate-900 dark:text-slate-50 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none`}
            />
            {kw && (
              <button
                type="button"
                aria-label={isVi ? 'Xóa từ khóa' : 'Clear keyword'}
                onClick={() => {
                  setKw('');
                  if (keyword) triggerSearch('', ct);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5 stroke-[1.5]" />
              </button>
            )}
          </div>
          <span className={`hidden sm:block w-px ${compact ? 'h-5' : 'h-6'} bg-slate-200 dark:bg-slate-800 mx-1`} />
          <div className={`relative ${compact ? 'sm:w-48' : 'sm:w-48 lg:w-52'}`}>
            <MapPin
              className="w-4 h-4 stroke-[1.5] left-3 text-slate-400 absolute top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <select
              value={ct}
              onChange={(e) => {
                const nextCity = e.target.value;
                setCt(nextCity);
                if (compact) triggerSearch(kw, nextCity);
              }}
              aria-label={isVi ? 'Địa điểm' : 'Location'}
              data-testid="search-city-select"
              className={`w-full ${
                compact ? 'h-9 pl-9 text-base sm:text-sm' : 'h-11 pl-9 text-base sm:text-sm'
              } pr-3 rounded-lg bg-transparent font-normal text-slate-700 dark:text-slate-200 focus:outline-none dark:[&>option]:bg-slate-900 cursor-pointer`}
            >
              <option value="">{isVi ? 'Tất cả thành phố' : 'All cities'}</option>
              {cityOptions.map((c) => (
                <option key={c} value={c}>
                  {getCityLabel(c, language)}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            data-testid="search-submit-btn"
            className={`sm:ml-1.5 ${
              compact ? 'h-9 px-4 text-xs sm:text-sm rounded-lg' : 'h-11 px-5 text-sm rounded-xl'
            } bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(28,25,23,0.1)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_1px_2px_rgba(0,0,0,0.3)] inline-flex items-center justify-center gap-1.5 transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.98] shrink-0 cursor-pointer`}
          >
            {isVi ? 'Tìm kiếm' : 'Search'}
            <ArrowRight className="w-4 h-4 stroke-[1.5]" />
          </button>
        </form>
      </div>

      {/* Suggestions & Recent Searches Dropdown */}
      {focused && (recents.length > 0 || suggestions.length > 0) && (
        <div
          data-testid="search-suggestions-dropdown"
          className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200/95 dark:border-slate-800 rounded-2xl shadow-soft-lg dark:shadow-[0_20px_44px_rgba(0,0,0,0.5)] p-3.5 z-40 space-y-3 text-left animate-dialog-in"
        >
          {recents.length > 0 && !kw.trim() && (
            <div>
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5 stroke-[1.5]" />
                  {isVi ? 'Tìm kiếm gần đây' : 'Recent searches'}
                </span>
                <button
                  type="button"
                  onClick={clearRecents}
                  className="text-xs text-slate-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer transition-colors duration-150"
                >
                  {isVi ? 'Xóa lịch sử' : 'Clear'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recents.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setKw(item);
                      triggerSearch(item, ct);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors duration-150 cursor-pointer"
                  >
                    <Clock className="w-3 h-3 stroke-[1.5] text-slate-400" />
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {suggestions.length > 0 && (
            <div>
              <span className="block px-1 mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                {isVi ? 'Gợi ý phổ biến' : 'Popular queries'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setKw(item);
                      triggerSearch(item, ct);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 text-xs text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 transition-colors duration-150 cursor-pointer"
                  >
                    <Search className="w-3 h-3 stroke-[1.5] text-slate-400" />
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
