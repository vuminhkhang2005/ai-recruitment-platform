import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Globe2, LayoutTemplate, Wand2, X } from 'lucide-react';
import type { CvTemplateItem } from '../../lib/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { CvA4Preview } from './CvA4Preview';
import { normalizeCvContent } from './cvBuilderDefaults';

interface CvTemplateGalleryModalProps {
  templates: CvTemplateItem[];
  loading?: boolean;
  onClose: () => void;
  onApplyWithSample: (tpl: CvTemplateItem) => void;
  onApplyLayoutOnly: (tpl: CvTemplateItem) => void;
}

const CATEGORIES = [
  { key: 'all', vi: 'Tất cả ngành', en: 'All Industries' },
  { key: 'IT', vi: 'CNTT / Phần mềm', en: 'IT / Software' },
  { key: 'FRESHER', vi: 'Fresher / Thực tập', en: 'Fresher / Intern' },
  { key: 'DATA', vi: 'AI & Data', en: 'AI & Data' },
  { key: 'MARKETING', vi: 'Marketing', en: 'Marketing' },
  { key: 'FINANCE', vi: 'Tài chính - Kiểm toán', en: 'Finance & Audit' },
  { key: 'BUSINESS', vi: 'Kinh doanh B2B', en: 'B2B Sales' },
  { key: 'DESIGN', vi: 'Thiết kế UI/UX', en: 'Product Design' },
];

export const CvTemplateGalleryModal: React.FC<CvTemplateGalleryModalProps> = ({
  templates,
  loading = false,
  onClose,
  onApplyWithSample,
  onApplyLayoutOnly,
}) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';

  const [langFilter, setLangFilter] = useState<'all' | 'vi' | 'en'>('all');
  const [catFilter, setCatFilter] = useState<string>('all');

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const filtered = useMemo(() => {
    return templates.filter((t) => {
      if (langFilter !== 'all' && t.language.toLowerCase() !== langFilter) return false;
      if (catFilter !== 'all' && t.category.toUpperCase() !== catFilter) return false;
      return true;
    });
  }, [templates, langFilter, catFilter]);

  const viCount = templates.filter((t) => t.language.toLowerCase() === 'vi').length;
  const enCount = templates.filter((t) => t.language.toLowerCase() === 'en').length;

  const modalNode = (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      data-testid="cv-template-gallery-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl w-full max-w-6xl max-h-[90vh] flex flex-col shadow-soft-xl overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-[#1C1B19]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#EDF6F2] dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <LayoutTemplate className="w-4 h-4 stroke-[1.5]" />
            </span>
            <div className="min-w-0">
              <h2 className="font-editorial text-lg sm:text-xl font-medium text-slate-900 dark:text-slate-50 leading-tight truncate">
                {isVi ? 'Kho mẫu CV chuẩn ATS (VI & EN)' : 'ATS CV Templates (VI & EN)'}
              </h2>
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isVi
                  ? 'Chọn mẫu kèm nội dung mẫu điền sẵn để sửa nhanh, hoặc chỉ đổi giao diện giữ nguyên nội dung của bạn.'
                  : 'Use a template with ready-to-edit sample content, or switch layout while preserving your current data.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isVi ? 'Đóng' : 'Close'}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {/* Filters */}
        <div className="px-4 py-2.5 sm:px-6 sm:py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-3 bg-[#FAF9F5] dark:bg-[#171614]/80">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-700 w-fit max-w-full overflow-x-auto">
            {[
              { key: 'all' as const, label: isVi ? `Tất cả (${templates.length})` : `All (${templates.length})` },
              { key: 'vi' as const, label: `Tiếng Việt (${viCount})` },
              { key: 'en' as const, label: `English (${enCount})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                data-testid={`tpl-filter-lang-${tab.key}`}
                onClick={() => setLangFilter(tab.key)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  langFilter === tab.key
                    ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] shadow-soft-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap sm:flex-wrap pb-0.5 sm:pb-0 -mx-1 px-1 sm:mx-0 sm:px-0">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setCatFilter(c.key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border cursor-pointer ${
                  catFilter === c.key
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-300'
                    : 'bg-white dark:bg-[#1C1B19] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400'
                }`}
              >
                {isVi ? c.vi : c.en}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-500">
              {isVi ? 'Đang tải kho mẫu CV...' : 'Loading CV templates...'}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              {isVi ? 'Không có mẫu CV nào khớp bộ lọc hiện tại.' : 'No CV templates match this filter.'}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((tpl) => {
                const sample = normalizeCvContent(tpl.sampleContent);
                const tplLang: 'vi' | 'en' = tpl.language.toLowerCase() === 'en' ? 'en' : 'vi';
                return (
                  <div
                    key={tpl.slug}
                    data-testid={`cv-template-card-${tpl.slug}`}
                    className="group bg-white dark:bg-[#171614] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-soft-xs hover:shadow-soft-lg hover:border-emerald-500/70 transition-colors flex flex-col"
                  >
                    {/* Live Miniature A4 Preview */}
                    <div className="relative h-56 bg-[#F4F2EC] dark:bg-[#12110F] overflow-hidden border-b border-slate-200/90 dark:border-slate-800 p-3">
                      <div className="origin-top-left w-[720px] scale-[0.41] sm:scale-[0.44] pointer-events-none select-none shadow-md">
                        <CvA4Preview
                          content={sample}
                          layout={tpl.layoutKey}
                          accentColor={tpl.accentColor}
                          fontFamily={tpl.fontFamily}
                          cvLanguage={tplLang}
                          interactive={false}
                        />
                      </div>
                      <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase bg-slate-900/80 text-white backdrop-blur-sm">
                          <Globe2 className="w-3 h-3" />
                          {tplLang.toUpperCase()}
                        </span>
                        <span
                          className="w-5 h-5 rounded-full border-2 border-white shadow"
                          style={{ backgroundColor: tpl.accentColor }}
                          title={tpl.accentColor}
                        />
                      </div>
                    </div>

                    {/* Metadata + Actions */}
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F2EFE9] leading-snug min-h-[2.5rem] line-clamp-2">
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 flex-1">
                        {tpl.description}
                      </p>

                      {tpl.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2.5">
                          {tpl.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          data-testid={`btn-use-template-sample-${tpl.slug}`}
                          onClick={() => onApplyWithSample(tpl)}
                          className="w-full px-3 py-2 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Wand2 className="w-3.5 h-3.5" />
                          <span>{isVi ? 'Dùng mẫu + nội dung gợi ý' : 'Use with Sample Content'}</span>
                        </button>
                        <button
                          type="button"
                          data-testid={`btn-use-template-layout-${tpl.slug}`}
                          onClick={() => onApplyLayoutOnly(tpl)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151513] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isVi ? 'Chỉ áp dụng bố cục & màu sắc' : 'Apply Layout & Color Only'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
