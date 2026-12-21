import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, Building2, CalendarCheck, Crown, FileCheck2, FilePlus2, FileText, Gauge, Mail, MapPin, PenLine, Star, Trash2, Upload, Wand2, X } from 'lucide-react';
import { candidateApi, openCvFile, subscriptionApi, userApi } from '../lib/api';
import type { CvItem, MySubscriptionStatus, SkillItem, UserProfile } from '../lib/types';
import { CITIES, formatDate, formatFileSize, getCityLabel } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useMyApplications } from '../context/MyApplicationsContext';
import { useSavedJobs } from '../lib/savedJobs';
import { ConfirmDialog, ErrorBox, PageLoader, Spinner, btnPrimary, btnSecondary, inputCls } from '../components/ui/primitives';
import { TierBadge } from '../components/ui/TierBadge';
import { validateCvFile } from '../components/jobs/ApplyModal';
import { Avatar } from '../components/layout/Navbar';
import { usePageTitle } from '../lib/usePageTitle';
import { AiResumeParserModal } from '../components/career/AiResumeParserModal';
import { useLanguage } from '../i18n/LanguageContext';

const Card: React.FC<{ id?: string; title: string; description?: string; children: React.ReactNode }> = ({ id, title, description, children }) => (
  <section id={id} className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-soft-xs scroll-mt-24">
    <h2 className="font-editorial text-xl sm:text-2xl font-medium tracking-tight text-slate-900 dark:text-slate-50">
      {title}
    </h2>
    {description && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{description}</p>}
    <div className="mt-5">{children}</div>
  </section>
);

const Field: React.FC<{ label: string; htmlFor: string; children: React.ReactNode; hint?: string }> = ({ label, htmlFor, children, hint }) => (
  <div>
    <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700 dark:text-slate-200">
      {label}
    </label>
    <div className="mt-1.5">{children}</div>
    {hint && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{hint}</p>}
  </div>
);

// ------------------------------------------------------------------ profile info

