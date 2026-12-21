import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Calendar,
  Camera,
  Code2,
  EyeOff,
  Globe,
  Link2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
  User,
  Wand2,
  X,
} from 'lucide-react';
import type {
  CvContent,
  CvFontKey,
  CvLayoutKey,
  CvPersonalInfo,
  CvReorderableSectionKey,
  CvSectionVisibility,
} from '../../lib/types';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  FONT_OPTIONS,
  FONT_SIZE_OPTIONS,
  LINE_SPACING_OPTIONS,
  SIDEBAR_SECTION_KEYS,
  normalizeSectionOrder,
  normalizeStyleConfig,
  type CvSectionKey,
} from './cvBuilderDefaults';

interface CvA4PreviewProps {
  content: CvContent;
  layout: CvLayoutKey;
  accentColor: string;
  fontFamily: CvFontKey;
  cvLanguage: 'vi' | 'en';
  editable?: boolean;
  /** Legacy alias for read-only previews (e.g. template gallery thumbnails). */
  interactive?: boolean;
  onChange?: (updater: (prev: CvContent) => CvContent) => void;
  activeSection?: CvSectionKey;
  onSelectSection?: (section: CvSectionKey) => void;
  id?: string;
}

const LABELS = {
  vi: {
    contact: 'THÔNG TIN LIÊN HỆ',
    summary: 'MỤC TIÊU NGHỀ NGHIỆP',
    experience: 'KINH NGHIỆM LÀM VIỆC',
    education: 'HỌC VẤN',
    skills: 'KỸ NĂNG CHUYÊN MÔN',
    projects: 'DỰ ÁN TIÊU BIỂU',
    certifications: 'CHỨNG CHỈ',
    languages: 'NGOẠI NGỮ',
    awards: 'GIẢI THƯỞNG & HOẠT ĐỘNG',
    tech: 'Công nghệ',
    emptyName: 'HỌ VÀ TÊN CỦA BẠN',
    emptyHeadline: 'Vị trí ứng tuyển / Chức danh',
    emptySummary: 'Nhấp để viết 2–4 câu giới thiệu thế mạnh, số năm kinh nghiệm và mục tiêu nghề nghiệp...',
    addExp: 'Thêm kinh nghiệm',
    addProj: 'Thêm dự án',
    addEdu: 'Thêm học vấn',
    addCert: 'Thêm chứng chỉ',
    addLang: 'Thêm ngoại ngữ',
    addAward: 'Thêm giải thưởng',
    addBullet: 'Thêm dòng thành tích',
    addSkillPlaceholder: 'Thêm kỹ năng (Enter)...',
    aiSuggest: 'Gợi ý nhanh',
    moveUp: 'Chuyển lên',
    moveDown: 'Chuyển xuống',
    hideSec: 'Ẩn mục này',
    changePhoto: 'Đổi ảnh',
    moreContacts: 'Thêm liên kết',
  },
  en: {
    contact: 'CONTACT',
    summary: 'PROFESSIONAL SUMMARY',
    experience: 'WORK EXPERIENCE',
    education: 'EDUCATION',
    skills: 'CORE SKILLS',
    projects: 'FEATURED PROJECTS',
    certifications: 'CERTIFICATIONS',
    languages: 'LANGUAGES',
    awards: 'AWARDS & HONORS',
    tech: 'Tech Stack',
    emptyName: 'YOUR FULL NAME',
    emptyHeadline: 'Target Role / Professional Headline',
    emptySummary: 'Click to write 2–4 concise sentences about your strengths, years of experience, and goals...',
    addExp: 'Add experience',
    addProj: 'Add project',
    addEdu: 'Add education',
    addCert: 'Add certification',
    addLang: 'Add language',
    addAward: 'Add award',
    addBullet: 'Add achievement bullet',
    addSkillPlaceholder: 'Add skill (Enter)...',
    aiSuggest: 'Quick suggest',
    moveUp: 'Move up',
    moveDown: 'Move down',
    hideSec: 'Hide section',
    changePhoto: 'Photo',
    moreContacts: 'Add links',
  },
} as const;

const SKILL_LEVEL_CYCLE = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] as const;
const SKILL_PCT: Record<string, number> = {
  EXPERT: 96,
  ADVANCED: 80,
  INTERMEDIATE: 62,
  BEGINNER: 40,
};
const SKILL_LEVEL_LABEL: Record<string, { vi: string; en: string }> = {
  BEGINNER: { vi: 'Cơ bản', en: 'Beginner' },
  INTERMEDIATE: { vi: 'Khá', en: 'Intermediate' },
  ADVANCED: { vi: 'Thành thạo', en: 'Advanced' },
  EXPERT: { vi: 'Chuyên gia', en: 'Expert' },
};

const SECTION_VIS_KEY: Record<CvReorderableSectionKey, keyof CvSectionVisibility> = {
  summary: 'showSummary',
  experience: 'showExperience',
  projects: 'showProjects',
  education: 'showEducation',
  skills: 'showSkills',
  languages: 'showLanguages',
  certifications: 'showCertifications',
  awards: 'showAwards',
};

// ------------------------------------------------------------------ Inline Input Primitives

interface InlineFieldProps {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  editable: boolean;
  className?: string;
  style?: React.CSSProperties;
  darkSurface?: boolean;
  align?: 'left' | 'center' | 'right';
  uppercase?: boolean;
  autoSize?: boolean;
  testId?: string;
  ariaLabel?: string;
}

