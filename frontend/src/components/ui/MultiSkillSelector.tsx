import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus, Sparkles, Tag, X } from 'lucide-react';
import { skillApi } from '../../lib/api';
import type { PublicSkill, SkillMatchMode } from '../../lib/types';
import { useLanguage } from '../../i18n/LanguageContext';

let cachedSkillsPromise: Promise<PublicSkill[]> | null = null;
function loadPublicSkills(): Promise<PublicSkill[]> {
  if (!cachedSkillsPromise) {
    cachedSkillsPromise = skillApi.list(undefined, 200).catch(() => {
      cachedSkillsPromise = null;
      return [];
    });
  }
  return cachedSkillsPromise;
}

const DEFAULT_QUICK_SKILLS = [
  'Java',
  'Spring Boot',
  'React',
  'Docker',
  'Python',
  'MySQL',
  'Digital Marketing',
  'Financial Accounting',
  'B2B Sales',
  'Supply Chain Management',
  'Figma',
];

export interface MultiSkillSelectorProps {
  selectedSkills: string[];
  matchMode: SkillMatchMode;
  onChangeSkills: (skills: string[]) => void;
  onChangeMatchMode: (mode: SkillMatchMode) => void;
  tone?: 'emerald' | 'indigo';
  /** Render quick-pick chips inline below the input (default: false — shown cleanly inside the focus dropdown instead to avoid visual clutter). */
  showQuickPicks?: boolean;
  /** Always show AND/OR toggle even when 0 skills are selected (default: false — shown automatically as soon as >= 1 skill is picked). */
  alwaysShowModeToggle?: boolean;
  placeholder?: string;
  compact?: boolean;
  testIdPrefix?: string;
}

