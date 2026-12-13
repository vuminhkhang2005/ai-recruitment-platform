import type {
  CvContent,
  CvFontKey,
  CvFontSizeKey,
  CvLayoutKey,
  CvLineSpacingKey,
  CvReorderableSectionKey,
  CvStyleConfig,
} from '../../lib/types';

export type CvSectionKey =
  | 'personal'
  | CvReorderableSectionKey;

export const DEFAULT_SECTION_ORDER: CvReorderableSectionKey[] = [
  'summary',
  'experience',
  'projects',
  'education',
  'skills',
  'languages',
  'certifications',
  'awards',
];

export const SIDEBAR_SECTION_KEYS: CvReorderableSectionKey[] = [
  'skills',
  'languages',
  'certifications',
];

export const DEFAULT_STYLE_CONFIG: CvStyleConfig = {
  fontSize: 'md',
  lineSpacing: 'normal',
};

export const FONT_SIZE_OPTIONS: { key: CvFontSizeKey; labelVi: string; labelEn: string; scale: number }[] = [
  { key: 'sm', labelVi: 'Nhỏ', labelEn: 'Small', scale: 0.9 },
  { key: 'md', labelVi: 'Chuẩn', labelEn: 'Medium', scale: 1.0 },
  { key: 'lg', labelVi: 'Lớn', labelEn: 'Large', scale: 1.12 },
];

export const LINE_SPACING_OPTIONS: { key: CvLineSpacingKey; labelVi: string; labelEn: string; scale: number }[] = [
  { key: 'compact', labelVi: 'Gọn', labelEn: 'Compact', scale: 0.85 },
  { key: 'normal', labelVi: 'Chuẩn', labelEn: 'Normal', scale: 1.0 },
  { key: 'relaxed', labelVi: 'Thoáng', labelEn: 'Relaxed', scale: 1.2 },
];

export function normalizeSectionOrder(raw?: string[] | null): CvReorderableSectionKey[] {
  const valid = new Set<string>(DEFAULT_SECTION_ORDER);
  const seen = new Set<string>();
  const out: CvReorderableSectionKey[] = [];
  if (Array.isArray(raw)) {
    for (const k of raw) {
      if (valid.has(k) && !seen.has(k)) {
        seen.add(k);
        out.push(k as CvReorderableSectionKey);
      }
    }
  }
  for (const k of DEFAULT_SECTION_ORDER) {
    if (!seen.has(k)) out.push(k);
  }
  return out;
}

export function normalizeStyleConfig(raw?: Partial<CvStyleConfig> | null): CvStyleConfig {
  const fontSize: CvFontSizeKey =
    raw?.fontSize === 'sm' || raw?.fontSize === 'lg' ? raw.fontSize : 'md';
  const lineSpacing: CvLineSpacingKey =
    raw?.lineSpacing === 'compact' || raw?.lineSpacing === 'relaxed' ? raw.lineSpacing : 'normal';
  return { fontSize, lineSpacing };
}

export const ACCENT_COLORS = [
  { hex: '#15614B', nameVi: 'Xanh rừng sâu', nameEn: 'Forest Emerald' },
  { hex: '#0F766E', nameVi: 'Xanh mòng két', nameEn: 'Teal' },
  { hex: '#0369A1', nameVi: 'Xanh dương đậm', nameEn: 'Ocean Blue' },
  { hex: '#1D4ED8', nameVi: 'Xanh Navy', nameEn: 'Navy' },
  { hex: '#4F46E5', nameVi: 'Chàm Indigo', nameEn: 'Indigo' },
  { hex: '#6D28D9', nameVi: 'Tím đậm', nameEn: 'Deep Violet' },
  { hex: '#BE123C', nameVi: 'Đỏ rượu vang', nameEn: 'Crimson' },
  { hex: '#825914', nameVi: 'Đồng thau', nameEn: 'Burnished Brass' },
  { hex: '#1C1917', nameVi: 'Than chuẩn ATS', nameEn: 'Charcoal ATS' },
] as const;

export const LAYOUT_OPTIONS: {
  key: CvLayoutKey;
  labelVi: string;
  labelEn: string;
  descVi: string;
  descEn: string;
}[] = [
  {
    key: 'MODERN_SIDEBAR',
    labelVi: 'Hiện đại 2 cột',
    labelEn: 'Modern Sidebar',
    descVi: 'Cột trái liên hệ & kỹ năng, cột phải kinh nghiệm',
    descEn: 'Modern 2-column layout with tinted sidebar',
  },
  {
    key: 'CLASSIC_ATS',
    labelVi: 'Chuẩn ATS 1 cột',
    labelEn: 'Classic ATS',
    descVi: 'Bố cục 1 cột phong cách Harvard tối ưu ATS',
    descEn: 'Single-column Harvard style for 100% ATS clarity',
  },
  {
    key: 'EXECUTIVE_BANNER',
    labelVi: 'Banner Chuyên nghiệp',
    labelEn: 'Executive Banner',
    descVi: 'Đầu trang màu nổi bật cho cấp Chuyên viên / Quản lý',
    descEn: 'Bold colored header banner for senior profiles',
  },
  {
    key: 'CREATIVE_ACCENT',
    labelVi: 'Sáng tạo Nhấn viền',
    labelEn: 'Creative Accent',
    descVi: 'Dải màu nhấn bên trái thanh lịch & trẻ trung',
    descEn: 'Sleek vertical accent strip for fresh & creative roles',
  },
];

