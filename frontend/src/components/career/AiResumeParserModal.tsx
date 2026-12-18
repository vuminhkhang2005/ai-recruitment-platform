import React, { useState } from 'react';
import {
  Upload,
  FileText,
  Check,
  RefreshCw,
  Cpu,
  ShieldCheck,
  MapPin,
  Mail,
  Phone,
  Briefcase,
  Plus,
} from 'lucide-react';
import { aiApi } from '../../lib/api';
import { getCityLabel } from '../../lib/format';
import type { AiResumeParseResult, CvItem, SkillItem } from '../../lib/types';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Modal, btnPrimary, btnSecondary, ErrorBox } from '../ui/primitives';

interface AiResumeParserModalProps {
  onClose: () => void;
  onSkillsSynced?: (skills: SkillItem[]) => void;
  existingCvs?: CvItem[];
}

export const AiResumeParserModal: React.FC<AiResumeParserModalProps> = ({
  onClose,
  onSkillsSynced,
  existingCvs = [],
}) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const toast = useToast();

  const [inputMode, setInputMode] = useState<'upload' | 'text' | 'existing'>('upload');
  const [selectedCvId, setSelectedCvId] = useState<number | null>(
    existingCvs.length > 0 ? existingCvs[0].id : null
  );
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState('');

  const [parsing, setParsing] = useState(false);
  const [parseStep, setParseStep] = useState<string>('');
  const [result, setResult] = useState<AiResumeParseResult | null>(null);
  const [selectedSkills, setSelectedSkills] = useState<Set<string>>(new Set());
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartParsing = async () => {
    setError(null);
    if (inputMode === 'upload' && !file) {
      setError(
        isVi
          ? 'Vui lòng chọn tệp CV (PDF hoặc DOCX) từ máy trước khi phân tích.'
          : 'Please select a CV file (PDF or DOCX) from your computer before parsing.'
      );
      return;
    }
    if (inputMode === 'existing' && !selectedCvId) {
      setError(
        isVi
          ? 'Vui lòng chọn một CV đã lưu để phân tích.'
          : 'Please select an uploaded CV to parse.'
      );
      return;
    }
    if (inputMode === 'text' && !rawText.trim()) {
      setError(
        isVi ? 'Vui lòng dán nội dung văn bản CV để phân tích.' : 'Please paste CV text to parse.'
      );
      return;
    }

    setParsing(true);
    setResult(null);

    try {
      setParseStep(isVi ? 'Đang đọc cấu trúc tài liệu CV...' : 'Reading CV document structure...');
      await new Promise((r) => setTimeout(r, 400));

      setParseStep(
        isVi
          ? 'Đang trích xuất học vấn, kinh nghiệm và kỹ năng bằng AI...'
          : 'Extracting education, experience & tech skills with AI...'
      );

      let parseRes: AiResumeParseResult;
      if (inputMode === 'upload' && file) {
        parseRes = await aiApi.parseCvFile(file);
      } else if (inputMode === 'existing' && selectedCvId) {
        parseRes = await aiApi.parseCvText('', selectedCvId);
      } else {
        parseRes = await aiApi.parseCvText(rawText);
      }

      setParseStep(isVi ? 'Đang chuẩn hóa danh mục kỹ năng...' : 'Standardizing skill taxonomy...');
      await new Promise((r) => setTimeout(r, 300));

      setResult(parseRes);
      setSelectedSkills(new Set(parseRes.skills.map((s) => s.name)));
    } catch (err) {
      setError((err as Error).message || (isVi ? 'Lỗi bóc tách CV' : 'Failed to parse CV'));
    } finally {
      setParsing(false);
      setParseStep('');
    }
  };

  const toggleSkill = (skillName: string) => {
    setSelectedSkills((prev) => {
      const next = new Set(prev);
      if (next.has(skillName)) next.delete(skillName);
      else next.add(skillName);
      return next;
    });
  };

  const handleSyncSkills = async () => {
    if (!result) return;
    const skillsToSync: SkillItem[] = result.skills
      .filter((s) => selectedSkills.has(s.name))
      .map((s) => ({
        name: s.name,
        proficiency: s.proficiency,
        yearsExperience: s.yearsExperience,
      }));

    if (skillsToSync.length === 0) {
      setError(
        isVi
          ? 'Vui lòng chọn ít nhất 1 kỹ năng để đồng bộ vào hồ sơ.'
          : 'Please select at least 1 skill to sync.'
      );
      return;
    }

    setSyncing(true);
    setError(null);
    try {
      const updated = await aiApi.syncSkills(skillsToSync, replaceExisting);
      toast(
        isVi
          ? `Đã đồng bộ ${skillsToSync.length} kỹ năng vào hồ sơ thành công!`
          : `Successfully synced ${skillsToSync.length} skills to profile!`
      );
      onSkillsSynced?.(updated);
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Modal
      title={isVi ? 'Bóc tách CV bằng AI (AI Resume Parser)' : 'AI Resume Parser & Skill Extractor'}
      onClose={onClose}
      wide
    >
      <div className="space-y-5" data-testid="ai-resume-parser-modal">
        {/* Flat Editorial Intro Lead */}
        <div className="pb-4 border-b border-slate-200/80 dark:border-slate-800 flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
              {isVi
                ? 'Tự động đọc và chuẩn hóa hồ sơ ứng viên'
                : 'Automated Resume Parsing & Profile Sync'}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
              {isVi
                ? 'Hệ thống tự động phát hiện kỹ năng chuyên môn, số năm kinh nghiệm, học vấn và tính điểm chất lượng CV. Bạn có thể chọn và đồng bộ 1 chạm vào hồ sơ TalentBridge.'
                : 'Automatically extract technical skills, estimated experience, education and resume quality score, with 1-click sync to your TalentBridge candidate profile.'}
            </p>
          </div>
        </div>

        {/* Input Mode Selector */}
        {!result && !parsing && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setInputMode('upload')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  inputMode === 'upload'
                    ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] shadow-soft-xs'
                    : 'bg-slate-100 dark:bg-[#161513] border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800'
                }`}
              >
                <Upload className="w-3.5 h-3.5 stroke-[1.5]" />
                {isVi ? 'Tải tệp CV lên (PDF / DOCX)' : 'Upload CV File'}
              </button>

              {existingCvs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setInputMode('existing')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    inputMode === 'existing'
                      ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] shadow-soft-xs'
                      : 'bg-slate-100 dark:bg-[#161513] border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 stroke-[1.5]" />
                  {isVi ? `Chọn từ CV đã có (${existingCvs.length})` : `From My CVs (${existingCvs.length})`}
                </button>
              )}

              <button
                type="button"
                onClick={() => setInputMode('text')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  inputMode === 'text'
                    ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] shadow-soft-xs'
                    : 'bg-slate-100 dark:bg-[#161513] border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800'
                }`}
              >
                <FileText className="w-3.5 h-3.5 stroke-[1.5]" />
                {isVi ? 'Dán văn bản CV' : 'Paste CV Text'}
              </button>
            </div>

            {/* Upload Area */}
            {inputMode === 'upload' && (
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
                className="border border-dashed border-slate-300 dark:border-slate-700 bg-[#FAF9F5]/80 dark:bg-[#161513] rounded-xl p-7 text-center hover:border-emerald-500 dark:hover:border-emerald-500/70 transition-colors"
              >
                <input
                  type="file"
                  id="ai-cv-file"
                  accept=".pdf,.doc,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const picked = e.target.files?.[0] || null;
                    if (picked && picked.size > 5 * 1024 * 1024) {
                      setError(isVi ? 'Tệp CV vượt quá giới hạn tối đa 5MB.' : 'CV file exceeds the 5MB maximum size.');
                      setFile(null);
                      return;
                    }
                    setFile(picked);
                    setError(null);
                  }}
                />
                <label htmlFor="ai-cv-file" className="cursor-pointer block space-y-2">
                  <div className="w-11 h-11 mx-auto rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                    <Upload className="w-5 h-5 stroke-[1.5]" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {file ? file.name : isVi ? 'Nhấn để chọn file CV hoặc kéo thả vào đây' : 'Click to select CV or drag & drop'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">PDF, DOC, DOCX, TXT · {isVi ? 'Tối đa 5MB' : 'Max 5MB'}</p>
                </label>
              </div>
            )}

            {/* Existing CV Select */}
            {inputMode === 'existing' && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {isVi ? 'Chọn CV cần bóc tách kỹ năng:' : 'Select CV to analyze:'}
                </label>
                <div className="divide-y divide-slate-200/80 dark:divide-slate-800 border border-slate-200/90 dark:border-slate-800 rounded-xl overflow-hidden">
                  {existingCvs.map((cv) => (
                    <label
                      key={cv.id}
                      className={`flex items-center gap-3 px-3.5 py-3 cursor-pointer transition-colors ${
                        selectedCvId === cv.id
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/30'
                          : 'bg-white dark:bg-[#161513] hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="existingCv"
                        checked={selectedCvId === cv.id}
                        onChange={() => setSelectedCvId(cv.id)}
                        className="accent-emerald-600 cursor-pointer"
                      />
                      <FileText className="w-4 h-4 text-slate-400 stroke-[1.5] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                          {cv.title || cv.fileName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{cv.fileName}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Raw Text Area */}
            {inputMode === 'text' && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {isVi ? 'Nội dung CV (họ tên, kỹ năng, kinh nghiệm):' : 'Raw CV Text (name, skills, experience):'}
                </label>
                <textarea
                  rows={6}
                  data-testid="ai-parse-raw-text"
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder={
                    isVi
                      ? 'Dán nội dung CV vào đây...\nVí dụ:\nNguyễn Văn A - Backend Developer\nKỹ năng: Java, Spring Boot, Docker, MySQL, Redis, RESTful API...\nKinh nghiệm: 3 năm phát triển hệ thống backend...'
                      : 'Paste CV text here...\ne.g. John Doe - Fullstack Engineer\nSkills: React, TypeScript, Node.js, PostgreSQL...'
                  }
                  className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FAF9F5]/80 dark:bg-[#161513] text-xs text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                data-testid="btn-run-ai-parser"
                disabled={inputMode === 'upload' && !file}
                onClick={handleStartParsing}
                className={btnPrimary}
              >
                <Cpu className="w-4 h-4 stroke-[1.5]" />
                <span>{isVi ? 'Bắt đầu bóc tách bằng AI' : 'Start AI Extraction'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Loading Progress State */}
        {parsing && (
          <div className="py-10 text-center space-y-4" data-testid="ai-parsing-spinner">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <RefreshCw className="w-7 h-7 animate-spin" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {isVi ? 'AI đang phân tích hồ sơ...' : 'AI is parsing your resume...'}
              </p>
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {parseStep}
              </p>
            </div>
          </div>
        )}

        {/* Results Presentation */}
        {result && (
          <div className="space-y-5" data-testid="ai-parse-results">
            {/* Flush Score & Profile Summary Header */}
            <div className="pb-4 border-b border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <h3 className="font-editorial text-lg font-medium text-slate-900 dark:text-slate-50 truncate">{result.fullName}</h3>
                  {result.headline && (
                    <span className="text-xs px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 font-medium truncate max-w-full">
                      {result.headline}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 stroke-[1.5]" />
                    {result.email}
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 stroke-[1.5]" />
                    {result.phone}
                  </span>
                  {result.city && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 stroke-[1.5]" />
                      {getCityLabel(result.city, language)}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-xs text-slate-500 dark:text-slate-400 block whitespace-nowrap">
                  {isVi ? 'Độ chuẩn hóa CV' : 'Resume Score'}
                </span>
                <span className="font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {result.overallQualityScore}
                  <span className="text-xs font-normal text-slate-400">/100</span>
                </span>
              </div>
            </div>

            {/* Extracted Skills Section */}
            <div className="pb-4 border-b border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-medium text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                  <span>
                    {isVi
                      ? `Kỹ năng phát hiện (${result.skills.length}) — nhấn để chọn`
                      : `Extracted skills (${result.skills.length}) — click to toggle`}
                  </span>
                </h4>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedSkills(new Set(result.skills.map((s) => s.name)))}
                    className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    {isVi ? 'Chọn tất cả' : 'Select all'}
                  </button>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <button
                    type="button"
                    onClick={() => setSelectedSkills(new Set())}
                    className="font-medium text-slate-500 dark:text-slate-400 hover:underline cursor-pointer"
                  >
                    {isVi ? 'Bỏ chọn' : 'Deselect all'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1" data-testid="extracted-skills-cloud">
                {result.skills.map((s) => {
                  const selected = selectedSkills.has(s.name);
                  return (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => toggleSkill(s.name)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                        selected
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white dark:bg-[#161513] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      {selected ? <Check className="w-3.5 h-3.5 stroke-[1.75]" /> : <Plus className="w-3.5 h-3.5 text-slate-400 stroke-[1.5]" />}
                      <span>{s.name}</span>
                      <span
                        className={`text-[11px] px-1.5 py-0.5 rounded font-normal ${
                          selected
                            ? 'bg-emerald-700/80 text-emerald-100'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {s.yearsExperience} {isVi ? 'năm' : 'yr'} ·{' '}
                        {({
                          BEGINNER: isVi ? 'Cơ bản' : 'Beginner',
                          INTERMEDIATE: isVi ? 'Trung cấp' : 'Intermediate',
                          ADVANCED: isVi ? 'Thành thạo' : 'Advanced',
                          EXPERT: isVi ? 'Chuyên gia' : 'Expert',
                        } as Record<string, string>)[s.proficiency?.toUpperCase()] ?? s.proficiency}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Extracted Experiences Preview */}
            {result.experiences.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-sm font-medium text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                  <span>{isVi ? 'Kinh nghiệm phát hiện' : 'Detected experience'}</span>
                </h4>
                <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {result.experiences.map((exp, idx) => (
                    <div key={idx} className="text-xs text-slate-700 dark:text-slate-300 py-2.5 first:pt-0 last:pb-0">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {exp.role} · {exp.company} <span className="text-slate-500 font-normal">({exp.period})</span>
                      </p>
                      <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-600 dark:text-slate-400 leading-relaxed">
                        {exp.highlights.map((h, hIdx) => (
                          <li key={hIdx}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sync Options & Buttons */}
            <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={replaceExisting}
                  onChange={(e) => setReplaceExisting(e.target.checked)}
                  className="accent-emerald-600 rounded cursor-pointer shrink-0"
                />
                <span>{isVi ? 'Ghi đè kỹ năng cũ (mặc định là bổ sung)' : 'Replace existing skills (default appends)'}</span>
              </label>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className={`${btnSecondary} whitespace-nowrap shrink-0`}
                >
                  {isVi ? 'Bóc tách lại' : 'Parse Another'}
                </button>
                <button
                  type="button"
                  data-testid="btn-sync-extracted-skills"
                  disabled={syncing || selectedSkills.size === 0}
                  onClick={handleSyncSkills}
                  className={`${btnPrimary} whitespace-nowrap shrink-0`}
                >
                  <ShieldCheck className="w-4 h-4 stroke-[1.5]" />
                  <span>
                    {syncing
                      ? isVi ? 'Đang lưu...' : 'Syncing...'
                      : isVi
                      ? `Đồng bộ ${selectedSkills.size} kỹ năng vào hồ sơ`
                      : `Sync ${selectedSkills.size} skills to profile`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {error && <ErrorBox message={error} />}
      </div>
    </Modal>
  );
};