export const MultiSkillSelector: React.FC<MultiSkillSelectorProps> = ({
  selectedSkills,
  matchMode,
  onChangeSkills,
  onChangeMatchMode,
  tone = 'emerald',
  showQuickPicks = false,
  alwaysShowModeToggle = false,
  placeholder,
  compact = false,
  testIdPrefix = 'multi-skill',
}) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';

  const [catalog, setCatalog] = useState<PublicSkill[]>([]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const latestSkillsRef = useRef<string[]>(selectedSkills);
  const selectedSkillsKey = selectedSkills.join('\u0001');
  useEffect(() => {
    latestSkillsRef.current = selectedSkills;
  }, [selectedSkillsKey]);

  useEffect(() => {
    let active = true;
    loadPublicSkills().then((list) => {
      if (active) setCatalog(list);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const selectedLower = useMemo(
    () => new Set(selectedSkills.map((s) => s.toLowerCase())),
    [selectedSkills]
  );

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog
      .filter((s) => !selectedLower.has(s.name.toLowerCase()))
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q))
      .slice(0, 12);
  }, [catalog, query, selectedLower]);

  const safeHighlightIdx = suggestions.length > 0 ? Math.min(highlightIdx, suggestions.length - 1) : 0;

  const commitSkills = (next: string[]) => {
    latestSkillsRef.current = next;
    setHighlightIdx(0);
    onChangeSkills(next);
  };

  const addSkill = (raw: string, shouldFocusInput = true) => {
    const clean = raw.trim();
    const current = latestSkillsRef.current;
    if (!clean || current.length >= 15) return;
    if (current.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setQuery('');
      return;
    }
    commitSkills([...current, clean]);
    setQuery('');
    if (shouldFocusInput) {
      inputRef.current?.focus();
    }
  };

  const removeSkill = (name: string) => {
    commitSkills(latestSkillsRef.current.filter((s) => s.toLowerCase() !== name.toLowerCase()));
  };

  const toggleSkill = (name: string) => {
    setOpen(false);
    if (latestSkillsRef.current.some((s) => s.toLowerCase() === name.toLowerCase())) {
      removeSkill(name);
    } else {
      addSkill(name, false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setHighlightIdx((i) => (suggestions.length > 0 ? (i + 1) % suggestions.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((i) => (suggestions.length > 0 ? (i - 1 + suggestions.length) % suggestions.length : 0));
    } else if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (open && suggestions.length > 0 && query.trim()) {
        // Prefer exact match if typed, otherwise highlighted suggestion
        const exact = suggestions.find((s) => s.name.toLowerCase() === query.trim().toLowerCase());
        addSkill(exact ? exact.name : suggestions[safeHighlightIdx]?.name ?? query.trim());
      } else if (query.trim()) {
        addSkill(query.trim());
      }
    } else if (e.key === 'Backspace' && !query && selectedSkills.length > 0) {
      removeSkill(selectedSkills[selectedSkills.length - 1]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const isIndigo = tone === 'indigo';
  const ringCls = isIndigo
    ? 'focus-within:border-indigo-500 focus-within:ring-indigo-500/20'
    : 'focus-within:border-emerald-500 focus-within:ring-emerald-500/20';
  const chipCls = isIndigo
    ? 'bg-indigo-600 text-white'
    : 'bg-emerald-600 text-white';
  const modeActiveCls = isIndigo
    ? 'bg-indigo-600 text-white shadow-soft-xs'
    : 'bg-emerald-600 text-white shadow-soft-xs';
  const accentText = isIndigo
    ? 'text-indigo-600 dark:text-indigo-400'
    : 'text-emerald-600 dark:text-emerald-400';

  const quickPicks = useMemo(() => {
    if (catalog.length > 0) {
      // Blend top tech + non-IT skills from DB so users see multi-industry coverage
      const preferred = DEFAULT_QUICK_SKILLS.filter((name) =>
        catalog.some((c) => c.name.toLowerCase() === name.toLowerCase())
      );
      if (preferred.length >= 6) return preferred.slice(0, 8);
      return catalog.slice(0, 8).map((c) => c.name);
    }
    return DEFAULT_QUICK_SKILLS.slice(0, 8);
  }, [catalog]);

  const showModeToggle = alwaysShowModeToggle || selectedSkills.length > 0;

  return (
    <div ref={containerRef} className="space-y-2" data-testid={`${testIdPrefix}-container`}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        {/* Multi-skill tag input box */}
        <div
          onClick={() => {
            inputRef.current?.focus();
            setOpen(true);
          }}
          className={`relative flex-1 min-w-0 flex flex-wrap items-center gap-1.5 px-3 ${
            compact ? 'py-1 min-h-[38px]' : 'py-1.5 min-h-[42px]'
          } rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus-within:ring-2 transition-all cursor-text ${ringCls}`}
        >
          <Tag className={`w-3.5 h-3.5 shrink-0 ${selectedSkills.length > 0 ? accentText : 'text-slate-400'}`} />

          {selectedSkills.map((skill) => (
            <span
              key={skill}
              data-testid={`${testIdPrefix}-chip-${skill.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              className={`inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-lg text-xs font-semibold ${chipCls}`}
            >
              <span>{skill}</span>
              <button
                type="button"
                aria-label={isVi ? `Xóa ${skill}` : `Remove ${skill}`}
                onClick={(e) => {
                  e.stopPropagation();
                  removeSkill(skill);
                }}
                className="p-0.5 rounded hover:bg-black/15 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          <input
            ref={inputRef}
            type="text"
            data-testid={`${testIdPrefix}-input`}
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlightIdx(0);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedSkills.length === 0
                ? placeholder ||
                  (isVi
                    ? 'Lọc theo kỹ năng (VD: Java, Marketing, Kế toán...)'
                    : 'Filter by skills (e.g. Java, Marketing, Accounting...)')
                : isVi
                ? 'Thêm kỹ năng...'
                : 'Add skill...'
            }
            aria-label={isVi ? 'Lọc theo nhiều kỹ năng' : 'Filter by multiple skills'}
            className="flex-1 min-w-[130px] bg-transparent text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none py-0.5"
          />

          {selectedSkills.length > 0 && (
            <button
              type="button"
              data-testid={`${testIdPrefix}-clear`}
              onClick={(e) => {
                e.stopPropagation();
                commitSkills([]);
                setQuery('');
                setOpen(false);
              }}
              className="text-[11px] font-semibold text-slate-400 hover:text-rose-500 px-1.5 py-0.5 rounded-md transition-colors shrink-0"
              title={isVi ? 'Xóa tất cả kỹ năng' : 'Clear all skills'}
            >
              {isVi ? 'Xóa' : 'Clear'}
            </button>
          )}

          {/* Autocomplete & Quick-Pick Popover Dropdown */}
          {open && (suggestions.length > 0 || query.trim().length > 0 || quickPicks.length > 0) && (
            <div
              role="listbox"
              data-testid={`${testIdPrefix}-dropdown`}
              className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-soft-xl max-h-72 overflow-y-auto p-2 space-y-2"
            >
              {/* Popular multi-industry quick-pick pills shown inside the dropdown when query is empty */}
              {!query.trim() && !showQuickPicks && quickPicks.length > 0 && (
                <div className="px-1.5 pt-1 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] font-semibold text-slate-400 mb-1.5 flex items-center gap-1">
                    <Sparkles className={`w-3 h-3 ${accentText}`} />
                    {isVi ? 'Kỹ năng phổ biến' : 'Popular skills'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickPicks.map((name) => {
                      const active = selectedLower.has(name.toLowerCase());
                      return (
                        <button
                          key={name}
                          type="button"
                          data-testid={`${testIdPrefix}-quick-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            if (active) removeSkill(name);
                            else addSkill(name, false);
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                            active
                              ? isIndigo
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500'
                          }`}
                        >
                          {active ? <Check className="w-3 h-3" /> : <Plus className="w-2.5 h-2.5 opacity-60" />}
                          <span>{name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-0.5">
                {suggestions.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={idx === highlightIdx}
                    data-testid={`${testIdPrefix}-option-${item.slug}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      addSkill(item.name);
                    }}
                    onMouseEnter={() => setHighlightIdx(idx)}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                      idx === highlightIdx
                        ? isIndigo
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200'
                          : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="font-semibold flex items-center gap-1.5 truncate">
                      <Plus className={`w-3.5 h-3.5 shrink-0 ${accentText}`} />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {item.openJobsCount} {isVi ? 'việc' : 'jobs'}
                    </span>
                  </button>
                ))}

                {query.trim() &&
                  !suggestions.some((s) => s.name.toLowerCase() === query.trim().toLowerCase()) &&
                  !selectedLower.has(query.trim().toLowerCase()) && (
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        addSkill(query.trim());
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {isVi ? `Thêm kỹ năng "${query.trim()}"` : `Add skill "${query.trim()}"`}
                    </button>
                  )}
              </div>
            </div>
          )}
        </div>

        {/* Clean Match Mode Toggle — only revealed once user selects skills (or alwaysShowModeToggle) */}
        {showModeToggle && (
          <div
            className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 self-start sm:self-center"
            role="group"
            aria-label={isVi ? 'Chế độ khớp nhiều kỹ năng' : 'Multi-skill match mode'}
          >
            <button
              type="button"
              data-testid={`${testIdPrefix}-mode-all`}
              onClick={() => onChangeMatchMode('ALL')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap ${
                matchMode === 'ALL'
                  ? modeActiveCls
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={
                isVi
                  ? 'Chỉ hiển thị kết quả có đầy đủ tất cả kỹ năng đã chọn'
                  : 'Show results matching ALL selected skills'
              }
            >
              {isVi ? 'Khớp tất cả' : 'Match all'}
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-mode-any`}
              onClick={() => onChangeMatchMode('ANY')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap ${
                matchMode === 'ANY'
                  ? modeActiveCls
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={
                isVi
                  ? 'Hiển thị kết quả có ít nhất 1 trong các kỹ năng đã chọn'
                  : 'Show results matching ANY selected skill'
              }
            >
              {isVi ? 'Khớp bất kỳ' : 'Match any'}
            </button>
          </div>
        )}
      </div>

      {/* Optional inline quick-picks (used only inside explicitly-expanded panels like HomePage picker) */}
      {showQuickPicks && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[11px] font-medium text-slate-400 mr-0.5">
            {isVi ? 'Phổ biến:' : 'Popular:'}
          </span>
          {quickPicks.map((name) => {
            const active = selectedLower.has(name.toLowerCase());
            return (
              <button
                key={name}
                type="button"
                data-testid={`${testIdPrefix}-quick-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                onClick={() => toggleSkill(name)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                  active
                    ? isIndigo
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500'
                }`}
              >
                {active ? <Check className="w-3 h-3" /> : <Plus className="w-2.5 h-2.5 opacity-60" />}
                <span>{name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