export const FONT_OPTIONS: {
  key: CvFontKey;
  labelVi: string;
  labelEn: string;
  cssFamily: string;
}[] = [
  {
    key: 'BE_VIETNAM_PRO',
    labelVi: 'Be Vietnam Pro (Chuẩn Việt)',
    labelEn: 'Be Vietnam Pro (Modern)',
    cssFamily: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  {
    key: 'INTER_CLEAN',
    labelVi: 'Sans Gọn gàng',
    labelEn: 'Clean Sans-Serif',
    cssFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  },
  {
    key: 'SERIF_ACADEMIC',
    labelVi: 'Serif Cổ điển',
    labelEn: 'Classic Serif',
    cssFamily: "Georgia, 'Times New Roman', serif",
  },
];

export function createEmptyCvContent(lang: 'vi' | 'en' = 'vi'): CvContent {
  return {
    personal: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: lang === 'vi' ? 'TP. Hồ Chí Minh' : 'Ho Chi Minh City',
      dateOfBirth: '',
      linkedin: '',
      github: '',
      portfolio: '',
      avatarUrl: '',
    },
    summary: '',
    experiences: [
      {
        id: `exp-${Date.now()}`,
        role: '',
        company: '',
        period: lang === 'vi' ? '01/2024 - Hiện tại' : '01/2024 - Present',
        location: '',
        bullets: [''],
      },
    ],
    educations: [
      {
        id: `edu-${Date.now()}`,
        school: '',
        degree: '',
        year: '2020 - 2024',
        details: '',
      },
    ],
    skills: [],
    projects: [],
    certifications: [],
    languages: [
      {
        id: `lang-${Date.now()}`,
        name: lang === 'vi' ? 'Tiếng Việt' : 'Vietnamese',
        level: lang === 'vi' ? 'Bản ngữ' : 'Native',
      },
    ],
    awards: [],
    sections: {
      showAvatar: true,
      showSummary: true,
      showExperience: true,
      showEducation: true,
      showSkills: true,
      showProjects: true,
      showCertifications: true,
      showLanguages: true,
      showAwards: false,
    },
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    style: { ...DEFAULT_STYLE_CONFIG },
  };
}

export function normalizeCvContent(raw?: Partial<CvContent> | null, lang: 'vi' | 'en' = 'vi'): CvContent {
  const base = createEmptyCvContent(lang);
  if (!raw) return base;
  return {
    personal: { ...base.personal, ...(raw.personal || {}) },
    summary: raw.summary ?? '',
    experiences: Array.isArray(raw.experiences)
      ? raw.experiences.map((e, i) => ({
          id: e.id || `exp-${i + 1}`,
          role: e.role ?? '',
          company: e.company ?? '',
          period: e.period ?? '',
          location: e.location ?? '',
          bullets: Array.isArray(e.bullets) ? e.bullets : [],
        }))
      : [],
    educations: Array.isArray(raw.educations)
      ? raw.educations.map((e, i) => ({
          id: e.id || `edu-${i + 1}`,
          school: e.school ?? '',
          degree: e.degree ?? '',
          year: e.year ?? '',
          details: e.details ?? '',
        }))
      : [],
    skills: Array.isArray(raw.skills)
      ? raw.skills.map((s) => ({
          name: s.name ?? '',
          level: s.level || 'INTERMEDIATE',
          category: s.category || 'Core',
        }))
      : [],
    projects: Array.isArray(raw.projects)
      ? raw.projects.map((p, i) => ({
          id: p.id || `prj-${i + 1}`,
          name: p.name ?? '',
          role: p.role ?? '',
          period: p.period ?? '',
          techStack: p.techStack ?? '',
          link: p.link ?? '',
          bullets: Array.isArray(p.bullets) ? p.bullets : [],
        }))
      : [],
    certifications: Array.isArray(raw.certifications)
      ? raw.certifications.map((c, i) => ({
          id: c.id || `cert-${i + 1}`,
          name: c.name ?? '',
          issuer: c.issuer ?? '',
          year: c.year ?? '',
        }))
      : [],
    languages: Array.isArray(raw.languages)
      ? raw.languages.map((l, i) => ({
          id: l.id || `lang-${i + 1}`,
          name: l.name ?? '',
          level: l.level ?? '',
        }))
      : [],
    awards: Array.isArray(raw.awards)
      ? raw.awards.map((a, i) => ({
          id: a.id || `awd-${i + 1}`,
          name: a.name ?? '',
          issuer: a.issuer ?? '',
          year: a.year ?? '',
        }))
      : [],
    sections: { ...base.sections, ...(raw.sections || {}) },
    sectionOrder: normalizeSectionOrder(raw.sectionOrder),
    style: normalizeStyleConfig(raw.style),
  };
}

