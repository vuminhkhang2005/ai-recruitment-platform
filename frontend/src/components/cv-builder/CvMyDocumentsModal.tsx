import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Copy,
  Download,
  FileEdit,
  FileText,
  FolderOpen,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { CvDocumentItem } from '../../lib/types';
import { formatDate } from '../../lib/format';
import { useLanguage } from '../../i18n/LanguageContext';
import { btnPrimary } from '../ui/primitives';
import { LAYOUT_OPTIONS } from './cvBuilderDefaults';

interface CvMyDocumentsModalProps {
  documents: CvDocumentItem[];
  currentDocId: number | null;
  busy?: boolean;
  onClose: () => void;
  onSelect: (doc: CvDocumentItem) => void;
  onCreateNew: () => void;
  onDuplicate: (doc: CvDocumentItem) => void;
  onDownloadPdf: (doc: CvDocumentItem) => void;
  onDelete: (doc: CvDocumentItem) => void;
}

const SOURCE_LABELS = {
  vi: { SCRATCH: 'Tạo từ đầu', TEMPLATE: 'Từ mẫu sẵn', PDF_IMPORT: 'Nhập PDF bằng AI' },
  en: { SCRATCH: 'From Scratch', TEMPLATE: 'From Template', PDF_IMPORT: 'AI PDF Import' },
} as const;

export const CvMyDocumentsModal: React.FC<CvMyDocumentsModalProps> = ({
  documents,
  currentDocId,
  busy = false,
  onClose,
  onSelect,
  onCreateNew,
  onDuplicate,
  onDownloadPdf,
  onDelete,
}) => {
  const { language } = useLanguage();
  const lang: 'vi' | 'en' = language === 'en' ? 'en' : 'vi';
  const isVi = lang === 'vi';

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

  const modalNode = (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      data-testid="cv-my-documents-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-soft-xl overflow-hidden">
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#EDF6F2] dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <FolderOpen className="w-4 h-4 stroke-[1.5]" />
            </span>
            <div className="min-w-0">
              <h2 className="font-editorial text-lg sm:text-xl font-medium text-slate-900 dark:text-slate-50 leading-tight">
                {isVi ? `CV đã tạo trên hệ thống (${documents.length})` : `My Online CVs (${documents.length})`}
              </h2>
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isVi
                  ? 'Mở lại bất kỳ CV nào để chỉnh sửa, nhân bản hoặc tải file PDF.'
                  : 'Re-open any saved CV to edit, duplicate for another role, or export PDF.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={onCreateNew} className={`${btnPrimary} !py-2 !px-3 !text-xs`}>
              <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>{isVi ? 'Tạo CV mới' : 'New CV'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isVi ? 'Đóng' : 'Close'}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {documents.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <FileText className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {isVi ? 'Bạn chưa lưu CV trực tuyến nào.' : 'You have no saved online CVs yet.'}
              </p>
              <p className="text-xs text-slate-500">
                {isVi
                  ? 'Hãy tạo CV từ đầu, chọn từ kho mẫu VI/EN hoặc nhập tệp PDF bằng AI rồi bấm Lưu.'
                  : 'Create from scratch, pick a VI/EN template, or import from PDF with AI and click Save.'}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-800 overflow-hidden">
              {documents.map((doc) => {
                const isCurrent = doc.id === currentDocId;
                const srcLabel = SOURCE_LABELS[lang][doc.sourceType] ?? doc.sourceType;
                return (
                  <div
                    key={doc.id}
                    data-testid={`saved-cv-doc-${doc.id}`}
                    className={`p-4 transition-colors flex flex-wrap items-center gap-3 ${
                      isCurrent
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/25'
                        : 'hover:bg-[#FAF9F5] dark:hover:bg-[#23221F]'
                    }`}
                  >
                    <span
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-white shrink-0 shadow-soft-xs"
                      style={{ backgroundColor: doc.accentColor || '#15614B' }}
                    >
                      <FileText className="w-5 h-5" />
                    </span>

                    <div className="flex-1 min-w-[200px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-semibold text-slate-900 dark:text-[#F2EFE9]">{doc.title}</p>
                        <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {(doc.cvLanguage || 'vi').toUpperCase()}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                          {srcLabel}
                        </span>
                        {doc.isDefaultCv && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            {isVi ? 'CV mặc định' : 'Default CV'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {doc.content?.personal?.fullName || '—'} ·{' '}
                        {(() => {
                          const opt = LAYOUT_OPTIONS.find((o) => o.key === doc.templateKey);
                          return opt ? (isVi ? opt.labelVi : opt.labelEn) : doc.templateKey;
                        })()}{' '}
                        · {isVi ? 'Cập nhật ' : 'Updated '}
                        {formatDate(doc.updatedAt, lang)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid={`btn-edit-doc-${doc.id}`}
                        disabled={busy}
                        onClick={() => onSelect(doc)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <FileEdit className="w-3.5 h-3.5" />
                        {isVi ? 'Mở sửa' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        data-testid={`btn-duplicate-doc-${doc.id}`}
                        disabled={busy}
                        onClick={() => onDuplicate(doc)}
                        title={isVi ? 'Nhân bản CV' : 'Duplicate CV'}
                        aria-label={isVi ? `Nhân bản ${doc.title}` : `Duplicate ${doc.title}`}
                        className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onDownloadPdf(doc)}
                        title={isVi ? 'Tải file PDF' : 'Download PDF'}
                        aria-label={isVi ? `Tải PDF ${doc.title}` : `Download PDF ${doc.title}`}
                        className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-testid={`btn-delete-doc-${doc.id}`}
                        disabled={busy}
                        onClick={() => onDelete(doc)}
                        title={isVi ? 'Xóa CV' : 'Delete CV'}
                        aria-label={isVi ? `Xóa ${doc.title}` : `Delete ${doc.title}`}
                        className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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
