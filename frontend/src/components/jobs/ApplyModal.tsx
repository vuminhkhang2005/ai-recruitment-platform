import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  Check,
  CheckCircle2,
  FileCheck2,
  FileText,
  HelpCircle,
  Lightbulb,
  PenLine,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { aiApi, applicationApi, candidateApi } from '../../lib/api';
import type { AtsMatchAnalysis, CvItem, Job } from '../../lib/types';
import { formatDate, formatFileSize, formatSalary, translateMatchRating } from '../../lib/format';
import { ErrorBox, Modal, Spinner, btnPrimary, btnSecondary, inputCls } from '../ui/primitives';
import { useToast } from '../../context/ToastContext';
import { useMyApplications } from '../../context/MyApplicationsContext';
import { useLanguage } from '../../i18n/LanguageContext';

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = '.pdf,.doc,.docx';

export function validateCvFile(file: File, lang: 'vi' | 'en' = 'vi'): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!ext || !['pdf', 'doc', 'docx'].includes(ext)) return lang === 'en' ? 'Only PDF, DOC or DOCX files are accepted.' : 'Chỉ nhận file PDF, DOC hoặc DOCX.';
  if (file.size > MAX_BYTES) return lang === 'en' ? 'CV files must be 5MB or smaller.' : 'File CV tối đa 5MB.';
  return null;
}

const TEXT = {
  vi: {
    errNoFile: 'Vui lòng chọn file CV để tải lên.',
    errNoFileForAi: 'Vui lòng chọn file CV từ máy trước để hệ thống đọc và đối chiếu với JD.',
    toastApplied: (title: string) => `Đã nộp hồ sơ vào vị trí ${title}`,
    modalTitle: (title: string) => `Ứng tuyển: ${title}`,
    cvLegend: '1. Chọn CV ứng tuyển',
    uploaded: ' · Tải lên ',
    isDefault: ' · Mặc định',
    uploadNew: 'Tải CV mới từ máy (PDF, DOC, DOCX, tối đa 5MB)',
    chooseFile: 'Chọn file',
    aiConsentTitle: 'Đối chiếu mức độ phù hợp giữa CV và JD bằng AI',
    aiConsentDesc:
      'Hệ thống sẽ trích xuất nội dung CV bạn chọn để so sánh trực tiếp với mô tả công việc (JD) và trả về báo cáo chi tiết.',
    aiAnalyzing: 'Đang đọc nội dung CV và đối chiếu từng tiêu chí với JD...',
    aiReanalyze: 'Phân tích lại',
    coverLetter: 'Thư giới thiệu ',
    optional: '(không bắt buộc)',
    coverPlaceholder: 'Giới thiệu ngắn gọn về bản thân và lý do bạn phù hợp với vị trí này.',
    manageCvs: 'Quản lý CV',
    cancel: 'Hủy',
    submitting: 'Đang nộp…',
    submit: 'Nộp hồ sơ ứng tuyển',
    generateAiCover: 'Soạn nháp bằng AI',
    generating: 'Đang tạo thư...',
    toneLabel: 'Giọng điệu:',
    toneProfessional: 'Chuyên nghiệp',
    toneConfident: 'Tự tin',
    toneEnthusiastic: 'Nhiệt huyết',
    toneConcise: 'Ngắn gọn',
  },
  en: {
    errNoFile: 'Please choose a CV file to upload.',
    errNoFileForAi: 'Please choose a CV file from your device first so the analyzer can compare it with the JD.',
    toastApplied: (title: string) => `Application submitted for ${title}`,
    modalTitle: (title: string) => `Apply: ${title}`,
    cvLegend: '1. Select CV to submit',
    uploaded: ' · Uploaded ',
    isDefault: ' · Default',
    uploadNew: 'Upload a new CV from your device (PDF, DOC, DOCX, max 5MB)',
    chooseFile: 'Choose file',
    aiConsentTitle: 'Compare selected CV against this JD with AI',
    aiConsentDesc:
      'Extract your selected CV content, compare it directly against this Job Description (JD), and view a structured fit breakdown.',
    aiAnalyzing: 'Reading your CV and comparing each criterion against the JD...',
    aiReanalyze: 'Re-analyze',
    coverLetter: 'Cover letter ',
    optional: '(optional)',
    coverPlaceholder: 'Briefly introduce yourself and explain why you are a strong fit for this role.',
    manageCvs: 'Manage CVs',
    cancel: 'Cancel',
    submitting: 'Submitting…',
    submit: 'Submit application',
    generateAiCover: 'Draft with AI',
    generating: 'Generating letter...',
    toneLabel: 'Tone:',
    toneProfessional: 'Professional',
    toneConfident: 'Confident',
    toneEnthusiastic: 'Enthusiastic',
    toneConcise: 'Concise',
  },
};