export interface CvReadinessAudit {
  score: number;
  checks: { key: string; passed: boolean; labelVi: string; labelEn: string }[];
}

export function computeCvReadiness(content: CvContent): CvReadinessAudit {
  const p = content.personal;
  const hasIdentity = Boolean(p.fullName.trim() && p.headline.trim());
  const hasContact = Boolean(p.email.trim() && p.phone.trim());
  const hasSummary = content.summary.trim().length >= 50;
  const filledExps = content.experiences.filter((e) => e.role.trim() || e.company.trim());
  const hasQuantifiedBullets = filledExps.some((e) =>
    e.bullets.some((b) => /\d+%|\d+\+|\d+[kKmM]|\d+\s*(năm|triệu|tỷ|users|ms|x)/i.test(b))
  );
  const hasSkills = content.skills.filter((s) => s.name.trim()).length >= 4;
  const hasEducation = content.educations.some((ed) => ed.school.trim());

  const checks = [
    { key: 'identity', passed: hasIdentity, labelVi: 'Đầy đủ Họ tên & Vị trí ứng tuyển', labelEn: 'Full name & target headline' },
    { key: 'contact', passed: hasContact, labelVi: 'Có Email & Số điện thoại liên hệ', labelEn: 'Email & phone number present' },
    { key: 'summary', passed: hasSummary, labelVi: 'Mục tiêu nghề nghiệp rõ ràng (≥ 50 ký tự)', labelEn: 'Clear summary (≥ 50 chars)' },
    { key: 'experience', passed: filledExps.length > 0, labelVi: 'Có ít nhất 1 mục Kinh nghiệm làm việc', labelEn: 'At least 1 work experience entry' },
    { key: 'metrics', passed: hasQuantifiedBullets, labelVi: 'Có số liệu định lượng thành tích (%, số lượng)', labelEn: 'Quantified impact metrics in bullets' },
    { key: 'skills', passed: hasSkills, labelVi: 'Từ 4 kỹ năng chuyên môn trở lên', labelEn: '4+ relevant skills listed' },
    { key: 'education', passed: hasEducation, labelVi: 'Thông tin Học vấn đầy đủ', labelEn: 'Education details completed' },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  return { score, checks };
}

export function formatCvAsPlainText(content: CvContent, cvLang: 'vi' | 'en'): string {
  const isVi = cvLang === 'vi';
  const p = content.personal;
  const lines: string[] = [];
  if (p.fullName) lines.push(p.fullName.toUpperCase());
  if (p.headline) lines.push(p.headline);
  const contacts = [p.email, p.phone, p.location, p.linkedin, p.github, p.portfolio].filter(Boolean);
  if (contacts.length) lines.push(contacts.join(' | '));
  lines.push('');

  if (content.sections.showSummary && content.summary.trim()) {
    lines.push(isVi ? 'MỤC TIÊU NGHỀ NGHIỆP' : 'PROFESSIONAL SUMMARY');
    lines.push(content.summary.trim());
    lines.push('');
  }
  if (content.sections.showSkills && content.skills.length) {
    lines.push(isVi ? 'KỸ NĂNG CHUYÊN MÔN' : 'CORE SKILLS');
    lines.push(content.skills.map((s) => s.name).filter(Boolean).join(' • '));
    lines.push('');
  }
  if (content.sections.showExperience && content.experiences.length) {
    lines.push(isVi ? 'KINH NGHIỆM LÀM VIỆC' : 'WORK EXPERIENCE');
    content.experiences.forEach((e) => {
      lines.push(`${e.role} | ${e.company} (${e.period})`);
      e.bullets.filter(Boolean).forEach((b) => lines.push(`- ${b}`));
      lines.push('');
    });
  }
  if (content.sections.showProjects && content.projects.length) {
    lines.push(isVi ? 'DỰ ÁN TIÊU BIỂU' : 'FEATURED PROJECTS');
    content.projects.forEach((pr) => {
      lines.push(`${pr.name}${pr.role ? ` - ${pr.role}` : ''}${pr.period ? ` (${pr.period})` : ''}`);
      if (pr.techStack) lines.push(`${isVi ? 'Công nghệ' : 'Tech'}: ${pr.techStack}`);
      pr.bullets.filter(Boolean).forEach((b) => lines.push(`- ${b}`));
      lines.push('');
    });
  }
  if (content.sections.showEducation && content.educations.length) {
    lines.push(isVi ? 'HỌC VẤN' : 'EDUCATION');
    content.educations.forEach((ed) => {
      lines.push(`${ed.school} — ${ed.degree} (${ed.year})`);
      if (ed.details) lines.push(ed.details);
    });
  }
  return lines.join('\n').trim();
}
