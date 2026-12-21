import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileText,
  GraduationCap,
  Briefcase,
  Tag,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { cvBuilderApi } from '../../lib/api';
import type { CvItem, CvLayoutKey, ImportPdfCvResponse } from '../../lib/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { ErrorBox, btnPrimary, btnSecondary } from '../ui/primitives';
import { LAYOUT_OPTIONS } from './cvBuilderDefaults';

interface CvPdfImportModalProps {
  existingCvs: CvItem[];
  onClose: () => void;
  onImported: (result: ImportPdfCvResponse, chosenLayout: CvLayoutKey) => void;
}

export const CvPdfImportModal: React.FC<CvPdfImportModalProps> = ({
  existingCvs,
  onClose,
  onImported,
}) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';

  const [mode, setMode] = useState<'upload' | 'existing' | 'text'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [selectedCvId, setSelectedCvId] = useState<number | null>(existingCvs[0]?.id ?? null);
  const [rawText, setRawText] = useState('');
  const [chosenLayout, setChosenLayout] = useState<CvLayoutKey>('MODERN_SIDEBAR');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ImportPdfCvResponse | null>(null);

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

  const handleAnalyze = async () => {
    setError(null);
    if (mode === 'upload' && !file) {
      setError(isVi ? 'Vui lòng chọn file CV (PDF, DOCX hoặc TXT) trước khi bóc tách.' : 'Please select a CV file (PDF, DOCX, or TXT) first.');
      return;
    }
    if (mode === 'existing' && !selectedCvId) {
      setError(isVi ? 'Vui lòng chọn 1 CV đã tải lên từ hồ sơ của bạn.' : 'Please choose one of your uploaded CVs.');
      return;
    }
    if (mode === 'text' && rawText.trim().length < 25) {
      setError(isVi ? 'Vui lòng dán nội dung CV (ít nhất 25 ký tự) để AI bóc tách.' : 'Please paste CV text (at least 25 characters).');
      return;
    }

    setLoading(true);
    try {
      const res = await cvBuilderApi.importPdf({
        file: mode === 'upload' ? file : null,
        cvId: mode === 'existing' ? selectedCvId : null,
        rawText: mode === 'text' ? rawText : null,
      });
      setParsed(res);
    } catch (err) {
      setError((err as Error).message || (isVi ? 'Không thể bóc tách nội dung file CV.' : 'Failed to parse CV file.'));
    } finally {
      setLoading(false);
    }
  };

  const modalNode = (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      data-testid="cv-pdf-import-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-soft-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-[#1C1B19]">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-[#EDF6F2] dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Cpu className="w-4 h-4 stroke-[1.5]" />
            </span>
            <div>
              <h2 className="font-editorial text-xl font-medium text-slate-900 dark:text-slate-50 leading-tight">
                {isVi ? 'Nhập CV từ PDF / DOCX bằng AI' : 'Import from PDF / DOCX Resume'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isVi
                  ? 'Hệ thống đọc tệp PDF của bạn, bóc tách từng mục và đổ thẳng vào mẫu CV để chỉnh sửa.'
                  : 'Extracts contact info, experience, education, projects & skills into the live CV editor.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isVi ? 'Đóng' : 'Close'}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {!parsed ? (
            <>
              {/* Source mode tabs */}
              <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#FAF9F5] dark:bg-[#151513] border border-slate-200/90 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setMode('upload');
                    setError(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    mode === 'upload'
                      ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] shadow-soft-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  {isVi ? 'Tải file PDF / DOCX từ máy' : 'Upload PDF / DOCX'}
                </button>
                {existingCvs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('existing');
                      setError(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      mode === 'existing'
                        ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] shadow-soft-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {isVi ? `CV đã tải lên (${existingCvs.length})` : `My Uploaded CVs (${existingCvs.length})`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMode('text');
                    setError(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    mode === 'text'
                      ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] shadow-soft-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  {isVi ? 'Dán văn bản CV' : 'Paste Resume Text'}
                </button>
              </div>

              {mode === 'upload' && (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const dropped = e.dataTransfer.files?.[0];
                    if (!dropped) return;
                    if (dropped.size > 5 * 1024 * 1024) {
                      setError(isVi ? 'Tệp CV vượt quá giới hạn tối đa 5MB.' : 'CV file exceeds the 5MB maximum size.');
                      setFile(null);
                      return;
                    }
                    setFile(dropped);
                    setError(null);
                  }}
                  className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-7 text-center hover:border-emerald-500 dark:hover:border-emerald-500/70 transition-colors bg-[#FAF9F5]/80 dark:bg-[#161513]"
                >
                  <input
                    id="cv-builder-import-file"
                    data-testid="cv-builder-import-file-input"
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    className="hidden"
                    onChange={(e) => {
                      const picked = e.target.files?.[0] ?? null;
                      if (picked && picked.size > 5 * 1024 * 1024) {
                        setError(isVi ? 'Tệp CV vượt quá giới hạn tối đa 5MB.' : 'CV file exceeds the 5MB maximum size.');
                        setFile(null);
                        return;
                      }
                      setFile(picked);
                      setError(null);
                    }}
                  />
                  <label htmlFor="cv-builder-import-file" className="cursor-pointer block space-y-2">
                    <div className="w-11 h-11 mx-auto rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                      <Upload className="w-5 h-5 stroke-[1.5]" />
                    </div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {file
                        ? file.name
                        : isVi
                        ? 'Nhấn để chọn tệp CV (PDF / DOCX) hoặc kéo thả vào đây'
                        : 'Click to choose your CV file (PDF / DOCX) or drop here'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isVi
                        ? 'Hỗ trợ đầy đủ CV tiếng Việt (Unicode/2 cột) và tiếng Anh · Tối đa 5MB'
                        : 'Supports Vietnamese (2-column/Unicode) & English resumes · Max 5MB'}
                    </p>
                  </label>
                </div>
              )}

              {mode === 'existing' && (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {existingCvs.map((cv) => (
                    <label
                      key={cv.id}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                        selectedCvId === cv.id
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40'
                          : 'border-slate-200 dark:border-slate-800 hover:border-emerald-300'
                      }`}
                    >
                      <input
                        type="radio"
                        checked={selectedCvId === cv.id}
                        onChange={() => setSelectedCvId(cv.id)}
                        className="accent-emerald-600"
                      />
                      <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {cv.title || cv.fileName}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">{cv.fileName}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {mode === 'text' && (
                <div>
                  <textarea
                    rows={8}
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder={
                      isVi
                        ? 'Dán toàn bộ nội dung CV của bạn (Họ tên, liên hệ, kinh nghiệm làm việc, học vấn, kỹ năng, dự án)...'
                        : 'Paste your full resume text (Name, contact, work experience, education, skills, projects)...'
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FAF9F5]/80 dark:bg-[#161513] px-4 py-3 text-xs text-slate-800 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              {error && <ErrorBox message={error} />}

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                <button type="button" onClick={onClose} className={btnSecondary}>
                  {isVi ? 'Hủy' : 'Cancel'}
                </button>
                <button
                  type="button"
                  data-testid="btn-run-ai-pdf-import"
                  disabled={loading}
                  onClick={handleAnalyze}
                  className={btnPrimary}
                >
                  <Wand2 className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  {loading
                    ? isVi
                      ? 'AI đang bóc tách nội dung...'
                      : 'AI is extracting content...'
                    : isVi
                    ? 'Bóc tách bằng AI ngay'
                    : 'Extract with AI'}
                </button>
              </div>
            </>
          ) : (
            /* Step 2: Review Extracted Fields & Choose Target Template Layout */
            <div className="space-y-4" data-testid="cv-pdf-import-preview">
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                      {isVi ? 'AI bóc tách thành công từ ' : 'Successfully extracted from '}
                      <span className="underline">{parsed.fileName}</span>
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">
                      {isVi ? 'Ngôn ngữ phát hiện:' : 'Detected language:'}{' '}
                      <strong>{parsed.detectedLanguage === 'en' ? 'English' : 'Tiếng Việt'}</strong> ·{' '}
                      {isVi ? 'Độ đầy đủ:' : 'Quality score:'} <strong>{parsed.qualityScore}/100</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Extracted summary band */}
              <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#161513] grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800 text-xs overflow-hidden">
                <div className="p-4 space-y-1">
                  <p className="font-semibold text-slate-900 dark:text-[#F2EFE9] text-sm">
                    {parsed.content.personal.fullName || '—'}
                  </p>
                  <p className="font-medium text-emerald-700 dark:text-emerald-400">
                    {parsed.content.personal.headline || '—'}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {[parsed.content.personal.email, parsed.content.personal.phone, parsed.content.personal.location]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>

                <div className="p-4 grid grid-cols-2 gap-2.5 tabular-nums">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>
                      <strong>{parsed.content.experiences.length}</strong> {isVi ? 'Kinh nghiệm' : 'Experiences'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                    <span>
                      <strong>{parsed.content.educations.length}</strong> {isVi ? 'Học vấn' : 'Education'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>
                      <strong>{parsed.content.skills.length}</strong> {isVi ? 'Kỹ năng' : 'Skills'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                    <span>
                      <strong>{parsed.content.projects.length}</strong> {isVi ? 'Dự án' : 'Projects'}
                    </span>
                  </div>
                </div>
              </div>

              {parsed.content.skills.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {isVi ? 'Kỹ năng AI nhận diện:' : 'Detected skills:'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {parsed.content.skills.slice(0, 14).map((s) => (
                      <span
                        key={s.name}
                        className="px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70"
                      >
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Target Layout Selector */}
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                  {isVi ? 'Chọn bố cục mẫu CV muốn đổ dữ liệu vào:' : 'Choose a CV layout to populate:'}
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {LAYOUT_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setChosenLayout(opt.key)}
                      className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                        chosenLayout === opt.key
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-1 ring-emerald-500'
                          : 'border-slate-200 dark:border-slate-800 hover:border-emerald-300'
                      }`}
                    >
                      <p className="text-xs font-semibold text-slate-900 dark:text-[#F2EFE9]">
                        {isVi ? opt.labelVi : opt.labelEn}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{isVi ? opt.descVi : opt.descEn}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setParsed(null)}
                  className={btnSecondary}
                >
                  {isVi ? 'Chọn file khác' : 'Choose another file'}
                </button>
                <button
                  type="button"
                  data-testid="btn-apply-imported-cv"
                  onClick={() => onImported(parsed, chosenLayout)}
                  className={btnPrimary}
                >
                  <span>{isVi ? 'Đổ dữ liệu vào mẫu CV' : 'Populate CV Editor'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