export const ApplyModal: React.FC<{
  job: Job;
  onClose: () => void;
  onApplied: () => void;
  defaultEnableAi?: boolean;
}> = ({ job, onClose, onApplied, defaultEnableAi = false }) => {
  const toast = useToast();
  const { refresh } = useMyApplications();
  const { language } = useLanguage();
  const lang: 'vi' | 'en' = language === 'en' ? 'en' : 'vi';
  const t = TEXT[lang];
  const [cvs, setCvs] = useState<CvItem[] | null>(null);
  const [selected, setSelected] = useState<number | 'new' | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [allowAiMatch, setAllowAiMatch] = useState<boolean>(defaultEnableAi);
  const [analyzingAi, setAnalyzingAi] = useState<boolean>(false);
  const [atsAnalysis, setAtsAnalysis] = useState<AtsMatchAnalysis | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [tone, setTone] = useState<'PROFESSIONAL' | 'CONFIDENT' | 'ENTHUSIASTIC' | 'CONCISE'>('PROFESSIONAL');
  const [generatingCover, setGeneratingCover] = useState(false);
  const [highlightedSkills, setHighlightedSkills] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    candidateApi
      .listCvs()
      .then((list) => {
        setCvs(list);
        const def = list.find((c) => c.isDefault) ?? list[0];
        setSelected(def ? def.id : 'new');
      })
      .catch((e: Error) => {
        setCvs([]);
        setSelected('new');
        setError(e.message);
      });
  }, [job.id]);

  const analysisEpochRef = useRef(0);

  const runCvJdAnalysis = async (cvChoice: number | 'new' | null, uploadedFile: File | null) => {
    if (cvChoice === 'new' && !uploadedFile) {
      setAtsAnalysis(null);
      return;
    }
    const epoch = ++analysisEpochRef.current;
    setAnalyzingAi(true);
    setError(null);
    try {
      const cvIdParam = typeof cvChoice === 'number' ? cvChoice : null;
      const fileParam = cvChoice === 'new' ? uploadedFile : null;
      const res = await aiApi.matchAnalysis(job.id, cvIdParam, fileParam);
      if (epoch !== analysisEpochRef.current) return;
      setAtsAnalysis(res);
    } catch (err) {
      if (epoch !== analysisEpochRef.current) return;
      setError((err as Error).message);
    } finally {
      if (epoch === analysisEpochRef.current) setAnalyzingAi(false);
    }
  };

  // Trigger CV vs JD analysis ONLY when user opts in (`allowAiMatch === true`) and a valid CV is selected
  useEffect(() => {
    if (!allowAiMatch || selected === null) {
      if (!allowAiMatch) setAtsAnalysis(null);
      return;
    }
    if (selected === 'new' && !file) {
      setAtsAnalysis(null);
      return;
    }
    runCvJdAnalysis(selected, file);
  }, [allowAiMatch, selected, file, job.id]);

  const handleToggleAiMatch = (checked: boolean) => {
    setAllowAiMatch(checked);
    if (checked && selected === 'new' && !file) {
      setError(t.errNoFileForAi);
    } else {
      setError(null);
    }
  };

  const handleGenerateCover = async () => {
    setGeneratingCover(true);
    setError(null);
    try {
      const res = await aiApi.generateCoverLetter(job.id, tone);
      setCoverLetter(res.coverLetter);
      setHighlightedSkills(res.highlightedSkills);
      toast(lang === 'en' ? 'Cover letter draft generated.' : 'Đã tạo bản nháp thư giới thiệu.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setGeneratingCover(false);
    }
  };

  const pickFile = (f: File | undefined) => {
    if (!f) return;
    const msg = validateCvFile(f, lang);
    if (msg) {
      setError(msg);
      setFile(null);
      return;
    }
    setError(null);
    setFile(f);
    setSelected('new');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (selected === 'new' && !file) {
      setError(t.errNoFile);
      return;
    }
    setSubmitting(true);
    try {
      let cvId = typeof selected === 'number' ? selected : null;
      if (selected === 'new' && file) {
        const uploaded = await candidateApi.uploadCv(file);
        cvId = uploaded.id;
        // Persist uploaded CV selection immediately so retrying submit won't re-upload a duplicate file
        setCvs((prev) => (prev ? [uploaded, ...prev] : [uploaded]));
        setSelected(uploaded.id);
        setFile(null);
      }
      await applicationApi.apply(job.id, cvId, coverLetter.trim(), {
        allowAiMatching: allowAiMatch,
        aiMatchScore: allowAiMatch && atsAnalysis ? atsAnalysis.matchScore : null,
      });
      await refresh();
      toast(t.toastApplied(job.title));
      onApplied();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCvLabel =
    selected === 'new'
      ? file
        ? file.name
        : lang === 'en'
        ? 'New uploaded CV'
        : 'CV tải lên mới'
      : cvs?.find((c) => c.id === selected)?.title ||
        cvs?.find((c) => c.id === selected)?.fileName ||
        'CV';

  return (
    <Modal title={t.modalTitle(job.title)} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-5">
        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
          {job.companyName} · {formatSalary(job.salaryFormatted, lang)}
        </p>

        {/* STEP 1: SELECT CV */}
        <fieldset className="min-w-0">
          <legend className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">{t.cvLegend}</legend>
          {cvs === null ? (
            <Spinner />
          ) : (
            <div className="space-y-2 max-h-[210px] overflow-y-auto pr-0.5">
              {cvs.map((cv) => (
                <label
                  key={cv.id}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border cursor-pointer transition-colors duration-150 min-w-0 ${
                    selected === cv.id
                      ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="cv"
                    checked={selected === cv.id}
                    onChange={() => setSelected(cv.id)}
                    className="accent-emerald-600 shrink-0"
                  />
                  <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
                  <span className="flex-1 min-w-0 overflow-hidden">
                    <span className="block text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {cv.title || cv.fileName}
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                      {cv.fileName} {cv.fileSizeBytes ? `· ${formatFileSize(cv.fileSizeBytes)}` : ''}
                      {t.uploaded}
                      {formatDate(cv.createdAt, lang)}
                      {cv.isDefault ? t.isDefault : ''}
                    </span>
                  </span>
                </label>
              ))}
              <label
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border cursor-pointer transition-colors duration-150 min-w-0 ${
                  selected === 'new'
                    ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="cv"
                  checked={selected === 'new'}
                  onChange={() => setSelected('new')}
                  className="accent-emerald-600 shrink-0"
                />
                <Upload className="w-5 h-5 text-slate-400 shrink-0 stroke-[1.5]" />
                <span className="flex-1 min-w-0 text-sm truncate">
                  {file ? (
                    <>
                      <span className="font-medium text-slate-900 dark:text-slate-100">{file.name}</span>
                      <span className="text-slate-500 font-mono tabular-nums"> · {formatFileSize(file.size)}</span>
                    </>
                  ) : (
                    <span className="text-slate-700 dark:text-slate-300">{t.uploadNew}</span>
                  )}
                </span>
                <button type="button" onClick={() => fileRef.current?.click()} className={btnSecondary}>
                  {t.chooseFile}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept={ACCEPT}
                  className="hidden"
                  data-testid="apply-cv-file"
                  onChange={(e) => pickFile(e.target.files?.[0])}
                />
              </label>
            </div>
          )}
        </fieldset>

        {/* STEP 2: OPT-IN AI CV vs JD MATCHING */}
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-[#FAF9F5] dark:bg-slate-800/35 p-4">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allowAiMatch}
              onChange={(e) => handleToggleAiMatch(e.target.checked)}
              data-testid="toggle-ai-cv-jd-match"
              className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600 accent-emerald-600 cursor-pointer"
            />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
                  {t.aiConsentTitle}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60">
                  CV ↔ JD
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{t.aiConsentDesc}</p>
            </div>
          </label>

          {/* If checked but user chose 'new' without picking a file yet */}
          {allowAiMatch && selected === 'new' && !file && (
            <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 stroke-[1.5]" />
              <span>{t.errNoFileForAi}</span>
            </div>
          )}

          {/* Loading state while AI compares CV & JD */}
          {allowAiMatch && analyzingAi && (
            <div
              className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-3"
              data-testid="ai-cv-jd-loading"
            >
              <Spinner />
              <div className="text-xs min-w-0">
                <p className="font-medium text-slate-900 dark:text-slate-100">{t.aiAnalyzing}</p>
                <p className="text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 stroke-[1.5]" />
                    {selectedCvLabel}
                  </span>
                  <span>↔</span>
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 stroke-[1.5]" />
                    {job.title}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Detailed CV vs JD Analysis Report returned to the user */}
          {allowAiMatch && !analyzingAi && atsAnalysis && (() => {
            const score = atsAnalysis.matchScore;
            const scoreTone =
              score >= 75
                ? {
                    box: 'bg-emerald-600 text-white border-emerald-600',
                    badge:
                      'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60',
                  }
                : score >= 50
                  ? {
                      box: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700',
                      badge:
                        'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60',
                    }
                  : {
                      box: 'bg-rose-50 dark:bg-rose-950/45 text-rose-700 dark:text-rose-200 border-rose-300/90 dark:border-rose-800/80',
                      badge:
                        'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/70',
                    };

            const ratingLabel = translateMatchRating(atsAnalysis.matchRating, lang);
            const rawSummary = (atsAnalysis.summaryComment || '').trim();
            const isBoilerplateSummary = /^AI CV vs JD Analysis\s*\[/i.test(rawSummary);
            const displaySummary = isBoilerplateSummary
              ? lang === 'en'
                ? `Your selected CV matches ${score}% of key requirements for ${job.title} at ${job.companyName}.`
                : `CV đã chọn đạt ${score}% mức độ tương thích với yêu cầu vị trí ${job.title} tại ${job.companyName}.`
              : rawSummary;

            const barTone = (val: number) =>
              val >= 75
                ? { text: 'text-emerald-700 dark:text-emerald-400', fill: 'bg-emerald-600 dark:bg-emerald-400' }
                : val >= 50
                  ? { text: 'text-amber-700 dark:text-amber-300', fill: 'bg-amber-500 dark:bg-amber-400' }
                  : { text: 'text-rose-700 dark:text-rose-400', fill: 'bg-rose-500 dark:bg-rose-400' };

            return (
              <div
                className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-4"
                data-testid="ai-cv-jd-report"
              >
                {/* Clean comparison metadata bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-600 dark:text-slate-400 min-w-0">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200 truncate max-w-[260px]">
                      <FileCheck2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
                      <span className="truncate">
                        {(atsAnalysis.analyzedCvName || selectedCvLabel).replace(/\s*\([^()]*\.(pdf|docx?)\)\s*$/i, '').trim() ||
                          atsAnalysis.analyzedCvName ||
                          selectedCvLabel}
                      </span>
                    </span>
                    <span className="text-slate-400" aria-hidden="true">↔</span>
                    <span className="text-slate-700 dark:text-slate-300 truncate max-w-[260px]">{job.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => runCvJdAnalysis(selected, file)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3 stroke-[1.5]" />
                    {t.aiReanalyze}
                  </button>
                </div>

                {/* Overall Score + Summary Header */}
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-16 h-16 rounded-xl flex flex-col items-center justify-center font-mono tabular-nums shrink-0 border ${scoreTone.box}`}
                  >
                    <span className="text-xl font-semibold leading-none">{score}%</span>
                    <span className="text-[11px] opacity-90 mt-1 font-sans">
                      {lang === 'en' ? 'Match' : 'Phù hợp'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-medium border ${scoreTone.badge}`}>
                        {ratingLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{displaySummary}</p>
                  </div>
                </div>

                {/* Full-width 3-Pillar Sub-scores (unclipped, zero nested boxes) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-3 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                  {[
                    {
                      label: lang === 'en' ? 'Skills vs JD' : 'Kỹ năng chuyên môn',
                      val: atsAnalysis.skillMatchScore ?? score,
                    },
                    {
                      label: lang === 'en' ? 'Experience & level' : 'Kinh nghiệm & cấp bậc',
                      val: atsAnalysis.experienceMatchScore ?? score,
                    },
                    {
                      label: lang === 'en' ? 'JD keywords' : 'Từ khóa trong JD',
                      val: atsAnalysis.keywordMatchScore ?? score,
                    },
                  ].map((bar) => {
                    const tone = barTone(bar.val);
                    return (
                      <div key={bar.label} className="min-w-0">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="text-slate-600 dark:text-slate-400 leading-snug">{bar.label}</span>
                          <span className={`font-mono tabular-nums font-medium shrink-0 ${tone.text}`}>
                            {bar.val}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-slate-200/90 dark:bg-slate-700/80 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-[width] duration-300 ${tone.fill}`}
                            style={{ width: `${Math.max(4, Math.min(100, bar.val))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Direct CV <-> JD Criteria Comparison Table */}
                {atsAnalysis.jdCriteriaComparison && atsAnalysis.jdCriteriaComparison.length > 0 && (
                  <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 overflow-x-auto text-xs bg-white dark:bg-[#1C1B19]">
                    <div className="min-w-[460px]">
                      <div className="grid grid-cols-12 bg-slate-100/70 dark:bg-slate-800/70 px-3 py-2 font-medium text-slate-700 dark:text-slate-300">
                        <div className="col-span-3">{lang === 'en' ? 'Criterion' : 'Tiêu chí đối chiếu'}</div>
                        <div className="col-span-4">{lang === 'en' ? 'In your CV' : 'Trong CV của bạn'}</div>
                        <div className="col-span-4">{lang === 'en' ? 'Required in JD' : 'Yêu cầu trong JD'}</div>
                        <div className="col-span-1 text-right">{lang === 'en' ? 'Fit' : 'Khớp'}</div>
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {atsAnalysis.jdCriteriaComparison.map((row, idx) => {
                          const criterionViMap: Record<string, string> = {
                            'Technical Skills': 'Kỹ năng chuyên môn',
                            'Experience & Seniority': 'Kinh nghiệm & Cấp bậc',
                            'Location & Work Mode': 'Địa điểm & Hình thức làm việc',
                            'Location & Flexibility': 'Địa điểm & Hình thức làm việc',
                            'Role & Domain Fit': 'Mức độ phù hợp vị trí',
                            'Domain & Role Fit': 'Mức độ phù hợp vị trí',
                            'Education & Qualifications': 'Học vấn & Chứng chỉ',
                            'Salary Alignment': 'Mức lương kỳ vọng',
                            'Language & Communication': 'Ngoại ngữ & Giao tiếp',
                          };
                          const criterionLabel = lang === 'en' ? row.criterion : (criterionViMap[row.criterion] ?? row.criterion);
                          return (
                          <div key={idx} className="grid grid-cols-12 px-3 py-2.5 items-center gap-2">
                            <div className="col-span-3 font-medium text-slate-800 dark:text-slate-200">{criterionLabel}</div>
                            <div className="col-span-4 text-slate-600 dark:text-slate-300">{row.cvValue}</div>
                            <div className="col-span-4 text-slate-600 dark:text-slate-300">{row.jdValue}</div>
                            <div className="col-span-1 flex justify-end">
                              {row.status === 'MATCH' ? (
                                <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                  <Check className="w-3.5 h-3.5 stroke-[1.5]" />
                                </span>
                              ) : (
                                <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[11px] font-mono bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                  ~
                                </span>
                              )}
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Matched vs Missing Skills from CV vs JD (flat hairline-divided layout) */}
                <div className="grid sm:grid-cols-2 gap-4 pt-3.5 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                  <div>
                    <p className="text-emerald-800 dark:text-emerald-300 font-medium mb-2 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
                      {lang === 'en'
                        ? `Matched skills (${atsAnalysis.matchedSkills.length})`
                        : `Kỹ năng khớp với JD (${atsAnalysis.matchedSkills.length})`}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {atsAnalysis.matchedSkills.length > 0 ? (
                        atsAnalysis.matchedSkills.map((sk) => (
                          <span
                            key={sk.name}
                            className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-white dark:bg-[#1C1B19] text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60"
                          >
                            <Check className="w-3 h-3 stroke-[1.5]" />
                            {sk.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">
                          {lang === 'en' ? 'No direct skill keywords detected yet' : 'Chưa phát hiện từ khóa kỹ năng trùng khớp'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="sm:border-l sm:border-slate-200/70 sm:dark:border-slate-800 sm:pl-4">
                    <p className="text-amber-800 dark:text-amber-300 font-medium mb-2 flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 stroke-[1.5]" />
                      {lang === 'en'
                        ? `Missing JD skills (${atsAnalysis.missingSkills.length})`
                        : `Kỹ năng JD yêu cầu còn thiếu (${atsAnalysis.missingSkills.length})`}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {atsAnalysis.missingSkills.length > 0 ? (
                        atsAnalysis.missingSkills.map((sk) => (
                          <span
                            key={sk.name}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white dark:bg-[#1C1B19] text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60"
                          >
                            + {sk.name}
                          </span>
                        ))
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                          <Check className="w-3.5 h-3.5 stroke-[1.5]" />
                          {lang === 'en' ? 'Your CV covers all required JD skills.' : 'CV của bạn đã bao phủ đủ kỹ năng JD yêu cầu.'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* AI Recommendations for CV Optimization */}
                {atsAnalysis.preparationTips && atsAnalysis.preparationTips.length > 0 && (
                  <div className="pt-3.5 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                    <p className="font-medium text-slate-900 dark:text-slate-100 flex items-center gap-1.5 mb-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 stroke-[1.5]" />
                      {lang === 'en' ? 'Suggestions before submitting:' : 'Gợi ý tối ưu trước khi nộp hồ sơ:'}
                    </p>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-300 leading-relaxed">
                      {atsAnalysis.preparationTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-emerald-600 dark:text-emerald-400 shrink-0">·</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* STEP 3: COVER LETTER */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label htmlFor="cover" className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.coverLetter}
              <span className="font-normal text-slate-500">{t.optional}</span>
            </label>
            <div className="flex items-center gap-1.5">
              <select
                aria-label={t.toneLabel}
                value={tone}
                onChange={(e) => setTone(e.target.value as 'PROFESSIONAL' | 'CONFIDENT' | 'ENTHUSIASTIC' | 'CONCISE')}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <option value="PROFESSIONAL">{t.toneProfessional}</option>
                <option value="CONFIDENT">{t.toneConfident}</option>
                <option value="ENTHUSIASTIC">{t.toneEnthusiastic}</option>
                <option value="CONCISE">{t.toneConcise}</option>
              </select>
              <button
                type="button"
                onClick={handleGenerateCover}
                disabled={generatingCover}
                data-testid="btn-generate-ai-cover"
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-emerald-600/30 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors duration-150 disabled:opacity-50 cursor-pointer"
              >
                <PenLine className={`w-3.5 h-3.5 stroke-[1.5] ${generatingCover ? 'animate-spin' : ''}`} />
                {generatingCover ? t.generating : t.generateAiCover}
              </button>
            </div>
          </div>
          {highlightedSkills.length > 0 && (
            <div className="mb-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 flex-wrap">
              <span className="font-medium">{lang === 'en' ? 'Highlighted in letter:' : 'Đã nhấn mạnh trong thư:'}</span>
              {highlightedSkills.map((s) => (
                <span
                  key={s}
                  className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 font-medium border border-slate-200 dark:border-slate-700"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
          <textarea
            id="cover"
            rows={3}
            maxLength={2000}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder={t.coverPlaceholder}
            className={`${inputCls} mt-1`}
          />
          <p className="mt-1 text-xs font-mono tabular-nums text-slate-400 text-right">{coverLetter.length}/2000</p>
        </div>

        {error && <ErrorBox message={error} />}

        <div className="sticky -bottom-6 -mx-6 px-5 sm:px-6 py-3.5 sm:py-4 bg-white dark:bg-[#1C1B19] border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
            <Link to="/profile" className="text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap">
              {t.manageCvs}
            </Link>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
            <Link to="/cv-builder" onClick={onClose} className="text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline whitespace-nowrap">
              {lang === 'en' ? 'Create online CV' : 'Tạo CV trực tuyến'}
            </Link>
          </div>
          <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
            <button type="button" onClick={onClose} className={btnSecondary}>
              {t.cancel}
            </button>
            <button type="submit" disabled={submitting || cvs === null} className={`${btnPrimary} flex-1 sm:flex-initial`}>
              {submitting ? t.submitting : t.submit}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