const InlineField: React.FC<InlineFieldProps> = ({
  value,
  onChange,
  placeholder,
  editable,
  className = '',
  style,
  darkSurface = false,
  align = 'left',
  uppercase = false,
  autoSize = false,
  testId,
  ariaLabel,
}) => {
  const alignCls = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
  if (!editable) {
    return (
      <span className={`block ${alignCls} ${uppercase ? 'uppercase' : ''} ${className}`} style={style}>
        {value.trim() || placeholder}
      </span>
    );
  }
  const surfaceCls = darkSurface
    ? 'hover:bg-white/15 focus:bg-white/20 placeholder:text-white/55 focus:ring-white/60'
    : 'hover:bg-emerald-50/60 focus:bg-emerald-50/75 placeholder:text-slate-500 focus:ring-emerald-500/60';
  if (autoSize) {
    return (
      <span className="relative inline-grid items-center max-w-full align-middle">
        <span
          aria-hidden="true"
          style={style}
          className={`print:hidden col-start-1 row-start-1 invisible whitespace-pre px-1 ${
            uppercase ? 'uppercase' : ''
          } ${className}`}
        >
          {value || placeholder}
        </span>
        <input
          type="text"
          data-testid={testId}
          aria-label={ariaLabel || placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={style}
          className={`print:hidden col-start-1 row-start-1 w-full min-w-[2ch] bg-transparent outline-none rounded px-1 transition-colors focus:ring-1 ${alignCls} ${
            uppercase ? 'uppercase' : ''
          } ${surfaceCls} ${className}`}
        />
        <span
          aria-hidden="true"
          style={style}
          className={`sr-only print:not-sr-only print:inline col-start-1 row-start-1 ${alignCls} ${
            uppercase ? 'uppercase' : ''
          } ${className}`}
        >
          {value}
        </span>
      </span>
    );
  }
  return (
    <span className="relative block min-w-0 w-full">
      <input
        type="text"
        data-testid={testId}
        aria-label={ariaLabel || placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={style}
        className={`print:hidden w-full bg-transparent outline-none rounded px-1 -mx-1 transition-colors focus:ring-1 ${alignCls} ${
          uppercase ? 'uppercase' : ''
        } ${surfaceCls} ${className}`}
      />
      <span
        aria-hidden="true"
        style={style}
        className={`sr-only print:not-sr-only print:block ${alignCls} ${uppercase ? 'uppercase' : ''} ${className}`}
      >
        {value}
      </span>
    </span>
  );
};

interface AutoGrowTextareaProps {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  editable: boolean;
  className?: string;
  style?: React.CSSProperties;
  testId?: string;
  ariaLabel?: string;
}

const AutoGrowTextarea: React.FC<AutoGrowTextareaProps> = ({
  value,
  onChange,
  placeholder,
  editable,
  className = '',
  style,
  testId,
  ariaLabel,
}) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 18)}px`;
  }, [value, style?.fontSize, style?.lineHeight]);

  if (!editable) {
    return (
      <p className={`whitespace-pre-line ${className}`} style={style}>
        {value}
      </p>
    );
  }

  return (
    <div className="relative w-full">
      <textarea
        ref={ref}
        rows={1}
        data-testid={testId}
        aria-label={ariaLabel || placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={style}
        className={`print:hidden block w-full resize-none overflow-hidden bg-transparent outline-none rounded px-1 -mx-1 transition-colors hover:bg-emerald-50/60 focus:bg-emerald-50/75 placeholder:text-slate-500 focus:ring-1 focus:ring-emerald-500/60 ${className}`}
      />
      <p
        aria-hidden="true"
        style={style}
        className={`sr-only print:not-sr-only print:block whitespace-pre-line ${className}`}
      >
        {value}
      </p>
    </div>
  );
};

// ------------------------------------------------------------------ Main WYSIWYG A4 Component

export const CvA4Preview: React.FC<CvA4PreviewProps> = ({
  content,
  layout,
  accentColor,
  fontFamily,
  cvLanguage,
  editable = true,
  interactive,
  onChange,
  activeSection,
  onSelectSection,
  id,
}) => {
  const isVi = cvLanguage !== 'en';
  const { language: appLanguage } = useLanguage();
  const uiIsVi = appLanguage !== 'en';
  const toast = useToast();
  const t = LABELS[isVi ? 'vi' : 'en'];
  const uiT = LABELS[uiIsVi ? 'vi' : 'en'];
  const p = content.personal;
  const vis = content.sections;
  const fontCss = FONT_OPTIONS.find((f) => f.key === fontFamily)?.cssFamily ?? FONT_OPTIONS[0].cssFamily;
  const styleCfg = normalizeStyleConfig(content.style);
  const fScale = FONT_SIZE_OPTIONS.find((o) => o.key === styleCfg.fontSize)?.scale ?? 1.0;
  const sScale = LINE_SPACING_OPTIONS.find((o) => o.key === styleCfg.lineSpacing)?.scale ?? 1.0;

  const fs = (px: number) => `${(px * fScale).toFixed(2)}px`;
  const lh = (base = 1.55) => Number((base * (0.85 + 0.15 * sScale)).toFixed(2));
  const sectionGapCls =
    styleCfg.lineSpacing === 'compact'
      ? 'space-y-3.5'
      : styleCfg.lineSpacing === 'relaxed'
      ? 'space-y-6'
      : 'space-y-5';

  const canEdit = Boolean(editable && interactive !== false && onChange);
  const [newSkillText, setNewSkillText] = useState('');
  const [showExtraContacts, setShowExtraContacts] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNewSkillText('');
  }, [layout]);

  const mutate = (updater: (prev: CvContent) => CvContent) => {
    if (onChange) onChange(updater);
  };

  const updatePersonal = (field: keyof CvPersonalInfo, value: string) => {
    mutate((prev) => ({ ...prev, personal: { ...prev.personal, [field]: value } }));
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    return copy;
  };

  const sectionOrder = normalizeSectionOrder(content.sectionOrder);

  // Move section up or down relative to the visible sections in its active column
  const moveSection = (key: CvReorderableSectionKey, dir: -1 | 1, columnVisibleKeys: CvReorderableSectionKey[]) => {
    const colIdx = columnVisibleKeys.indexOf(key);
    const swapColIdx = colIdx + dir;
    if (colIdx < 0 || swapColIdx < 0 || swapColIdx >= columnVisibleKeys.length) return;
    const neighborKey = columnVisibleKeys[swapColIdx];
    mutate((prev) => {
      const order = [...normalizeSectionOrder(prev.sectionOrder)];
      const i = order.indexOf(key);
      const j = order.indexOf(neighborKey);
      if (i < 0 || j < 0) return prev;
      [order[i], order[j]] = [order[j], order[i]];
      return { ...prev, sectionOrder: order };
    });
  };

  const hideSection = (key: CvReorderableSectionKey) => {
    const visKey = SECTION_VIS_KEY[key];
    mutate((prev) => ({ ...prev, sections: { ...prev.sections, [visKey]: false } }));
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 1.5 * 1024 * 1024) {
      toast(isVi ? 'Vui lòng chọn ảnh PNG/JPG nhỏ hơn 1.5MB.' : 'Please choose a PNG/JPG image under 1.5MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        mutate((prev) => ({
          ...prev,
          personal: { ...prev.personal, avatarUrl: reader.result as string },
          sections: { ...prev.sections, showAvatar: true },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAiPolishSummary = () => {
    const headline = p.headline.trim() || (isVi ? 'Chuyên viên' : 'Specialist');
    const topSkills = content.skills
      .slice(0, 4)
      .map((s) => s.name)
      .filter(Boolean)
      .join(', ');
    const polished = isVi
      ? `Chuyên viên ${headline} có tư duy giải quyết vấn đề sắc bén${
          topSkills ? ` và thế mạnh chuyên sâu về ${topSkills}` : ''
        }. Luôn chú trọng hiệu quả thực tế, tinh thần phối hợp đa phòng ban và không ngừng tối ưu quy trình để tạo ra giá trị đo lường được cho doanh nghiệp.`
      : `Results-driven ${headline} with strong analytical problem-solving skills${
          topSkills ? ` and hands-on expertise in ${topSkills}` : ''
        }. Committed to delivering measurable business impact, clean execution, and collaborative excellence across cross-functional teams.`;
    mutate((prev) => ({ ...prev, summary: polished, sections: { ...prev.sections, showSummary: true } }));
  };

  const addSkillInline = () => {
    const clean = newSkillText.trim();
    if (!clean) return;
    if (content.skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) {
      setNewSkillText('');
      return;
    }
    mutate((prev) => ({
      ...prev,
      skills: [...prev.skills, { name: clean, level: 'ADVANCED', category: 'Core' }],
      sections: { ...prev.sections, showSkills: true },
    }));
    setNewSkillText('');
  };

  const addExperience = () =>
    mutate((prev) => ({
      ...prev,
      sections: { ...prev.sections, showExperience: true },
      experiences: [
        ...prev.experiences,
        {
          id: `exp-${Date.now()}`,
          role: '',
          company: '',
          period: isVi ? '01/2024 - Hiện tại' : '01/2024 - Present',
          location: prev.personal.location || '',
          bullets: [''],
        },
      ],
    }));

  const addProject = () =>
    mutate((prev) => ({
      ...prev,
      sections: { ...prev.sections, showProjects: true },
      projects: [
        ...prev.projects,
        { id: `prj-${Date.now()}`, name: '', role: '', period: '2024', techStack: '', link: '', bullets: [''] },
      ],
    }));

  const addEducation = () =>
    mutate((prev) => ({
      ...prev,
      sections: { ...prev.sections, showEducation: true },
      educations: [...prev.educations, { id: `edu-${Date.now()}`, school: '', degree: '', year: '2020 - 2024', details: '' }],
    }));

  const addCertification = () =>
    mutate((prev) => ({
      ...prev,
      sections: { ...prev.sections, showCertifications: true },
      certifications: [...prev.certifications, { id: `cert-${Date.now()}`, name: '', issuer: '', year: '2024' }],
    }));

  const addLanguage = () =>
    mutate((prev) => ({
      ...prev,
      sections: { ...prev.sections, showLanguages: true },
      languages: [...prev.languages, { id: `lang-${Date.now()}`, name: '', level: '' }],
    }));

  const addAward = () =>
    mutate((prev) => ({
      ...prev,
      sections: { ...prev.sections, showAwards: true },
      awards: [...prev.awards, { id: `awd-${Date.now()}`, name: '', issuer: '', year: '2024' }],
    }));

  // ------------------------------------------------------------------ Shared Render Helpers

  const renderSectionTitle = (title: string) => (
    <div className="mb-2">
      <h2
        className="font-bold uppercase tracking-[0.08em] pb-1 border-b"
        style={{ fontSize: fs(11), color: accentColor, borderColor: `${accentColor}40` }}
      >
        {title}
      </h2>
    </div>
  );

  const wrapReorderableSection = (
    key: CvReorderableSectionKey,
    columnVisibleKeys: CvReorderableSectionKey[],
    children: React.ReactNode,
    onAddAction?: { label: string; icon?: React.ElementType; onClick: () => void }
  ) => {
    const colIdx = columnVisibleKeys.indexOf(key);
    const canUp = colIdx > 0;
    const canDown = colIdx >= 0 && colIdx < columnVisibleKeys.length - 1;
    const isSelected = activeSection === key;
    const AddIcon = onAddAction?.icon ?? Plus;

    return (
      <div
        key={key}
        data-testid={`cv-section-${key}`}
        onClick={() => onSelectSection?.(key)}
        className={`group/sec relative rounded-lg transition-colors -mx-2 px-2 py-1 ${
          canEdit
            ? isSelected
              ? 'ring-1 ring-emerald-500/50 bg-emerald-50/10'
              : 'hover:ring-1 hover:ring-dashed hover:ring-emerald-500/50'
            : ''
        }`}
      >
        {canEdit && (
          <div
            className={`print:hidden transition-opacity absolute -top-4 right-1 z-20 flex items-center gap-0.5 bg-white border border-slate-200 rounded-lg shadow-md px-1 py-0.5 text-[11px] ${
              isSelected
                ? 'opacity-100'
                : 'opacity-0 group-hover/sec:opacity-100 group-focus-within/sec:opacity-100'
            }`}
          >
            <button
              type="button"
              data-testid={`cv-move-up-${key}`}
              disabled={!canUp}
              onClick={(e) => {
                e.stopPropagation();
                moveSection(key, -1, columnVisibleKeys);
              }}
              title={uiT.moveUp}
              aria-label={`${uiT.moveUp} ${key}`}
              className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowUp className="w-3 h-3" />
            </button>
            <button
              type="button"
              data-testid={`cv-move-down-${key}`}
              disabled={!canDown}
              onClick={(e) => {
                e.stopPropagation();
                moveSection(key, 1, columnVisibleKeys);
              }}
              title={uiT.moveDown}
              aria-label={`${uiT.moveDown} ${key}`}
              className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowDown className="w-3 h-3" />
            </button>
            {onAddAction && (
              <>
                <span className="w-px h-3 bg-slate-200 mx-0.5" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddAction.onClick();
                  }}
                  className="px-1.5 py-0.5 rounded hover:bg-emerald-50 text-emerald-700 font-bold inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <AddIcon className="w-3 h-3" />
                  <span>{onAddAction.label}</span>
                </button>
              </>
            )}
            <span className="w-px h-3 bg-slate-200 mx-0.5" />
            <button
              type="button"
              data-testid={`cv-hide-sec-${key}`}
              onClick={(e) => {
                e.stopPropagation();
                hideSection(key);
              }}
              title={uiT.hideSec}
              aria-label={`${uiT.hideSec} ${key}`}
              className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
            >
              <EyeOff className="w-3 h-3" />
            </button>
          </div>
        )}
        {children}
      </div>
    );
  };

  const initials = (p.fullName || 'TB')
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const renderAvatar = (sizeCls = 'w-20 h-20', borderColor = accentColor) => {
    if (!vis.showAvatar) return null;
    return (
      <div className="relative group/avatar shrink-0">
        {p.avatarUrl ? (
          <img
            src={p.avatarUrl}
            alt={p.fullName || 'Avatar'}
            className={`${sizeCls} rounded-full object-cover border-2 shadow-sm`}
            style={{ borderColor }}
          />
        ) : (
          <div
            className={`${sizeCls} rounded-full flex items-center justify-center font-bold text-lg text-white shadow-sm ${
              borderColor === '#ffffff' ? 'border-2 border-white/75' : ''
            }`}
            style={{ backgroundColor: borderColor === '#ffffff' ? 'rgba(255, 255, 255, 0.16)' : accentColor }}
          >
            {initials || <User className="w-7 h-7" />}
          </div>
        )}

        {canEdit && (
          <>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleAvatarUpload}
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label={uiT.changePhoto}
              className="print:hidden opacity-0 group-hover/avatar:opacity-100 focus-visible:opacity-100 transition-opacity absolute inset-0 rounded-full bg-slate-900/55 text-white flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>{uiT.changePhoto}</span>
            </button>
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label={uiT.changePhoto}
              title={uiT.changePhoto}
              className="lg:hidden print:hidden absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white text-slate-700 border border-slate-300 shadow-sm flex items-center justify-center cursor-pointer"
            >
              <Camera className="w-3 h-3" />
            </button>
            {p.avatarUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  updatePersonal('avatarUrl', '');
                }}
                title={isVi ? 'Xóa ảnh' : 'Remove photo'}
                aria-label={isVi ? 'Xóa ảnh đại diện' : 'Remove profile photo'}
                className="print:hidden opacity-0 max-lg:opacity-100 group-hover/avatar:opacity-100 focus-visible:opacity-100 transition-opacity absolute -top-1 -right-1 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </>
        )}
      </div>
    );
  };

  // Contact field definitions (core fields always editable on sheet; optional links shown if filled or expanded)
  const coreContactFields: {
    field: keyof CvPersonalInfo;
    icon: React.ElementType;
    placeholder: string;
    testId?: string;
  }[] = [
    { field: 'email', icon: Mail, placeholder: 'email@example.com', testId: 'cv-input-email' },
    { field: 'phone', icon: Phone, placeholder: '0901 234 567', testId: 'cv-input-phone' },
    { field: 'location', icon: MapPin, placeholder: isVi ? 'TP. Hồ Chí Minh' : 'Ho Chi Minh City' },
  ];

  const extraContactFields: {
    field: keyof CvPersonalInfo;
    icon: React.ElementType;
    placeholder: string;
    testId?: string;
  }[] = [
    { field: 'dateOfBirth', icon: Calendar, placeholder: '14/05/1999' },
    { field: 'linkedin', icon: Link2, placeholder: 'linkedin.com/in/username' },
    { field: 'github', icon: Code2, placeholder: 'github.com/username' },
    { field: 'portfolio', icon: Globe, placeholder: 'yourportfolio.dev' },
  ];

  const visibleContacts = [
    ...coreContactFields.filter((c) => canEdit || p[c.field].trim()),
    ...extraContactFields.filter((c) => p[c.field].trim() || (canEdit && showExtraContacts)),
  ];
  const hasHiddenExtras = canEdit && extraContactFields.some((c) => !p[c.field].trim());

  const renderInlineContactsHorizontal = (darkSurface = false, centered = false) => (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5 ${centered ? 'justify-center' : ''}`}
      style={{ fontSize: fs(10.2) }}
    >
      {visibleContacts.map((c) => (
        <div
          key={c.field}
          className={`inline-flex items-center gap-1 max-w-full ${
            darkSurface ? 'text-white/90' : 'text-slate-600'
          }`}
        >
          <c.icon
            className="w-3 h-3 shrink-0"
            style={{ color: darkSurface ? 'rgba(255,255,255,0.8)' : accentColor }}
          />
          <InlineField
            value={p[c.field]}
            onChange={(v) => updatePersonal(c.field, v)}
            placeholder={c.placeholder}
            editable={canEdit}
            autoSize
            darkSurface={darkSurface}
            testId={c.testId}
            ariaLabel={c.field}
            className={darkSurface ? 'text-white/90' : 'text-slate-600'}
            style={{ fontSize: fs(10) }}
          />
        </div>
      ))}
      {hasHiddenExtras && (
        <button
          type="button"
          onClick={() => setShowExtraContacts((v) => !v)}
          className={`print:hidden text-[10px] font-semibold px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
            darkSurface
              ? 'text-white/80 hover:bg-white/15'
              : 'text-emerald-700 hover:bg-emerald-50'
          }`}
        >
          {showExtraContacts ? (uiIsVi ? 'Thu gọn' : 'Less') : `+ ${uiT.moreContacts}`}
        </button>
      )}
    </div>
  );

  // ------------------------------------------------------------------ Reorderable Section Renderers

  const renderSectionByKey = (
    key: CvReorderableSectionKey,
    columnVisibleKeys: CvReorderableSectionKey[],
    inSidebar = false
  ): React.ReactNode => {
    const visKey = SECTION_VIS_KEY[key];
    if (!vis[visKey]) return null;

    // 1. SUMMARY
    if (key === 'summary') {
      if (!canEdit && !content.summary.trim()) return null;
      return wrapReorderableSection(
        'summary',
        columnVisibleKeys,
        <div>
          {renderSectionTitle(t.summary)}
          <AutoGrowTextarea
            value={content.summary}
            onChange={(v) => mutate((prev) => ({ ...prev, summary: v }))}
            placeholder={t.emptySummary}
            editable={canEdit}
            testId="cv-input-summary"
            ariaLabel={t.summary}
            className="text-slate-700 text-justify"
            style={{ fontSize: fs(11), lineHeight: lh(1.58) }}
          />
        </div>,
        { label: uiT.aiSuggest, icon: Wand2, onClick: handleAiPolishSummary }
      );
    }

    // 2. SKILLS (Sidebar progress-bar style vs Main inline-tag style)
    if (key === 'skills') {
      if (!canEdit && content.skills.length === 0) return null;
      return wrapReorderableSection(
        'skills',
        columnVisibleKeys,
        <div>
          {renderSectionTitle(t.skills)}
          {inSidebar ? (
            <div className="space-y-2">
              {content.skills.map((s, idx) => {
                const lvlKey = String(s.level || 'INTERMEDIATE').toUpperCase();
                const pct = SKILL_PCT[lvlKey] ?? 65;
                const lvlText = SKILL_LEVEL_LABEL[lvlKey]?.[isVi ? 'vi' : 'en'] ?? lvlKey;
                return (
                  <div key={`${idx}-${s.category}`} className="group/item space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <InlineField
                        value={s.name}
                        onChange={(v) =>
                          mutate((prev) => ({
                            ...prev,
                            skills: prev.skills.map((old, i) => (i === idx ? { ...old, name: v } : old)),
                          }))
                        }
                        placeholder={isVi ? 'Tên kỹ năng' : 'Skill name'}
                        editable={canEdit}
                        className="font-bold text-slate-800"
                        style={{ fontSize: fs(10.4) }}
                      />
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() =>
                            mutate((prev) => ({
                              ...prev,
                              skills: prev.skills.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label={isVi ? `Xóa kỹ năng ${s.name}` : `Remove skill ${s.name}`}
                          className="print:hidden opacity-0 max-lg:opacity-100 group-hover/item:opacity-100 group-focus-within/item:opacity-100 p-0.5 text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!canEdit}
                      aria-label={
                        isVi
                          ? `Mức độ kỹ năng ${s.name}: ${lvlText}`
                          : `Skill level for ${s.name}: ${lvlText}`
                      }
                      title={
                        canEdit
                          ? isVi
                            ? `Mức độ: ${lvlText} (nhấp để đổi mức)`
                            : `Level: ${lvlText} (click to cycle)`
                          : lvlText
                      }
                      onClick={() => {
                        if (!canEdit) return;
                        const cur = SKILL_LEVEL_CYCLE.indexOf(lvlKey as (typeof SKILL_LEVEL_CYCLE)[number]);
                        const next = SKILL_LEVEL_CYCLE[(cur + 1) % SKILL_LEVEL_CYCLE.length];
                        mutate((prev) => ({
                          ...prev,
                          skills: prev.skills.map((old, i) => (i === idx ? { ...old, level: next } : old)),
                        }));
                      }}
                      className={`cv-print-keep block w-full h-1.5 bg-slate-200 rounded-full overflow-hidden ${
                        canEdit ? 'cursor-pointer hover:h-2 transition-colors' : ''
                      }`}
                    >
                      <span
                        className="block h-full rounded-full transition-[width]"
                        style={{ width: `${pct}%`, backgroundColor: accentColor }}
                      />
                    </button>
                  </div>
                );
              })}

              {canEdit && (
                <div className="print:hidden flex items-center gap-1 pt-1">
                  <input
                    data-testid="cv-input-new-skill"
                    type="text"
                    aria-label={uiIsVi ? 'Thêm kỹ năng mới' : 'Add new skill'}
                    value={newSkillText}
                    onChange={(e) => setNewSkillText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkillInline();
                      }
                    }}
                    placeholder={uiT.addSkillPlaceholder}
                    className="flex-1 min-w-0 text-[10.5px] bg-white border border-slate-200 rounded-md px-2 py-1 text-slate-800 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    data-testid="btn-add-cv-skill"
                    onClick={addSkillInline}
                    aria-label={isVi ? 'Thêm kỹ năng' : 'Add skill'}
                    className="p-1 rounded-md text-white shrink-0 cursor-pointer"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {content.skills.map((s, idx) => (
                  <span
                    key={`${idx}-${s.name}`}
                    className="group/chip inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold border"
                    style={{
                      fontSize: fs(10.4),
                      backgroundColor: `${accentColor}12`,
                      borderColor: `${accentColor}30`,
                      color: '#0f172a',
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accentColor }} />
                    <span>{s.name}</span>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          mutate((prev) => ({ ...prev, skills: prev.skills.filter((_, i) => i !== idx) }))
                        }
                        aria-label={`Remove ${s.name}`}
                        className="print:hidden text-slate-400 hover:text-rose-600 cursor-pointer ml-0.5"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {canEdit && (
                <div className="print:hidden flex items-center gap-1.5 max-w-[260px]">
                  <input
                    data-testid="cv-input-new-skill"
                    type="text"
                    aria-label={uiIsVi ? 'Thêm kỹ năng mới' : 'Add new skill'}
                    value={newSkillText}
                    onChange={(e) => setNewSkillText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkillInline();
                      }
                    }}
                    placeholder={uiT.addSkillPlaceholder}
                    className="flex-1 min-w-0 text-[10.5px] bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-slate-800 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    data-testid="btn-add-cv-skill"
                    onClick={addSkillInline}
                    aria-label={isVi ? 'Thêm kỹ năng' : 'Add skill'}
                    className="px-2 py-1 rounded-md text-[10px] font-bold text-white shrink-0 cursor-pointer inline-flex items-center gap-0.5"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Plus className="w-3 h-3" />
                    <span>{isVi ? 'Thêm' : 'Add'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    // 3. EXPERIENCE
    if (key === 'experience') {
      const items = canEdit
        ? content.experiences
        : content.experiences.filter((e) => e.role.trim() || e.company.trim() || e.bullets.some((b) => b.trim()));
      if (!canEdit && items.length === 0) return null;

      return wrapReorderableSection(
        'experience',
        columnVisibleKeys,
        <div>
          {renderSectionTitle(t.experience)}
          {items.length === 0 ? (
            <button
              type="button"
              onClick={addExperience}
              className="print:hidden w-full py-2.5 rounded-lg border border-dashed border-slate-300 text-xs font-semibold text-slate-500 hover:border-emerald-500 hover:text-emerald-700 cursor-pointer"
            >
              + {uiT.addExp}
            </button>
          ) : (
            <div className="space-y-3">
              {items.map((exp, idx) => (
                <div key={exp.id} className="group/item relative space-y-1 rounded-md p-1 -m-1 hover:bg-slate-50/70">
                  {canEdit && (
                    <div className="print:hidden opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100 transition-opacity absolute -top-2 right-0 z-10 flex items-center gap-0.5 bg-white border border-slate-200 rounded-md shadow-sm px-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => mutate((prev) => ({ ...prev, experiences: moveItem(prev.experiences, idx, -1) }))}
                        className="p-0.5 text-slate-500 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                        title={uiT.moveUp}
                        aria-label={isVi ? `Chuyển kinh nghiệm ${exp.role || idx + 1} lên` : `Move experience ${exp.role || idx + 1} up`}
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => mutate((prev) => ({ ...prev, experiences: moveItem(prev.experiences, idx, 1) }))}
                        className="p-0.5 text-slate-500 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                        title={uiT.moveDown}
                        aria-label={isVi ? `Chuyển kinh nghiệm ${exp.role || idx + 1} xuống` : `Move experience ${exp.role || idx + 1} down`}
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutate((prev) => ({ ...prev, experiences: prev.experiences.filter((x) => x.id !== exp.id) }))
                        }
                        className="p-0.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title={isVi ? 'Xóa mục' : 'Delete'}
                        aria-label={isVi ? `Xóa kinh nghiệm ${exp.role || idx + 1}` : `Delete experience ${exp.role || idx + 1}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-[1fr_auto] items-baseline gap-2">
                    <InlineField
                      value={exp.role}
                      onChange={(v) =>
                        mutate((prev) => ({
                          ...prev,
                          experiences: prev.experiences.map((x) => (x.id === exp.id ? { ...x, role: v } : x)),
                        }))
                      }
                      placeholder={isVi ? 'Chức danh công việc' : 'Job Title'}
                      editable={canEdit}
                      className="font-bold text-slate-900"
                      style={{ fontSize: fs(11.5) }}
                    />
                    <div className="w-28 shrink-0">
                      <InlineField
                        value={exp.period}
                        onChange={(v) =>
                          mutate((prev) => ({
                            ...prev,
                            experiences: prev.experiences.map((x) => (x.id === exp.id ? { ...x, period: v } : x)),
                          }))
                        }
                        placeholder={isVi ? '01/2023 - Nay' : '01/2023 - Now'}
                        editable={canEdit}
                        align="right"
                        className="font-bold"
                        style={{ fontSize: fs(10), color: accentColor }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-[1.2fr_1fr] items-baseline gap-x-2">
                    <InlineField
                      value={exp.company}
                      onChange={(v) =>
                        mutate((prev) => ({
                          ...prev,
                          experiences: prev.experiences.map((x) => (x.id === exp.id ? { ...x, company: v } : x)),
                        }))
                      }
                      placeholder={isVi ? 'Tên công ty' : 'Company Name'}
                      editable={canEdit}
                      className="font-semibold text-slate-600"
                      style={{ fontSize: fs(10.5) }}
                    />
                    {(canEdit || exp.location.trim()) && (
                      <InlineField
                        value={exp.location}
                        onChange={(v) =>
                          mutate((prev) => ({
                            ...prev,
                            experiences: prev.experiences.map((x) => (x.id === exp.id ? { ...x, location: v } : x)),
                          }))
                        }
                        placeholder={isVi ? 'Địa điểm...' : 'Location...'}
                        editable={canEdit}
                        align="right"
                        className="italic text-slate-500"
                        style={{ fontSize: fs(9.8) }}
                      />
                    )}
                  </div>

                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700" style={{ fontSize: fs(10.8), lineHeight: lh(1.52) }}>
                    {exp.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="group/bullet relative pr-4">
                        <AutoGrowTextarea
                          value={b}
                          onChange={(v) =>
                            mutate((prev) => ({
                              ...prev,
                              experiences: prev.experiences.map((x) =>
                                x.id === exp.id
                                  ? { ...x, bullets: x.bullets.map((old, i) => (i === bIdx ? v : old)) }
                                  : x
                              ),
                            }))
                          }
                          placeholder={
                            isVi
                              ? 'Mô tả trách nhiệm hoặc thành tích (VD: Tăng 35% hiệu suất...)'
                              : 'Describe achievement or responsibility (e.g. Reduced latency by 40%...)'
                          }
                          editable={canEdit}
                          className="text-slate-700"
                          style={{ fontSize: fs(10.7), lineHeight: lh(1.52) }}
                        />
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() =>
                              mutate((prev) => ({
                                ...prev,
                                experiences: prev.experiences.map((x) =>
                                  x.id === exp.id ? { ...x, bullets: x.bullets.filter((_, i) => i !== bIdx) } : x
                                ),
                              }))
                            }
                            aria-label={isVi ? 'Xóa dòng thành tích' : 'Remove bullet'}
                            className="print:hidden opacity-0 max-lg:opacity-100 group-hover/bullet:opacity-100 group-focus-within/bullet:opacity-100 absolute top-0.5 right-0 text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        mutate((prev) => ({
                          ...prev,
                          experiences: prev.experiences.map((x) =>
                            x.id === exp.id ? { ...x, bullets: [...x.bullets, ''] } : x
                          ),
                        }))
                      }
                      className="print:hidden opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100 transition-opacity text-[10px] font-semibold text-emerald-700 hover:underline inline-flex items-center gap-0.5 pl-3 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      {uiT.addBullet}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>,
        { label: uiT.addExp, onClick: addExperience }
      );
    }

    // 4. PROJECTS
    if (key === 'projects') {
      if (!canEdit && content.projects.length === 0) return null;
      return wrapReorderableSection(
        'projects',
        columnVisibleKeys,
        <div>
          {renderSectionTitle(t.projects)}
          {content.projects.length === 0 ? (
            <button
              type="button"
              onClick={addProject}
              className="print:hidden w-full py-2 rounded-lg border border-dashed border-slate-300 text-xs font-semibold text-slate-500 hover:border-emerald-500 hover:text-emerald-700 cursor-pointer"
            >
              + {uiT.addProj}
            </button>
          ) : (
            <div className="space-y-2.5">
              {content.projects.map((pr, idx) => (
                <div key={pr.id} className="group/item relative space-y-0.5 rounded-md p-1 -m-1 hover:bg-slate-50/70">
                  {canEdit && (
                    <div className="print:hidden opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100 transition-opacity absolute -top-2 right-0 z-10 flex items-center gap-0.5 bg-white border border-slate-200 rounded-md shadow-sm px-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => mutate((prev) => ({ ...prev, projects: moveItem(prev.projects, idx, -1) }))}
                        aria-label={isVi ? `Chuyển dự án ${pr.name || idx + 1} lên` : `Move project ${pr.name || idx + 1} up`}
                        title={uiT.moveUp}
                        className="p-0.5 text-slate-500 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === content.projects.length - 1}
                        onClick={() => mutate((prev) => ({ ...prev, projects: moveItem(prev.projects, idx, 1) }))}
                        aria-label={isVi ? `Chuyển dự án ${pr.name || idx + 1} xuống` : `Move project ${pr.name || idx + 1} down`}
                        title={uiT.moveDown}
                        className="p-0.5 text-slate-500 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutate((prev) => ({ ...prev, projects: prev.projects.filter((x) => x.id !== pr.id) }))
                        }
                        aria-label={isVi ? `Xóa dự án ${pr.name || idx + 1}` : `Delete project ${pr.name || idx + 1}`}
                        title={isVi ? 'Xóa dự án' : 'Delete project'}
                        className="p-0.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-[1fr_auto] items-baseline gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                      <InlineField
                        value={pr.name}
                        onChange={(v) =>
                          mutate((prev) => ({
                            ...prev,
                            projects: prev.projects.map((x) => (x.id === pr.id ? { ...x, name: v } : x)),
                          }))
                        }
                        placeholder={isVi ? 'Tên dự án' : 'Project Name'}
                        editable={canEdit}
                        autoSize
                        className="font-bold text-slate-900"
                        style={{ fontSize: fs(11.3) }}
                      />
                      <InlineField
                        value={pr.role}
                        onChange={(v) =>
                          mutate((prev) => ({
                            ...prev,
                            projects: prev.projects.map((x) => (x.id === pr.id ? { ...x, role: v } : x)),
                          }))
                        }
                        placeholder={isVi ? 'Vai trò (VD: Lead Dev)' : 'Role'}
                        editable={canEdit}
                        autoSize
                        className="font-medium text-slate-600"
                        style={{ fontSize: fs(10.3) }}
                      />
                    </div>
                    <div className="w-20 shrink-0">
                      <InlineField
                        value={pr.period}
                        onChange={(v) =>
                          mutate((prev) => ({
                            ...prev,
                            projects: prev.projects.map((x) => (x.id === pr.id ? { ...x, period: v } : x)),
                          }))
                        }
                        placeholder="2024"
                        editable={canEdit}
                        align="right"
                        className="font-semibold text-slate-500"
                        style={{ fontSize: fs(10) }}
                      />
                    </div>
                  </div>

                  {(canEdit || pr.techStack.trim() || pr.link.trim()) && (
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5" style={{ fontSize: fs(10) }}>
                      <InlineField
                        value={pr.techStack}
                        onChange={(v) =>
                          mutate((prev) => ({
                            ...prev,
                            projects: prev.projects.map((x) => (x.id === pr.id ? { ...x, techStack: v } : x)),
                          }))
                        }
                        placeholder={`${t.tech}: Spring Boot, React...`}
                        editable={canEdit}
                        autoSize
                        className="font-semibold"
                        style={{ fontSize: fs(10), color: accentColor }}
                      />
                      <InlineField
                        value={pr.link}
                        onChange={(v) =>
                          mutate((prev) => ({
                            ...prev,
                            projects: prev.projects.map((x) => (x.id === pr.id ? { ...x, link: v } : x)),
                          }))
                        }
                        placeholder="github.com/..."
                        editable={canEdit}
                        autoSize
                        className="text-slate-500"
                        style={{ fontSize: fs(10) }}
                      />
                    </div>
                  )}

                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700" style={{ fontSize: fs(10.6), lineHeight: lh(1.5) }}>
                    {pr.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="group/bullet relative pr-4">
                        <AutoGrowTextarea
                          value={b}
                          onChange={(v) =>
                            mutate((prev) => ({
                              ...prev,
                              projects: prev.projects.map((x) =>
                                x.id === pr.id
                                  ? { ...x, bullets: x.bullets.map((old, i) => (i === bIdx ? v : old)) }
                                  : x
                              ),
                            }))
                          }
                          placeholder={isVi ? 'Mô tả tính năng & kết quả đạt được...' : 'Key deliverable or impact...'}
                          editable={canEdit}
                          className="text-slate-700"
                          style={{ fontSize: fs(10.5), lineHeight: lh(1.5) }}
                        />
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() =>
                              mutate((prev) => ({
                                ...prev,
                                projects: prev.projects.map((x) =>
                                  x.id === pr.id ? { ...x, bullets: x.bullets.filter((_, i) => i !== bIdx) } : x
                                ),
                              }))
                            }
                            aria-label={isVi ? 'Xóa dòng mô tả dự án' : 'Remove project bullet'}
                            className="print:hidden opacity-0 max-lg:opacity-100 group-hover/bullet:opacity-100 group-focus-within/bullet:opacity-100 absolute top-0.5 right-0 text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        mutate((prev) => ({
                          ...prev,
                          projects: prev.projects.map((x) => (x.id === pr.id ? { ...x, bullets: [...x.bullets, ''] } : x)),
                        }))
                      }
                      className="print:hidden opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100 transition-opacity text-[10px] font-semibold text-emerald-700 hover:underline inline-flex items-center gap-0.5 pl-3 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      {uiT.addBullet}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>,
        { label: uiT.addProj, onClick: addProject }
      );
    }

    // 5. EDUCATION
    if (key === 'education') {
      const items = canEdit
        ? content.educations
        : content.educations.filter((ed) => ed.school.trim() || ed.degree.trim() || ed.details.trim());
      if (!canEdit && items.length === 0) return null;

      return wrapReorderableSection(
        'education',
        columnVisibleKeys,
        <div>
          {renderSectionTitle(t.education)}
          {items.length === 0 ? (
            <button
              type="button"
              onClick={addEducation}
              className="print:hidden w-full py-2 rounded-lg border border-dashed border-slate-300 text-xs font-semibold text-slate-500 hover:border-emerald-500 hover:text-emerald-700 cursor-pointer"
            >
              + {uiT.addEdu}
            </button>
          ) : (
            <div className="space-y-2">
              {items.map((ed) => (
                <div key={ed.id} className="group/item relative space-y-0.5 rounded-md p-1 -m-1 hover:bg-slate-50/70">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        mutate((prev) => ({ ...prev, educations: prev.educations.filter((x) => x.id !== ed.id) }))
                      }
                      aria-label={isVi ? `Xóa mục học vấn ${ed.school || ''}`.trim() : `Delete education ${ed.school || ''}`.trim()}
                      title={isVi ? 'Xóa mục học vấn' : 'Delete education'}
                      className="print:hidden opacity-0 max-lg:opacity-100 group-hover/item:opacity-100 group-focus-within/item:opacity-100 absolute top-0.5 right-0.5 p-0.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                  <div className="grid grid-cols-[1fr_auto] items-baseline gap-2 pr-4">
                    <InlineField
                      value={ed.school}
                      onChange={(v) =>
                        mutate((prev) => ({
                          ...prev,
                          educations: prev.educations.map((x) => (x.id === ed.id ? { ...x, school: v } : x)),
                        }))
                      }
                      placeholder={isVi ? 'Tên Trường Đại học / Cao đẳng' : 'University / Institution'}
                      editable={canEdit}
                      className="font-bold text-slate-900"
                      style={{ fontSize: fs(11.3) }}
                    />
                    <div className="w-24 shrink-0">
                      <InlineField
                        value={ed.year}
                        onChange={(v) =>
                          mutate((prev) => ({
                            ...prev,
                            educations: prev.educations.map((x) => (x.id === ed.id ? { ...x, year: v } : x)),
                          }))
                        }
                        placeholder="2020 - 2024"
                        editable={canEdit}
                        align="right"
                        className="font-semibold text-slate-500"
                        style={{ fontSize: fs(10) }}
                      />
                    </div>
                  </div>
                  <InlineField
                    value={ed.degree}
                    onChange={(v) =>
                      mutate((prev) => ({
                        ...prev,
                        educations: prev.educations.map((x) => (x.id === ed.id ? { ...x, degree: v } : x)),
                      }))
                    }
                    placeholder={isVi ? 'Chuyên ngành / Bằng cấp' : 'Degree & Major'}
                    editable={canEdit}
                    className="font-semibold text-slate-700"
                    style={{ fontSize: fs(10.6) }}
                  />
                  {(canEdit || ed.details.trim()) && (
                    <InlineField
                      value={ed.details}
                      onChange={(v) =>
                        mutate((prev) => ({
                          ...prev,
                          educations: prev.educations.map((x) => (x.id === ed.id ? { ...x, details: v } : x)),
                        }))
                      }
                      placeholder={isVi ? 'GPA, Học bổng, Đề tài...' : 'GPA, Honors, Coursework...'}
                      editable={canEdit}
                      className="text-slate-500"
                      style={{ fontSize: fs(10) }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>,
        { label: uiT.addEdu, onClick: addEducation }
      );
    }

    // 6. LANGUAGES
    if (key === 'languages') {
      if (!canEdit && content.languages.length === 0) return null;
      return wrapReorderableSection(
        'languages',
        columnVisibleKeys,
        <div>
          {renderSectionTitle(t.languages)}
          <div className={inSidebar ? 'space-y-1.5' : 'grid sm:grid-cols-2 gap-x-4 gap-y-1'}>
            {content.languages.map((l) => (
              <div key={l.id} className="group/item relative pr-4">
                <div className={inSidebar ? 'space-y-0.5' : 'flex items-baseline gap-2'}>
                  <InlineField
                    value={l.name}
                    onChange={(v) =>
                      mutate((prev) => ({
                        ...prev,
                        languages: prev.languages.map((x) => (x.id === l.id ? { ...x, name: v } : x)),
                      }))
                    }
                    placeholder={isVi ? 'Tiếng Anh' : 'English'}
                    editable={canEdit}
                    className="font-bold text-slate-900"
                    style={{ fontSize: fs(10.4) }}
                  />
                  <InlineField
                    value={l.level}
                    onChange={(v) =>
                      mutate((prev) => ({
                        ...prev,
                        languages: prev.languages.map((x) => (x.id === l.id ? { ...x, level: v } : x)),
                      }))
                    }
                    placeholder={isVi ? 'IELTS 7.0 / Giao tiếp tốt' : 'Fluent (IELTS 7.5)'}
                    editable={canEdit}
                    className="text-slate-500"
                    style={{ fontSize: fs(9.8) }}
                  />
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      mutate((prev) => ({ ...prev, languages: prev.languages.filter((x) => x.id !== l.id) }))
                    }
                    aria-label={isVi ? `Xóa ngoại ngữ ${l.name || ''}`.trim() : `Remove language ${l.name || ''}`.trim()}
                    title={isVi ? 'Xóa ngoại ngữ' : 'Remove language'}
                    className="print:hidden opacity-0 max-lg:opacity-100 group-hover/item:opacity-100 group-focus-within/item:opacity-100 absolute top-0.5 right-0 text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>,
        { label: uiT.addLang, onClick: addLanguage }
      );
    }

    // 7. CERTIFICATIONS
    if (key === 'certifications') {
      if (!canEdit && content.certifications.length === 0) return null;
      return wrapReorderableSection(
        'certifications',
        columnVisibleKeys,
        <div>
          {renderSectionTitle(t.certifications)}
          <div className="space-y-1.5">
            {content.certifications.map((c) => (
              <div key={c.id} className="group/item relative pr-4">
                <div className={inSidebar ? 'space-y-0.5' : 'grid grid-cols-[1fr_1fr_60px] gap-2 items-baseline'}>
                  <InlineField
                    value={c.name}
                    onChange={(v) =>
                      mutate((prev) => ({
                        ...prev,
                        certifications: prev.certifications.map((x) => (x.id === c.id ? { ...x, name: v } : x)),
                      }))
                    }
                    placeholder={isVi ? 'Tên chứng chỉ' : 'Certification'}
                    editable={canEdit}
                    className="font-bold text-slate-900"
                    style={{ fontSize: fs(10.4) }}
                  />
                  <InlineField
                    value={c.issuer}
                    onChange={(v) =>
                      mutate((prev) => ({
                        ...prev,
                        certifications: prev.certifications.map((x) => (x.id === c.id ? { ...x, issuer: v } : x)),
                      }))
                    }
                    placeholder={isVi ? 'Đơn vị cấp' : 'Issuer'}
                    editable={canEdit}
                    className="text-slate-500"
                    style={{ fontSize: fs(9.8) }}
                  />
                  <InlineField
                    value={c.year}
                    onChange={(v) =>
                      mutate((prev) => ({
                        ...prev,
                        certifications: prev.certifications.map((x) => (x.id === c.id ? { ...x, year: v } : x)),
                      }))
                    }
                    placeholder="2024"
                    editable={canEdit}
                    align={inSidebar ? 'left' : 'right'}
                    className="font-semibold text-slate-500"
                    style={{ fontSize: fs(9.6) }}
                  />
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      mutate((prev) => ({ ...prev, certifications: prev.certifications.filter((x) => x.id !== c.id) }))
                    }
                    aria-label={isVi ? `Xóa chứng chỉ ${c.name || ''}`.trim() : `Remove certification ${c.name || ''}`.trim()}
                    title={isVi ? 'Xóa chứng chỉ' : 'Remove certification'}
                    className="print:hidden opacity-0 max-lg:opacity-100 group-hover/item:opacity-100 group-focus-within/item:opacity-100 absolute top-0.5 right-0 text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>,
        { label: uiT.addCert, onClick: addCertification }
      );
    }

    // 8. AWARDS
    if (key === 'awards') {
      if (!canEdit && content.awards.length === 0) return null;
      return wrapReorderableSection(
        'awards',
        columnVisibleKeys,
        <div>
          {renderSectionTitle(t.awards)}
          <div className="space-y-1.5">
            {content.awards.map((a) => (
              <div key={a.id} className="group/item relative pr-4 flex items-start gap-1.5">
                <Award className="w-3 h-3 shrink-0 mt-1" style={{ color: accentColor }} />
                <div className="flex-1 grid grid-cols-[1.2fr_1fr_56px] gap-2 items-baseline">
                  <InlineField
                    value={a.name}
                    onChange={(v) =>
                      mutate((prev) => ({
                        ...prev,
                        awards: prev.awards.map((x) => (x.id === a.id ? { ...x, name: v } : x)),
                      }))
                    }
                    placeholder={isVi ? 'Tên giải thưởng / hoạt động' : 'Award / Honor'}
                    editable={canEdit}
                    className="font-bold text-slate-900"
                    style={{ fontSize: fs(10.5) }}
                  />
                  <InlineField
                    value={a.issuer}
                    onChange={(v) =>
                      mutate((prev) => ({
                        ...prev,
                        awards: prev.awards.map((x) => (x.id === a.id ? { ...x, issuer: v } : x)),
                      }))
                    }
                    placeholder={isVi ? 'Đơn vị trao' : 'Organization'}
                    editable={canEdit}
                    className="text-slate-500"
                    style={{ fontSize: fs(9.8) }}
                  />
                  <InlineField
                    value={a.year}
                    onChange={(v) =>
                      mutate((prev) => ({
                        ...prev,
                        awards: prev.awards.map((x) => (x.id === a.id ? { ...x, year: v } : x)),
                      }))
                    }
                    placeholder="2024"
                    editable={canEdit}
                    align="right"
                    className="font-semibold text-slate-500"
                    style={{ fontSize: fs(9.6) }}
                  />
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      mutate((prev) => ({ ...prev, awards: prev.awards.filter((x) => x.id !== a.id) }))
                    }
                    aria-label={isVi ? `Xóa giải thưởng ${a.name || ''}`.trim() : `Remove award ${a.name || ''}`.trim()}
                    title={isVi ? 'Xóa giải thưởng' : 'Remove award'}
                    className="print:hidden opacity-0 max-lg:opacity-100 group-hover/item:opacity-100 group-focus-within/item:opacity-100 absolute top-0.5 right-0 text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>,
        { label: uiT.addAward, onClick: addAward }
      );
    }

    return null;
  };

  // Compute visible section order lists
  const isSectionVisible = (k: CvReorderableSectionKey) => Boolean(vis[SECTION_VIS_KEY[k]]);
  const singleColVisible = sectionOrder.filter(isSectionVisible);

  // ------------------------------------------------------------------ Layout 1: MODERN_SIDEBAR (2-column TopCV signature)

  if (layout === 'MODERN_SIDEBAR') {
    const sidebarSet = new Set<CvReorderableSectionKey>(SIDEBAR_SECTION_KEYS);
    const sidebarVisible = sectionOrder.filter((k) => sidebarSet.has(k) && isSectionVisible(k));
    const mainVisible = sectionOrder.filter((k) => !sidebarSet.has(k) && isSectionVisible(k));

    return (
      <div
        id={id}
        data-testid="cv-a4-preview-sheet"
        style={{ fontFamily: fontCss }}
        className="cv-paper-light w-full min-w-[680px] bg-white text-slate-900 rounded-xl shadow-soft-xl border border-slate-200 overflow-hidden min-h-[980px] grid grid-cols-[33%_67%] print:min-w-0 print:shadow-none print:border-none print:rounded-none"
      >
        {/* Left Sidebar */}
        <aside className="bg-slate-50 border-r border-slate-200/90 flex flex-col">
          <div className="h-2.5 w-full" style={{ backgroundColor: accentColor }} />
          <div className={`p-5 ${sectionGapCls} flex-1`}>
            {vis.showAvatar && <div className="flex justify-center pt-1">{renderAvatar('w-24 h-24', accentColor)}</div>}

            {/* Inline Editable Contact Block */}
            <div data-testid="cv-section-personal" onClick={() => onSelectSection?.('personal')}>
              {renderSectionTitle(t.contact)}
              <div className="space-y-1.5 text-slate-700" style={{ fontSize: fs(10.2) }}>
                {visibleContacts.map((c) => (
                  <div key={c.field} className="flex items-start gap-2">
                    <c.icon className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: accentColor }} />
                    <InlineField
                      value={p[c.field]}
                      onChange={(v) => updatePersonal(c.field, v)}
                      placeholder={c.placeholder}
                      editable={canEdit}
                      testId={c.testId}
                      ariaLabel={c.field}
                      className="text-slate-700 leading-snug"
                      style={{ fontSize: fs(10) }}
                    />
                  </div>
                ))}
                {hasHiddenExtras && (
                  <button
                    type="button"
                    onClick={() => setShowExtraContacts((v) => !v)}
                    className="print:hidden text-[10px] font-semibold text-emerald-700 hover:underline pt-0.5 cursor-pointer"
                  >
                    {showExtraContacts ? (isVi ? 'Ẩn trường trống' : 'Hide empty fields') : `+ ${uiT.moreContacts}`}
                  </button>
                )}
              </div>
            </div>

            {sidebarVisible.map((k) => renderSectionByKey(k, sidebarVisible, true))}
          </div>
        </aside>

        {/* Main Right Column */}
        <div className={`p-7 ${sectionGapCls}`}>
          <div
            className="pb-3 border-b-2"
            style={{ borderColor: accentColor }}
            onClick={() => onSelectSection?.('personal')}
          >
            <InlineField
              value={p.fullName}
              onChange={(v) => updatePersonal('fullName', v)}
              placeholder={t.emptyName}
              editable={canEdit}
              uppercase
              testId="cv-input-fullname"
              ariaLabel={isVi ? 'Họ và tên' : 'Full Name'}
              className="font-bold tracking-tight text-slate-900 leading-tight"
              style={{ fontSize: fs(23) }}
            />
            <div className="mt-1">
              <InlineField
                value={p.headline}
                onChange={(v) => updatePersonal('headline', v)}
                placeholder={t.emptyHeadline}
                editable={canEdit}
                testId="cv-input-headline"
                ariaLabel={isVi ? 'Vị trí ứng tuyển' : 'Headline'}
                className="font-bold"
                style={{ fontSize: fs(12.5), color: accentColor }}
              />
            </div>
          </div>

          {mainVisible.map((k) => renderSectionByKey(k, mainVisible, false))}
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------ Layout 2: EXECUTIVE_BANNER

  if (layout === 'EXECUTIVE_BANNER') {
    return (
      <div
        id={id}
        data-testid="cv-a4-preview-sheet"
        style={{ fontFamily: fontCss }}
        className="cv-paper-light w-full bg-white text-slate-900 rounded-xl shadow-soft-xl border border-slate-200 overflow-hidden min-h-[980px] print:shadow-none print:border-none print:rounded-none"
      >
        <div
          className="px-8 py-6 text-white"
          style={{ backgroundColor: accentColor }}
          data-testid="cv-section-personal"
          onClick={() => onSelectSection?.('personal')}
        >
          <div className="flex items-center justify-between gap-5">
            <div className="min-w-0 flex-1 space-y-1">
              <InlineField
                value={p.fullName}
                onChange={(v) => updatePersonal('fullName', v)}
                placeholder={t.emptyName}
                editable={canEdit}
                darkSurface
                uppercase
                testId="cv-input-fullname"
                ariaLabel={isVi ? 'Họ và tên' : 'Full Name'}
                className="font-bold tracking-tight text-white leading-tight"
                style={{ fontSize: fs(23) }}
              />
              <InlineField
                value={p.headline}
                onChange={(v) => updatePersonal('headline', v)}
                placeholder={t.emptyHeadline}
                editable={canEdit}
                darkSurface
                testId="cv-input-headline"
                ariaLabel={isVi ? 'Vị trí ứng tuyển' : 'Headline'}
                className="font-semibold text-white/95"
                style={{ fontSize: fs(12.5) }}
              />
              {renderInlineContactsHorizontal(true, false)}
            </div>
            {renderAvatar('w-20 h-20', '#ffffff')}
          </div>
        </div>

        <div className={`px-8 py-6 ${sectionGapCls}`}>
          {singleColVisible.map((k) => renderSectionByKey(k, singleColVisible, false))}
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------ Layout 3: CREATIVE_ACCENT

  if (layout === 'CREATIVE_ACCENT') {
    return (
      <div
        id={id}
        data-testid="cv-a4-preview-sheet"
        style={{ fontFamily: fontCss }}
        className="cv-paper-light w-full bg-white text-slate-900 rounded-xl shadow-soft-xl border border-slate-200 overflow-hidden min-h-[980px] flex print:shadow-none print:border-none print:rounded-none"
      >
        <div className="w-3.5 shrink-0" style={{ backgroundColor: accentColor }} />
        <div className={`flex-1 px-7 py-6 ${sectionGapCls}`}>
          <div
            className="flex items-start justify-between gap-5 pb-4 border-b border-slate-200"
            data-testid="cv-section-personal"
            onClick={() => onSelectSection?.('personal')}
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <InlineField
                value={p.fullName}
                onChange={(v) => updatePersonal('fullName', v)}
                placeholder={t.emptyName}
                editable={canEdit}
                testId="cv-input-fullname"
                ariaLabel={isVi ? 'Họ và tên' : 'Full Name'}
                className="font-bold tracking-tight text-slate-900 leading-tight"
                style={{ fontSize: fs(24) }}
              />
              <div className="max-w-lg rounded-md px-2 py-0.5" style={{ backgroundColor: `${accentColor}15` }}>
                <InlineField
                  value={p.headline}
                  onChange={(v) => updatePersonal('headline', v)}
                  placeholder={t.emptyHeadline}
                  editable={canEdit}
                  testId="cv-input-headline"
                  ariaLabel={isVi ? 'Vị trí ứng tuyển' : 'Headline'}
                  className="font-bold"
                  style={{ fontSize: fs(11.8), color: accentColor }}
                />
              </div>
              {renderInlineContactsHorizontal(false, false)}
            </div>
            {renderAvatar('w-20 h-20', accentColor)}
          </div>

          {singleColVisible.map((k) => renderSectionByKey(k, singleColVisible, false))}
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------ Layout 4: CLASSIC_ATS (Harvard 1-column)

  return (
    <div
      id={id}
      data-testid="cv-a4-preview-sheet"
      style={{ fontFamily: fontCss }}
      className={`cv-paper-light w-full bg-white text-slate-900 rounded-xl shadow-soft-xl border border-slate-200 px-8 py-7 ${sectionGapCls} min-h-[980px] print:shadow-none print:border-none print:rounded-none`}
    >
      <div
        className="text-center pb-3.5 border-b-2"
        style={{ borderColor: accentColor }}
        data-testid="cv-section-personal"
        onClick={() => onSelectSection?.('personal')}
      >
        <InlineField
          value={p.fullName}
          onChange={(v) => updatePersonal('fullName', v)}
          placeholder={t.emptyName}
          editable={canEdit}
          align="center"
          uppercase
          testId="cv-input-fullname"
          ariaLabel={isVi ? 'Họ và tên' : 'Full Name'}
          className="font-bold tracking-tight text-slate-900"
          style={{ fontSize: fs(22) }}
        />
        <div className="mt-1">
          <InlineField
            value={p.headline}
            onChange={(v) => updatePersonal('headline', v)}
            placeholder={t.emptyHeadline}
            editable={canEdit}
            align="center"
            testId="cv-input-headline"
            ariaLabel={isVi ? 'Vị trí ứng tuyển' : 'Headline'}
            className="font-bold"
            style={{ fontSize: fs(12), color: accentColor }}
          />
        </div>
        {renderInlineContactsHorizontal(false, true)}
      </div>

      {singleColVisible.map((k) => renderSectionByKey(k, singleColVisible, false))}
    </div>
  );
};
