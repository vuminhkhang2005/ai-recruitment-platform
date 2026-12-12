import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock, MapPin, Search, Sparkles, X } from 'lucide-react';
import { CITIES } from '../../lib/format';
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

/** Search console: clean elevated frame with keyword autocomplete/recents, city selector, and primary CTA. */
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
            ? 'rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-soft-xs focus-within:border-emerald-500/80 focus-within:ring-2 focus-within:ring-emerald-500/15 transition-all'
            : 'rounded-2xl border border-slate-200/85 dark:border-slate-700/80 bg-white dark:bg-slate-900/95 shadow-soft-lg ring-1 ring-slate-900/[0.03] focus-within:border-emerald-500/80 focus-within:ring-4 focus-within:ring-emerald-500/12 transition-all'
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
                compact ? 'w-4 h-4 left-3.5' : 'w-5 h-5 left-4'
              } text-emerald-600 dark:text-emerald-400 absolute top-1/2 -translate-y-1/2 pointer-events-none`}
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
                  ? 'Tìm chức vụ, kỹ năng hoặc công ty…'
                  : 'Search by job title, skill, or company...'
              }
              aria-label={isVi ? 'Từ khóa' : 'Keywords'}
              data-testid="search-keyword-input"
              className={`w-full ${
                compact ? 'h-10 pl-10 text-sm' : 'h-12 pl-12 text-sm sm:text-[15px]'
              } pr-8 rounded-xl bg-transparent font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none`}
            />
            {kw && (
              <button
                type="button"
                aria-label={isVi ? 'Xóa từ khóa' : 'Clear keyword'}
                onClick={() => {
                  setKw('');
                  if (keyword) triggerSearch('', ct);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <span className={`hidden sm:block w-px ${compact ? 'h-6' : 'h-7'} bg-slate-200 dark:bg-slate-700 mx-1.5`} />
          <div className={`relative ${compact ? 'sm:w-48' : 'sm:w-52'}`}>
            <MapPin
              className={`${
                compact ? 'w-4 h-4 left-3' : 'w-4 h-4 left-3.5'
              } text-slate-400 absolute top-1/2 -translate-y-1/2 pointer-events-none`}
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
                compact ? 'h-10 pl-9 text-xs sm:text-sm' : 'h-12 pl-10 text-sm'
              } pr-3 rounded-xl bg-transparent font-medium text-slate-700 dark:text-slate-200 focus:outline-none dark:[&>option]:bg-slate-900 cursor-pointer`}
            >
              <option value="">{isVi ? 'Tất cả thành phố' : 'All Cities'}</option>
              {cityOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            data-testid="search-submit-btn"
            className={`sm:ml-1.5 ${
              compact ? 'h-10 px-5 text-xs sm:text-sm' : 'h-12 px-6 text-sm'
            } rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-soft-xs inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] shrink-0 cursor-pointer`}
          >
            {isVi ? 'Tìm kiếm' : 'Search'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Lightweight Suggestions & Recent Searches Dropdown */}
      {focused && (recents.length > 0 || suggestions.length > 0) && (
        <div
          data-testid="search-suggestions-dropdown"
          className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-soft-xl p-3 z-40 space-y-2.5 text-left"
        >
          {recents.length > 0 && !kw.trim() && (
            <div>
              <div className="flex items-center justify-between px-1 mb-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <Clock className="w-3 h-3" />
                  {isVi ? 'Tìm kiếm gần đây' : 'Recent Searches'}
                </span>
                <button
                  type="button"
                  onClick={clearRecents}
                  className="text-[11px] font-semibold text-slate-400 hover:text-rose-500 cursor-pointer"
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
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    <Clock className="w-3 h-3 text-slate-400" />
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {suggestions.length > 0 && (
            <div>
              <span className="inline-flex items-center gap-1 px-1 mb-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-emerald-500" />
                {isVi ? 'Gợi ý phổ biến' : 'Popular Suggestions'}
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
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    <Search className="w-3 h-3 text-emerald-500" />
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