const ProfileForm: React.FC<{ profile: UserProfile; onSaved: (p: UserProfile) => void; candidate: boolean }> = ({ profile, onSaved, candidate }) => {
  const toast = useToast();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const [form, setForm] = useState({
    fullName: profile.fullName ?? '',
    phone: profile.phone ?? '',
    headline: profile.headline ?? '',
    jobTitle: profile.jobTitle ?? '',
    city: profile.city ?? '',
    bio: profile.bio ?? '',
    linkedinUrl: profile.linkedinUrl ?? '',
    githubUrl: profile.githubUrl ?? '',
    portfolioUrl: profile.portfolioUrl ?? '',
    expectedSalaryMin: profile.expectedSalaryMin ? String(profile.expectedSalaryMin / 1_000_000) : '',
    expectedSalaryMax: profile.expectedSalaryMax ? String(profile.expectedSalaryMax / 1_000_000) : '',
    isOpenToWork: profile.isOpenToWork ?? false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.fullName.trim()) return setError(isVi ? 'Họ tên không được để trống.' : 'Full name is required.');
    const min = form.expectedSalaryMin ? Number(form.expectedSalaryMin) : null;
    const max = form.expectedSalaryMax ? Number(form.expectedSalaryMax) : null;
    if (min !== null && max !== null && min > max)
      return setError(isVi ? 'Mức lương mong muốn tối thiểu phải nhỏ hơn tối đa.' : 'Minimum expected salary must not exceed maximum.');
    setSaving(true);
    try {
      const updated = await userApi.updateMe(
        candidate
          ? {
              fullName: form.fullName.trim(),
              phone: form.phone.trim(),
              headline: form.headline.trim(),
              city: form.city,
              bio: form.bio.trim(),
              linkedinUrl: form.linkedinUrl.trim(),
              githubUrl: form.githubUrl.trim(),
              portfolioUrl: form.portfolioUrl.trim(),
              expectedSalaryMin: min !== null ? min * 1_000_000 : null,
              expectedSalaryMax: max !== null ? max * 1_000_000 : null,
              isOpenToWork: form.isOpenToWork,
            }
          : { fullName: form.fullName.trim(), phone: form.phone.trim(), jobTitle: form.jobTitle.trim() },
      );
      onSaved(updated);
      toast(isVi ? 'Đã lưu thông tin' : 'Profile updated');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className={candidate ? 'grid sm:grid-cols-2 gap-4' : 'grid sm:grid-cols-3 gap-4'}>
        <Field label={isVi ? 'Họ và tên' : 'Full Name'} htmlFor="p-name">
          <input id="p-name" value={form.fullName} onChange={set('fullName')} className={inputCls} />
        </Field>
        <Field label={isVi ? 'Số điện thoại' : 'Phone Number'} htmlFor="p-phone">
          <input id="p-phone" value={form.phone} onChange={set('phone')} className={inputCls} />
        </Field>
        {candidate ? (
          <>
            <Field label={isVi ? 'Vị trí / chức danh' : 'Professional Headline'} htmlFor="p-headline">
              <input
                id="p-headline"
                value={form.headline}
                onChange={set('headline')}
                placeholder={isVi ? 'VD: Lập trình viên Backend (Java)' : 'e.g. Backend Developer (Java)'}
                className={inputCls}
              />
            </Field>
            <Field label={isVi ? 'Thành phố' : 'City'} htmlFor="p-city">
              <select id="p-city" value={form.city} onChange={set('city')} className={inputCls}>
                <option value="">{isVi ? '-- Chọn --' : '-- Select --'}</option>
                {[...new Set([...CITIES, ...(form.city ? [form.city] : [])])].map((c) => (
                  <option key={c} value={c}>
                    {getCityLabel(c, language)}
                  </option>
                ))}
              </select>
            </Field>
          </>
        ) : (
          <Field label={isVi ? 'Chức vụ' : 'Job Title'} htmlFor="p-jobtitle">
            <input id="p-jobtitle" value={form.jobTitle} onChange={set('jobTitle')} className={inputCls} />
          </Field>
        )}
      </div>

      {candidate && (
        <>
          <Field label={isVi ? 'Giới thiệu bản thân' : 'Professional Bio'} htmlFor="p-bio">
            <textarea id="p-bio" rows={4} value={form.bio} onChange={set('bio')} className={inputCls} />
          </Field>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="LinkedIn" htmlFor="p-li">
              <input id="p-li" value={form.linkedinUrl} onChange={set('linkedinUrl')} placeholder="https://linkedin.com/in/…" className={inputCls} />
            </Field>
            <Field label="GitHub" htmlFor="p-gh">
              <input id="p-gh" value={form.githubUrl} onChange={set('githubUrl')} placeholder="https://github.com/…" className={inputCls} />
            </Field>
            <Field label="Portfolio" htmlFor="p-pf">
              <input id="p-pf" value={form.portfolioUrl} onChange={set('portfolioUrl')} placeholder="https://…" className={inputCls} />
            </Field>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={isVi ? 'Lương mong muốn (triệu VND)' : 'Expected Salary (M VND)'} htmlFor="p-smin">
              <div className="flex items-center gap-2">
                <input id="p-smin" type="number" min={0} value={form.expectedSalaryMin} onChange={set('expectedSalaryMin')} placeholder={isVi ? 'Từ' : 'Min'} className={`${inputCls} font-mono tabular-nums`} />
                <span className="text-slate-400">–</span>
                <input aria-label={isVi ? 'Lương tối đa' : 'Max salary'} type="number" min={0} value={form.expectedSalaryMax} onChange={set('expectedSalaryMax')} placeholder={isVi ? 'Đến' : 'Max'} className={`${inputCls} font-mono tabular-nums`} />
              </div>
            </Field>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 sm:mt-7 cursor-pointer">
              <input type="checkbox" checked={form.isOpenToWork} onChange={(e) => setForm((f) => ({ ...f, isOpenToWork: e.target.checked }))} className="accent-emerald-600 w-4 h-4 cursor-pointer" />
              {isVi ? 'Tôi đang tìm việc' : 'Open to work'}
            </label>
          </div>
        </>
      )}

      {error && <ErrorBox message={error} />}
      <div className="flex justify-end">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? (isVi ? 'Đang lưu…' : 'Saving…') : isVi ? 'Lưu thông tin' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
};

// ------------------------------------------------------------------ skills

const PROFICIENCY_VI: Record<string, string> = { BEGINNER: 'Cơ bản', INTERMEDIATE: 'Khá', ADVANCED: 'Thành thạo', EXPERT: 'Chuyên gia' };
const PROFICIENCY_EN: Record<string, string> = { BEGINNER: 'Beginner', INTERMEDIATE: 'Intermediate', ADVANCED: 'Advanced', EXPERT: 'Expert' };

const SkillsEditor: React.FC<{ refreshKey?: number }> = ({ refreshKey = 0 }) => {
  const toast = useToast();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const profMap = isVi ? PROFICIENCY_VI : PROFICIENCY_EN;
  const [skills, setSkills] = useState<SkillItem[] | null>(null);
  const [name, setName] = useState('');
  const [years, setYears] = useState('1');
  const [level, setLevel] = useState('INTERMEDIATE');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [aiParserOpen, setAiParserOpen] = useState(false);

  useEffect(() => {
    candidateApi
      .getSkills()
      .then((res) => {
        setSkills(res);
        setDirty(false);
      })
      .catch((e: Error) => {
        setSkills([]);
        setError(e.message);
      });
  }, [refreshKey]);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n || !skills) return;
    if (skills.some((s) => s.name.toLowerCase() === n.toLowerCase())) {
      setError(isVi ? `Kỹ năng "${n}" đã có trong danh sách.` : `Skill "${n}" is already in your list.`);
      return;
    }
    setError(null);
    setSkills([...skills, { name: n, yearsExperience: Number(years) || 0, proficiency: level }]);
    setName('');
    setDirty(true);
  };

  const remove = (n: string) => {
    setSkills((list) => list?.filter((s) => s.name !== n) ?? null);
    setDirty(true);
  };

  const save = async () => {
    if (!skills) return;
    setSaving(true);
    setError(null);
    try {
      setSkills(await candidateApi.saveSkills(skills));
      setDirty(false);
      toast(isVi ? 'Đã lưu kỹ năng. Mức độ phù hợp với các tin tuyển dụng đã được cập nhật.' : 'Skills saved. Job match scores have been updated.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (!skills) return <Spinner />;

  return (
    <div>
      {skills.length === 0 ? (
        <p className="text-sm text-slate-500">
          {isVi ? 'Chưa có kỹ năng nào. Thêm kỹ năng để xem mức độ phù hợp với từng tin tuyển dụng.' : 'No skills added yet. Add skills to see your match score for each job.'}
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2" data-testid="skill-list">
          {skills.map((s) => (
            <li key={s.name} className="inline-flex items-center gap-2 pl-3 pr-1 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/40 text-sm">
              <span className="font-medium text-emerald-900 dark:text-emerald-200">{s.name}</span>
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {s.yearsExperience ?? 0} {isVi ? 'năm' : 'yrs'}
                {s.proficiency ? ` · ${profMap[s.proficiency] ?? s.proficiency}` : ''}
              </span>
              <button
                type="button"
                onClick={() => remove(s.name)}
                aria-label={isVi ? `Xóa ${s.name}` : `Delete ${s.name}`}
                className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={add} className="mt-4 flex flex-wrap items-end gap-2">
        <div className="flex-1 min-w-[180px]">
          <label htmlFor="skill-name" className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {isVi ? 'Kỹ năng' : 'Skill'}
          </label>
          <input id="skill-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={isVi ? 'VD: Java, React, Docker' : 'e.g. Java, React, Docker'} className={`${inputCls} mt-1`} />
        </div>
        <div className="w-24">
          <label htmlFor="skill-years" className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {isVi ? 'Số năm' : 'Years'}
          </label>
          <input id="skill-years" type="number" min={0} max={40} value={years} onChange={(e) => setYears(e.target.value)} className={`${inputCls} mt-1`} />
        </div>
        <div className="w-36">
          <label htmlFor="skill-level" className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {isVi ? 'Mức độ' : 'Proficiency'}
          </label>
          <select id="skill-level" value={level} onChange={(e) => setLevel(e.target.value)} className={`${inputCls} mt-1`}>
            {Object.entries(profMap).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={btnSecondary}>
          {isVi ? 'Thêm' : 'Add'}
        </button>
        <button
          type="button"
          data-testid="btn-open-ai-parser-skills"
          onClick={() => setAiParserOpen(true)}
          className="px-3.5 py-2.5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:bg-emerald-700 dark:hover:bg-white transition-colors"
        >
          <Wand2 className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>{isVi ? 'Trích xuất kỹ năng từ CV' : 'Extract skills from CV'}</span>
        </button>
      </form>

      {error && (
        <div className="mt-3">
          <ErrorBox message={error} />
        </div>
      )}
      <div className="mt-4 flex justify-end">
        <button onClick={save} disabled={!dirty || saving} className={btnPrimary}>
          {saving ? (isVi ? 'Đang lưu…' : 'Saving…') : isVi ? 'Lưu kỹ năng' : 'Save Skills'}
        </button>
      </div>

      {aiParserOpen && (
        <AiResumeParserModal
          onClose={() => setAiParserOpen(false)}
          onSkillsSynced={(newSkills) => {
            setSkills(newSkills);
            setDirty(false);
          }}
        />
      )}
    </div>
  );
};

// ------------------------------------------------------------------ CVs

const CvManager: React.FC<{ onSkillsSynced?: () => void }> = ({ onSkillsSynced }) => {
  const toast = useToast();
  const { language } = useLanguage();
  const lang: 'vi' | 'en' = language === 'en' ? 'en' : 'vi';
  const isVi = lang === 'vi';
  const [cvs, setCvs] = useState<CvItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [aiParserOpen, setAiParserOpen] = useState(false);
  const [pendingDeleteCv, setPendingDeleteCv] = useState<CvItem | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () =>
    candidateApi
      .listCvs()
      .then(setCvs)
      .catch((e: Error) => {
        setCvs([]);
        setError(e.message);
      });

  useEffect(() => {
    void load();
  }, []);

  const run = async (fn: () => Promise<unknown>, success: string) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      await load();
      toast(success);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const onFile = (f?: File) => {
    if (fileRef.current) fileRef.current.value = '';
    if (!f) return;
    const msg = validateCvFile(f, lang);
    if (msg) return setError(msg);
    void run(() => candidateApi.uploadCv(f), isVi ? `Đã tải lên ${f.name}` : `Uploaded ${f.name}`);
  };

  const view = async (cv: CvItem) => {
    try {
      await openCvFile(cv.id);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div>
      {!cvs ? (
        <Spinner />
      ) : cvs.length === 0 ? (
        <p className="text-sm text-slate-500">
          {isVi ? 'Bạn chưa có CV nào. Tải CV lên để có thể ứng tuyển.' : 'You have no CVs uploaded yet. Upload a CV to apply for jobs.'}
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200/90 dark:border-slate-800 rounded-xl overflow-hidden" data-testid="cv-list">
          {cvs.map((cv) => (
            <li key={cv.id} className="flex flex-wrap items-center gap-3 p-4 hover:bg-[#FAF9F5]/80 dark:hover:bg-[#161513]/70 transition-colors">
              <span className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 stroke-[1.5]" />
              </span>
              <div className="flex-1 min-w-[160px]">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 flex flex-wrap items-center gap-1.5">
                  <span>{cv.title || cv.fileName}</span>
                  {cv.isDefault && (
                    <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                      {isVi ? 'Mặc định' : 'Default'}
                    </span>
                  )}
                  {cv.builderDocumentId && (
                    <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {isVi ? 'CV Online' : 'Online CV'}
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {cv.fileName}
                  {cv.fileSizeBytes ? ` · ${formatFileSize(cv.fileSizeBytes)}` : ''} · {formatDate(cv.createdAt, lang)}
                </p>
                {!cv.downloadable && cv.isDefault && (
                  <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-400">
                    {isVi
                      ? 'CV mặc định này chưa có tệp PDF đính kèm — hãy tải tệp mới hoặc chọn CV khác làm mặc định.'
                      : 'This default CV has no attached PDF file — upload a real file or pick another CV as default.'}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1">
                {cv.builderDocumentId && (
                  <Link
                    to={`/cv-builder/${cv.builderDocumentId}`}
                    data-testid={`btn-edit-built-cv-${cv.id}`}
                    className="px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/50 inline-flex items-center gap-1"
                  >
                    <PenLine className="w-3.5 h-3.5" /> {isVi ? 'Chỉnh sửa' : 'Edit'}
                  </Link>
                )}
                {cv.downloadable ? (
                  <button type="button" onClick={() => view(cv)} className="px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/50 cursor-pointer">
                    {isVi ? 'Xem PDF' : 'View PDF'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={busy}
                    className="px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/50 inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Upload className="w-3 h-3" />
                    {isVi ? 'Tải file PDF' : 'Upload PDF'}
                  </button>
                )}
                {!cv.isDefault && (
                  <button
                    type="button"
                    onClick={() => run(() => candidateApi.setDefaultCv(cv.id), isVi ? 'Đã đặt CV mặc định' : 'Default CV updated')}
                    disabled={busy}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Star className="w-3.5 h-3.5" /> {isVi ? 'Đặt mặc định' : 'Set default'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPendingDeleteCv(cv)}
                  disabled={busy}
                  aria-label={isVi ? `Xóa CV ${cv.title || cv.fileName}` : `Delete CV ${cv.title || cv.fileName}`}
                  className="min-w-[32px] min-h-[32px] flex items-center justify-center text-slate-500 rounded-lg hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <div className="mt-3">
          <ErrorBox message={error} />
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">{isVi ? 'PDF, DOC, DOCX · tối đa 5MB' : 'PDF, DOC, DOCX · max 5MB'}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/cv-builder"
            data-testid="btn-profile-open-cv-builder"
            className="h-9 px-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors"
          >
            <FilePlus2 className="w-3.5 h-3.5 stroke-[1.5]" />
            <span>{isVi ? 'Tạo CV Online' : 'Create Online CV'}</span>
          </Link>
          <button
            type="button"
            data-testid="btn-open-ai-parser-cv"
            onClick={() => setAiParserOpen(true)}
            className="h-9 px-3.5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer hover:bg-emerald-700 dark:hover:bg-white transition-colors"
          >
            <Wand2 className="w-3.5 h-3.5 stroke-[1.5]" />
            <span>{isVi ? 'Trích xuất CV bằng AI' : 'Parse CV with AI'}</span>
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={`${btnSecondary} !h-9 !py-0 !px-3.5 !text-xs`}>
            <Upload className="w-3.5 h-3.5 stroke-[1.5]" /> {busy ? (isVi ? 'Đang xử lý…' : 'Uploading…') : isVi ? 'Tải CV lên' : 'Upload CV'}
          </button>
        </div>
        <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" data-testid="cv-upload-input" onChange={(e) => onFile(e.target.files?.[0])} />
      </div>

      {aiParserOpen && (
        <AiResumeParserModal
          onClose={() => setAiParserOpen(false)}
          existingCvs={cvs || []}
          onSkillsSynced={() => {
            void load();
            onSkillsSynced?.();
            toast(isVi ? 'Đã cập nhật kỹ năng vào hồ sơ thành công.' : 'Skills synced to profile.');
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingDeleteCv)}
        title={isVi ? 'Xóa tệp CV này?' : 'Delete this CV?'}
        message={
          pendingDeleteCv
            ? isVi
              ? `Bạn có chắc muốn xóa CV "${pendingDeleteCv.title || pendingDeleteCv.fileName}" khỏi hồ sơ?`
              : `Are you sure you want to delete "${pendingDeleteCv.title || pendingDeleteCv.fileName}" from your profile?`
            : ''
        }
        confirmLabel={isVi ? 'Xóa CV' : 'Delete CV'}
        danger
        busy={busy}
        onConfirm={async () => {
          if (!pendingDeleteCv) return;
          const targetId = pendingDeleteCv.id;
          setPendingDeleteCv(null);
          await run(() => candidateApi.deleteCv(targetId), isVi ? 'Đã xóa CV' : 'CV deleted');
        }}
        onCancel={() => setPendingDeleteCv(null)}
      />
    </div>
  );
};

// ------------------------------------------------------------------ password change

const PasswordChangeForm: React.FC = () => {
  const toast = useToast();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!currentPassword) return setError(isVi ? 'Vui lòng nhập mật khẩu hiện tại.' : 'Please enter your current password.');
    if (newPassword.length < 6) return setError(isVi ? 'Mật khẩu mới phải có ít nhất 6 ký tự.' : 'New password must be at least 6 characters.');
    if (newPassword !== confirmPassword) return setError(isVi ? 'Mật khẩu xác nhận không khớp.' : 'Password confirmation does not match.');
    setSaving(true);
    try {
      await userApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast(isVi ? 'Đổi mật khẩu thành công' : 'Password updated successfully');
    } catch (err: any) {
      setError(err.response?.data?.message || (err as Error).message || (isVi ? 'Lỗi đổi mật khẩu' : 'Failed to update password'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label={isVi ? 'Mật khẩu hiện tại' : 'Current Password'} htmlFor="current-pw">
          <input
            id="current-pw"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={inputCls}
            placeholder="••••••••"
            required
          />
        </Field>
        <Field label={isVi ? 'Mật khẩu mới' : 'New Password'} htmlFor="new-pw" hint={isVi ? 'Tối thiểu 6 ký tự' : 'Minimum 6 characters'}>
          <input
            id="new-pw"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={inputCls}
            placeholder="••••••••"
            required
          />
        </Field>
        <Field label={isVi ? 'Xác nhận mật khẩu mới' : 'Confirm New Password'} htmlFor="confirm-pw">
          <input
            id="confirm-pw"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputCls}
            placeholder="••••••••"
            required
          />
        </Field>
      </div>

      {error && <ErrorBox message={error} />}

      <div className="flex justify-end pt-1">
        <button type="submit" disabled={saving} className={btnPrimary}>
          {saving ? (isVi ? 'Đang cập nhật…' : 'Updating…') : isVi ? 'Đổi mật khẩu' : 'Change Password'}
        </button>
      </div>
    </form>
  );
};

// ------------------------------------------------------------------ page

export const ProfilePage: React.FC = () => {
  const { isCandidate } = useAuth();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const location = useLocation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [subStatus, setSubStatus] = useState<MySubscriptionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [skillsRefreshKey, setSkillsRefreshKey] = useState(0);
  const { applications } = useMyApplications();
  const { saved } = useSavedJobs();
  usePageTitle(isCandidate ? (isVi ? 'Hồ sơ & CV' : 'Profile & CVs') : isVi ? 'Tài khoản' : 'Account');

  useEffect(() => {
    userApi.getMe().then(setProfile).catch((e: Error) => setError(e.message));
    if (isCandidate) {
      subscriptionApi.getMyStatus().then(setSubStatus).catch(() => undefined);
    }
  }, [isCandidate]);

  useEffect(() => {
    if (profile && location.hash && location.hash.length > 1) {
      try {
        const id = decodeURIComponent(location.hash.slice(1));
        document.getElementById(id)?.scrollIntoView();
      } catch {
        // Ignore malformed URL hash fragments
      }
    }
  }, [profile, location.hash]);

  if (error)
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <ErrorBox message={error} />
      </div>
    );
  if (!profile) return <PageLoader />;

  const interviews = applications.filter((a) => ['INTERVIEW', 'OFFERED', 'HIRED'].includes(a.currentStage)).length;
  const completenessFields = [profile.fullName, profile.phone, profile.headline, profile.city, profile.bio, profile.avatarUrl, profile.linkedinUrl || profile.githubUrl || profile.portfolioUrl];
  const completeness = Math.round((completenessFields.filter(Boolean).length / completenessFields.length) * 100);
  const stats = isCandidate
    ? [
        {
          icon: FileCheck2,
          value: applications.length,
          label: isVi ? 'Việc đã ứng tuyển' : 'Applied Jobs',
          sub: isVi ? 'Theo dõi trạng thái' : 'Track application status',
          to: '/applications',
          tone: 'bg-emerald-600 text-white',
        },
        {
          icon: CalendarCheck,
          value: interviews,
          label: isVi ? 'Vào phỏng vấn' : 'Interviews',
          sub: isVi ? 'PV, Offer & Nhận việc' : 'Interviews & offers',
          to: '/applications',
          tone: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
        },
        {
          icon: Bookmark,
          value: saved.length,
          label: isVi ? 'Việc đã lưu' : 'Saved jobs',
          sub: isVi ? 'Xem lại sau' : 'Saved for later',
          to: '/saved-jobs',
          tone: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
        },
        {
          icon: Gauge,
          value: `${completeness}%`,
          label: isVi ? 'Hoàn thiện hồ sơ' : 'Completeness',
          sub: isVi ? 'Hồ sơ & liên kết' : 'Profile & links',
          to: '#info',
          tone: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
        },
      ]
    : [];

  const isVipCandidate = (subStatus?.activeTier ?? '').toUpperCase() === 'VIP';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-soft-sm dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]">
        <div
          className={`relative h-36 sm:h-44 overflow-hidden border-b ${
            isVipCandidate
              ? 'border-amber-300/80 dark:border-amber-700/50'
              : 'border-slate-200/80 dark:border-slate-800'
          }`}
        >
          <img
            src="/images/profile-cover-studio.webp"
            alt=""
            aria-hidden="true"
            width={1344}
            height={756}
            className="w-full h-full object-cover object-center dark:brightness-[0.62] dark:contrast-[1.06]"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(21, 21, 19, 0.14) 0%, rgba(21, 21, 19, 0.04) 50%, rgba(21, 21, 19, 0.34) 100%)',
            }}
            aria-hidden="true"
          />
          {isCandidate && profile.isOpenToWork && (
            <span className="absolute top-3.5 left-4 sm:left-8 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/95 dark:bg-[#1C1B19]/90 backdrop-blur-sm border border-emerald-200/90 dark:border-emerald-800/70 shadow-soft-xs text-emerald-800 dark:text-emerald-300 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              {isVi ? 'Đang tìm việc' : 'Open to work'}
            </span>
          )}
          {isCandidate && (
            <Link
              to="/cv-builder"
              className="hidden sm:inline-flex items-center gap-1.5 absolute top-3.5 right-6 px-3 py-1.5 rounded-lg bg-white/90 dark:bg-[#1C1B19]/90 backdrop-blur-sm border border-slate-200/90 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-[#1C1B19] shadow-soft-xs transition-colors duration-150"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 stroke-[1.6]" />
              <span>{isVi ? 'Mở trình tạo CV A4' : 'Open A4 CV Studio'}</span>
            </Link>
          )}
        </div>
        <div className="px-5 sm:px-8 pb-6">
          <div className="relative flex flex-col sm:flex-row sm:items-start gap-4 -mt-10 sm:-mt-12">
            <div className={`p-1 bg-white dark:bg-[#1C1B19] rounded-2xl shadow-soft-sm w-fit shrink-0 ${isVipCandidate ? 'ring-2 ring-amber-500/80' : 'ring-1 ring-slate-200 dark:ring-slate-800'}`}>
              <Avatar name={profile.fullName} url={profile.avatarUrl} size="w-20 h-20 sm:w-24 sm:h-24 text-2xl rounded-xl" />
            </div>
            <div className="min-w-0 flex-1 sm:pt-14">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-slate-50">{profile.fullName}</h1>
                {isCandidate && <TierBadge tier={subStatus?.activeTier} kind="candidate" size="sm" />}
              </div>
              {(profile.headline || profile.jobTitle) && (
                <p className="mt-0.5 font-medium text-emerald-700 dark:text-emerald-400">{isCandidate ? profile.headline : profile.jobTitle}</p>
              )}
              <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
                {profile.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 stroke-[1.5]" />
                    {getCityLabel(profile.city, language)}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 min-w-0">
                  <Mail className="w-3.5 h-3.5 shrink-0 stroke-[1.5]" />
                  <span className="truncate">{profile.email}</span>
                </span>
                {!isCandidate && profile.companyName && (
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 stroke-[1.5]" />
                    {profile.companyName}
                  </span>
                )}
              </p>
            </div>
            {isCandidate && (
              <Link
                to="/applications"
                className="sm:self-end sm:mb-1 shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] shadow-[0_1px_2px_rgba(16,76,59,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] text-sm font-medium transition-colors"
              >
                {isVi ? 'Việc đã ứng tuyển →' : 'My applications →'}
              </Link>
            )}
          </div>
        </div>

        {/* Flush Hairline-Divided KPI Ledger Strip (2x2 on mobile, 4x1 on desktop) */}
        {stats.length > 0 && (
          <div className="border-t border-slate-200/80 dark:border-slate-800 bg-slate-200/80 dark:bg-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-px">
            {stats.map((s) => (
              <Link
                key={s.label}
                to={s.to}
                className="group px-3 py-3 sm:px-5 sm:py-4 bg-[#FAF9F5] dark:bg-[#161513] hover:bg-white dark:hover:bg-[#1C1B19] flex items-center gap-2.5 sm:gap-3.5 transition-colors duration-150"
              >
                <span className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center shrink-0 ${s.tone}`}>
                  <s.icon className="w-4 h-4 stroke-[1.5]" />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-base sm:text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-50 leading-tight group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">{s.value}</span>
                  <span className="block text-[11.5px] sm:text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug mt-0.5 truncate">{s.label}</span>
                  <span className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 leading-snug truncate">{s.sub}</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {isCandidate && subStatus && (
        <div
          data-testid="candidate-vip-card"
          className={`relative overflow-hidden rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
            (subStatus.activeTier ?? 'FREE').toUpperCase() === 'VIP'
              ? 'bg-amber-50/40 dark:bg-[#1C1B19] border-amber-300/80 dark:border-amber-700/60'
              : 'bg-white dark:bg-[#1C1B19] border-slate-200/90 dark:border-slate-800'
          }`}
        >
          <img
            src="/images/employer-vip-atelier.webp"
            alt=""
            aria-hidden="true"
            width={1344}
            height={756}
            className="hidden sm:block absolute inset-y-0 right-0 w-64 h-full object-cover object-center opacity-[0.18] dark:opacity-[0.22] pointer-events-none select-none"
            style={{
              maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0) 100%)',
            }}
          />
          <div className="relative z-[1] flex items-start gap-3.5 min-w-0">
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                (subStatus.activeTier ?? 'FREE').toUpperCase() === 'VIP'
                  ? 'bg-amber-100 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                  : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/70 text-amber-700 dark:text-amber-400'
              }`}
            >
              <Crown className="w-5 h-5 stroke-[1.5]" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-editorial text-lg sm:text-xl font-medium tracking-tight text-slate-900 dark:text-slate-50">
                  {subStatus.isActivePaidPlan
                    ? isVi
                      ? subStatus.activePlanNameVi
                      : subStatus.activePlanNameEn
                    : isVi
                      ? 'Làm nổi bật hồ sơ với gói Ứng viên VIP'
                      : 'Stand out to recruiters with Candidate VIP'}
                </h2>
                <TierBadge tier={subStatus.activeTier} kind="candidate" />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed max-w-2xl">
                {subStatus.isActivePaidPlan
                  ? isVi
                    ? `Hồ sơ của bạn đang gắn huy hiệu Ứng viên VIP và hiển thị ưu tiên trong Kho ứng viên (còn ${subStatus.daysRemaining} ngày).`
                    : `Your profile carries the VIP badge and stands out in Recruiter Talent Pool views (${subStatus.daysRemaining}d remaining).`
                  : isVi
                    ? 'Nhận huy hiệu Ứng viên VIP và hiển thị nổi bật trong Kho ứng viên trước các nhà tuyển dụng.'
                    : 'Get the VIP badge and stand out in Recruiter Talent Pool searches and applicant queues.'}
              </p>
            </div>
          </div>
          <Link
            to="/pricing"
            data-testid="btn-profile-vip-plan"
            className={`relative z-[1] shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              subStatus.isActivePaidPlan
                ? 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1C1B19] text-slate-800 dark:text-slate-100 hover:border-slate-400'
                : 'bg-amber-600 hover:bg-amber-700 text-white shadow-soft-xs'
            }`}
          >
            <Crown className="w-4 h-4 stroke-[1.5]" />
            {subStatus.isActivePaidPlan
              ? isVi
                ? 'Quản lý gói VIP'
                : 'Manage VIP plan'
              : isVi
                ? 'Nâng cấp Ứng viên VIP'
                : 'Upgrade to VIP'}
          </Link>
        </div>
      )}

      {isCandidate && (
        <Card
          id="cv"
          title={isVi ? 'CV của tôi' : 'My CVs'}
          description={isVi ? 'CV mặc định sẽ được chọn sẵn khi bạn ứng tuyển.' : 'Your default CV will be pre-selected when you apply for jobs.'}
        >
          <CvManager onSkillsSynced={() => setSkillsRefreshKey((k) => k + 1)} />
        </Card>
      )}
      {isCandidate && (
        <Card
          id="skills"
          title={isVi ? 'Kỹ năng' : 'Skills'}
          description={
            isVi
              ? 'Dùng để tính mức độ phù hợp giữa hồ sơ của bạn và kỹ năng yêu cầu của từng tin tuyển dụng.'
              : 'Used to compute AI match scores between your profile and job requirements.'
          }
        >
          <SkillsEditor refreshKey={skillsRefreshKey} />
        </Card>
      )}
      <Card id="info" title={isVi ? 'Thông tin cá nhân' : 'Personal Information'}>
        <ProfileForm profile={profile} onSaved={setProfile} candidate={isCandidate} />
      </Card>
      <Card
        id="security"
        title={isVi ? 'Bảo mật & Mật khẩu' : 'Security & Password'}
        description={isVi ? 'Cập nhật mật khẩu định kỳ để bảo vệ tài khoản của bạn.' : 'Update your password regularly to keep your account secure.'}
      >
        <PasswordChangeForm />
      </Card>
    </div>
  );
};
