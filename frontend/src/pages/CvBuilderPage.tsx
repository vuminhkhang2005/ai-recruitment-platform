import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  FolderGit2,
  FolderOpen,
  Globe2,
  GraduationCap,
  LayoutTemplate,
  ListOrdered,
  Palette,
  PenLine,
  Printer,
  Redo2,
  RotateCcw,
  Save,
  ShieldCheck,
  Star,
  Type,
  Undo2,
  Upload,
  UserCheck,
  Wand2,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { aiApi, candidateApi, cvBuilderApi } from '../lib/api';
import type {
  CvContent,
  CvDocumentItem,
  CvFontKey,
  CvFontSizeKey,
  CvItem,
  CvLayoutKey,
  CvLineSpacingKey,
  CvReorderableSectionKey,
  CvSectionVisibility,
  CvSourceType,
  CvTemplateItem,
  ImportPdfCvResponse,
} from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../i18n/LanguageContext';
import { usePageTitle } from '../lib/usePageTitle';
import { ConfirmDialog, ErrorBox, Spinner } from '../components/ui/primitives';
import { CvA4Preview } from '../components/cv-builder/CvA4Preview';
import { CvTemplateGalleryModal } from '../components/cv-builder/CvTemplateGalleryModal';
import { CvPdfImportModal } from '../components/cv-builder/CvPdfImportModal';
import { CvMyDocumentsModal } from '../components/cv-builder/CvMyDocumentsModal';
import {
  ACCENT_COLORS,
  DEFAULT_SECTION_ORDER,
  FONT_OPTIONS,
  FONT_SIZE_OPTIONS,
  LAYOUT_OPTIONS,
  LINE_SPACING_OPTIONS,
  computeCvReadiness,
  createEmptyCvContent,
  formatCvAsPlainText,
  normalizeCvContent,
  normalizeSectionOrder,
  normalizeStyleConfig,
  type CvSectionKey,
} from '../components/cv-builder/cvBuilderDefaults';

const SECTION_META: Record<
  CvReorderableSectionKey,
  {
    labelVi: string;
    labelEn: string;
    visKey: keyof CvSectionVisibility;
    icon: React.ElementType;
  }
> = {
  summary: { labelVi: 'Mục tiêu nghề nghiệp', labelEn: 'Summary', visKey: 'showSummary', icon: FileText },
  experience: { labelVi: 'Kinh nghiệm làm việc', labelEn: 'Work Experience', visKey: 'showExperience', icon: Briefcase },
  projects: { labelVi: 'Dự án tiêu biểu', labelEn: 'Projects', visKey: 'showProjects', icon: FolderGit2 },
  education: { labelVi: 'Học vấn', labelEn: 'Education', visKey: 'showEducation', icon: GraduationCap },
  skills: { labelVi: 'Kỹ năng chuyên môn', labelEn: 'Core Skills', visKey: 'showSkills', icon: Wrench },
  languages: { labelVi: 'Ngoại ngữ', labelEn: 'Languages', visKey: 'showLanguages', icon: Globe2 },
  certifications: { labelVi: 'Chứng chỉ', labelEn: 'Certifications', visKey: 'showCertifications', icon: ShieldCheck },
  awards: { labelVi: 'Giải thưởng & Hoạt động', labelEn: 'Awards & Honors', visKey: 'showAwards', icon: Award },
};

interface CvStudioSnapshot {
  title: string;
  templateKey: CvLayoutKey;
  accentColor: string;
  fontFamily: CvFontKey;
  cvLanguage: 'vi' | 'en';
  content: CvContent;
}

const MAX_UNDO_STEPS = 60;
const TYPING_COALESCE_MS = 650;
const GUEST_DRAFT_KEY = 'tb_cv_guest_draft_v1';
const SHEET_BASE_WIDTH = 794;

interface StoredGuestCvDraft {
  title: string;
  templateKey: CvLayoutKey;
  accentColor: string;
  fontFamily: CvFontKey;
  cvLanguage: 'vi' | 'en';
  sourceType: CvSourceType;
  content: CvContent;
  savedAt: number;
}

function readGuestDraft(): StoredGuestCvDraft | null {
  try {
    const raw = localStorage.getItem(GUEST_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredGuestCvDraft;
    if (!parsed || !parsed.content || typeof parsed.title !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeGuestDraft(draft: StoredGuestCvDraft) {
  try {
    localStorage.setItem(GUEST_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function clearGuestDraft() {
  try {
    localStorage.removeItem(GUEST_DRAFT_KEY);
  } catch {
    // Ignore
  }
}

function normalizeAccentColor(hex?: string | null): string {
  if (!hex) return '#15614B';
  // Upgrade legacy low-contrast #059669 default on unsaved templates to WCAG AA #15614B
  if (hex.toUpperCase() === '#059669') return '#15614B';
  return hex;
}

function isStructuralContentChange(prev: CvContent, next: CvContent): boolean {
  if (prev.experiences.length !== next.experiences.length) return true;
  if (prev.educations.length !== next.educations.length) return true;
  if (prev.skills.length !== next.skills.length) return true;
  if (prev.projects.length !== next.projects.length) return true;
  if (prev.certifications.length !== next.certifications.length) return true;
  if (prev.languages.length !== next.languages.length) return true;
  if (prev.awards.length !== next.awards.length) return true;
  if (JSON.stringify(prev.sections) !== JSON.stringify(next.sections)) return true;
  if (JSON.stringify(prev.sectionOrder ?? []) !== JSON.stringify(next.sectionOrder ?? [])) return true;
  if (JSON.stringify(prev.style ?? {}) !== JSON.stringify(next.style ?? {})) return true;
  if (prev.personal.avatarUrl !== next.personal.avatarUrl) return true;
  // Detect item reordering or bullet add/remove
  for (let i = 0; i < prev.experiences.length; i++) {
    if (prev.experiences[i].id !== next.experiences[i].id) return true;
    if (prev.experiences[i].bullets.length !== next.experiences[i].bullets.length) return true;
  }
  for (let i = 0; i < prev.projects.length; i++) {
    if (prev.projects[i].id !== next.projects[i].id) return true;
    if (prev.projects[i].bullets.length !== next.projects[i].bullets.length) return true;
  }
  for (let i = 0; i < prev.skills.length; i++) {
    if (prev.skills[i].level !== next.skills[i].level) return true;
  }
  return false;
}

export const CvBuilderPage: React.FC = () => {
  const { id: routeDocId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isCandidate } = useAuth();
  const toast = useToast();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Tạo & Chỉnh sửa CV Online' : 'Online CV Builder');

  // Data from backend
  const [templates, setTemplates] = useState<CvTemplateItem[]>([]);
  const [documents, setDocuments] = useState<CvDocumentItem[]>([]);
  const [uploadedCvs, setUploadedCvs] = useState<CvItem[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active CV Studio State
  const [docId, setDocId] = useState<number | null>(null);
  const [title, setTitle] = useState(isVi ? 'CV mới chưa đặt tên' : 'Untitled Resume');
  const [templateKey, setTemplateKey] = useState<CvLayoutKey>('MODERN_SIDEBAR');
  const [accentColor, setAccentColor] = useState('#15614B');
  const [fontFamily, setFontFamily] = useState<CvFontKey>('BE_VIETNAM_PRO');
  const [cvLanguage, setCvLanguage] = useState<'vi' | 'en'>(isVi ? 'vi' : 'en');
  const [sourceType, setSourceType] = useState<CvSourceType>('TEMPLATE');
  const [content, setContent] = useState<CvContent>(() => createEmptyCvContent(isVi ? 'vi' : 'en'));
  const [setAsDefault, setSetAsDefault] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [hasGuestDraft, setHasGuestDraft] = useState(false);
  const [guestBannerDismissed, setGuestBannerDismissed] = useState(false);
  const [pendingDeleteDoc, setPendingDeleteDoc] = useState<CvDocumentItem | null>(null);

  // UI controls
  const [leftTab, setLeftTab] = useState<'design' | 'sections' | 'quickstart'>('design');
  const [activeSection, setActiveSection] = useState<CvSectionKey>('personal');
  const [mobileView, setMobileView] = useState<'cv' | 'tools'>('cv');
  const [zoom, setZoom] = useState<number>(100);
  const [autoFitZoom, setAutoFitZoom] = useState<number>(100);
  const [manualZoomOverride, setManualZoomOverride] = useState(false);
  const [sheetHeight, setSheetHeight] = useState<number>(1020);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const sheetMeasureRef = useRef<HTMLDivElement>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showPdfImport, setShowPdfImport] = useState(false);
  const [showMyDocs, setShowMyDocs] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [syncingSkills, setSyncingSkills] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [docBusy, setDocBusy] = useState(false);
  const skipNextRouteSyncRef = useRef(false);

  // Undo / Redo History Engine (Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z)
  const snapshotRef = useRef<CvStudioSnapshot>({
    title,
    templateKey,
    accentColor,
    fontFamily,
    cvLanguage,
    content,
  });
  const pastRef = useRef<CvStudioSnapshot[]>([]);
  const futureRef = useRef<CvStudioSnapshot[]>([]);
  const lastMergeRef = useRef<{ key: string | null; time: number }>({ key: null, time: 0 });
  const [historyCounts, setHistoryCounts] = useState({ undo: 0, redo: 0 });

  const syncHistoryCounts = () => {
    setHistoryCounts({ undo: pastRef.current.length, redo: futureRef.current.length });
  };

  const applySnapshot = (snap: CvStudioSnapshot) => {
    snapshotRef.current = snap;
    setTitle(snap.title);
    setTemplateKey(snap.templateKey);
    setAccentColor(snap.accentColor);
    setFontFamily(snap.fontFamily);
    setCvLanguage(snap.cvLanguage);
    setContent(snap.content);
  };

  const resetHistory = (snap: CvStudioSnapshot) => {
    pastRef.current = [];
    futureRef.current = [];
    lastMergeRef.current = { key: null, time: 0 };
    applySnapshot(snap);
    syncHistoryCounts();
  };

  const commitChange = (updater: (prev: CvStudioSnapshot) => CvStudioSnapshot, mergeKey?: string | null) => {
    const prev = snapshotRef.current;
    const next = updater(prev);
    const now = Date.now();
    const shouldCoalesce =
      Boolean(mergeKey) &&
      lastMergeRef.current.key === mergeKey &&
      now - lastMergeRef.current.time < TYPING_COALESCE_MS;

    if (shouldCoalesce) {
      lastMergeRef.current.time = now;
    } else {
      pastRef.current.push(prev);
      if (pastRef.current.length > MAX_UNDO_STEPS) {
        pastRef.current.shift();
      }
      futureRef.current = [];
      lastMergeRef.current = { key: mergeKey ?? null, time: now };
    }

    applySnapshot(next);
    setDirty(true);
    syncHistoryCounts();
  };

  const handleUndo = () => {
    if (pastRef.current.length === 0) return;
    const previous = pastRef.current.pop()!;
    futureRef.current.push(snapshotRef.current);
    lastMergeRef.current = { key: null, time: 0 };
    applySnapshot(previous);
    setDirty(true);
    syncHistoryCounts();
  };

  const handleRedo = () => {
    if (futureRef.current.length === 0) return;
    const next = futureRef.current.pop()!;
    pastRef.current.push(snapshotRef.current);
    lastMergeRef.current = { key: null, time: 0 };
    applySnapshot(next);
    setDirty(true);
    syncHistoryCounts();
  };

  // Global Keyboard Shortcuts: Ctrl+Z (Undo), Ctrl+Y / Ctrl+Shift+Z (Redo), Ctrl+S (Save)
  const keyboardHandlersRef = useRef({ handleUndo, handleRedo, handleSave: () => {} });
  useEffect(() => {
    keyboardHandlersRef.current = { handleUndo, handleRedo, handleSave };
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showTemplates || showPdfImport || showMyDocs || pendingDeleteDoc) return;
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        if (pastRef.current.length === 0) return;
        e.preventDefault();
        keyboardHandlersRef.current.handleUndo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        if (futureRef.current.length === 0) return;
        e.preventDefault();
        keyboardHandlersRef.current.handleRedo();
      } else if (key === 's') {
        e.preventDefault();
        keyboardHandlersRef.current.handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [showTemplates, showPdfImport, showMyDocs, pendingDeleteDoc]);

  // Persist unsaved guest/draft edits in localStorage so signing in or reloading never loses work (F1)
  useEffect(() => {
    if (initialLoading || !dirty || docId !== null) return;
    const timer = window.setTimeout(() => {
      writeGuestDraft({
        title,
        templateKey,
        accentColor,
        fontFamily,
        cvLanguage,
        sourceType,
        content,
        savedAt: Date.now(),
      });
      setHasGuestDraft(true);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [initialLoading, dirty, docId, title, templateKey, accentColor, fontFamily, cvLanguage, sourceType, content]);

  // Warn before closing tab if there are unsaved changes after user interaction (F1)
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      const activation = (navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }).userActivation;
      if (activation && !activation.hasBeenActive) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // Auto-fit A4 paper zoom on mobile / narrow viewports so full 2-column CV never clips horizontally (F2)
  useEffect(() => {
    const el = canvasWrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const updateFit = () => {
      const w = el.clientWidth;
      if (w <= 0) return;
      const fitted = w < 820 ? Math.max(40, Math.min(100, Math.floor(((w - 8) / SHEET_BASE_WIDTH) * 100))) : 100;
      setAutoFitZoom(fitted);
      if (!manualZoomOverride) {
        setZoom(fitted);
      }
    };
    updateFit();
    const ro = new ResizeObserver(updateFit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [initialLoading, mobileView, manualZoomOverride]);

  useEffect(() => {
    const el = sheetMeasureRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const syncHeight = () => {
      if (el.offsetHeight >= 200) setSheetHeight(el.offsetHeight);
    };
    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [initialLoading, templateKey, content, mobileView, zoom]);

  const navigateWithoutReload = (to: string) => {
    skipNextRouteSyncRef.current = true;
    navigate(to, { replace: true });
  };

  const loadIntoEditor = (doc: CvDocumentItem) => {
    setDocId(doc.id);
    setSourceType(doc.sourceType || 'SCRATCH');
    setSetAsDefault(Boolean(doc.isDefaultCv));
    resetHistory({
      title: doc.title,
      templateKey: doc.templateKey || 'MODERN_SIDEBAR',
      accentColor: normalizeAccentColor(doc.accentColor),
      fontFamily: doc.fontFamily || 'BE_VIETNAM_PRO',
      cvLanguage: doc.cvLanguage === 'en' ? 'en' : 'vi',
      content: normalizeCvContent(doc.content),
    });
    setDirty(false);
  };

  useEffect(() => {
    if (skipNextRouteSyncRef.current) {
      skipNextRouteSyncRef.current = false;
      return;
    }
    let active = true;
    const init = async () => {
      setInitialLoading(true);
      setError(null);
      try {
        const tplList = await cvBuilderApi.listTemplates();
        if (!active) return;
        setTemplates(tplList);

        let userDocs: CvDocumentItem[] = [];
        if (isAuthenticated && isCandidate) {
          const [docsRes, cvsRes] = await Promise.all([
            cvBuilderApi.listDocuments().catch(() => []),
            candidateApi.listCvs().catch(() => []),
          ]);
          if (!active) return;
          userDocs = docsRes;
          setDocuments(docsRes);
          setUploadedCvs(cvsRes);
        }

        if (routeDocId && isAuthenticated && isCandidate) {
          const numericId = Number(routeDocId);
          if (!Number.isNaN(numericId) && numericId > 0) {
            try {
              const target = await cvBuilderApi.getDocument(numericId);
              if (active) {
                loadIntoEditor(target);
                return;
              }
            } catch (e) {
              if (active) setError((e as Error).message);
            }
          }
        }

        // Restore local draft if user edited as guest (including immediately after signing in!)
        const savedDraft = !routeDocId ? readGuestDraft() : null;
        if (savedDraft) {
          setDocId(null);
          setSourceType(savedDraft.sourceType || 'SCRATCH');
          resetHistory({
            title: savedDraft.title,
            templateKey: savedDraft.templateKey || 'MODERN_SIDEBAR',
            accentColor: normalizeAccentColor(savedDraft.accentColor),
            fontFamily: savedDraft.fontFamily || 'BE_VIETNAM_PRO',
            cvLanguage: savedDraft.cvLanguage === 'en' ? 'en' : 'vi',
            content: normalizeCvContent(savedDraft.content),
          });
          setDirty(true);
          setHasGuestDraft(true);
          if (isAuthenticated && isCandidate) {
            toast(
              isVi
                ? 'Đã khôi phục bản nháp CV của bạn — bấm Lưu CV để lưu vào tài khoản.'
                : 'Restored your unsaved CV draft — click Save CV to store it to your account.'
            );
          }
          return;
        }

        if (userDocs.length > 0) {
          loadIntoEditor(userDocs[0]);
          return;
        }

        const defaultTpl =
          tplList.find((t) => t.language.toLowerCase() === (isVi ? 'vi' : 'en')) ?? tplList[0];
        if (defaultTpl) {
          setDocId(null);
          setSourceType('TEMPLATE');
          resetHistory({
            title: defaultTpl.name,
            templateKey: defaultTpl.layoutKey,
            accentColor: normalizeAccentColor(defaultTpl.accentColor),
            fontFamily: defaultTpl.fontFamily,
            cvLanguage: defaultTpl.language.toLowerCase() === 'en' ? 'en' : 'vi',
            content: normalizeCvContent(defaultTpl.sampleContent),
          });
          setDirty(false);
        }
      } catch (err) {
        if (active) setError((err as Error).message || 'Không thể tải CV Builder');
      } finally {
        if (active) setInitialLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [routeDocId, isAuthenticated, isCandidate]);

  const updateContent = (updater: (prev: CvContent) => CvContent) => {
    const prevContent = snapshotRef.current.content;
    const nextContent = updater(prevContent);
    const structural = isStructuralContentChange(prevContent, nextContent);
    const activeEl = typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null;
    const activeKey =
      !structural && activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')
        ? `typing:${activeEl.dataset.testid || activeEl.getAttribute('aria-label') || activeEl.getAttribute('placeholder') || 'field'}`
        : null;
    commitChange((prev) => ({ ...prev, content: nextContent }), activeKey);
  };

  const readiness = useMemo(() => computeCvReadiness(content), [content]);
  const sectionOrder = useMemo(() => normalizeSectionOrder(content.sectionOrder), [content.sectionOrder]);
  const styleCfg = useMemo(() => normalizeStyleConfig(content.style), [content.style]);

  const setFontSize = (fontSize: CvFontSizeKey) => {
    updateContent((prev) => ({
      ...prev,
      style: { ...normalizeStyleConfig(prev.style), fontSize },
    }));
  };

  const setLineSpacing = (lineSpacing: CvLineSpacingKey) => {
    updateContent((prev) => ({
      ...prev,
      style: { ...normalizeStyleConfig(prev.style), lineSpacing },
    }));
  };

  const moveOrderSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sectionOrder.length) return;
    updateContent((prev) => {
      const order = [...normalizeSectionOrder(prev.sectionOrder)];
      [order[idx], order[target]] = [order[target], order[idx]];
      return { ...prev, sectionOrder: order };
    });
  };

  const getSectionCount = (key: CvReorderableSectionKey): number | undefined => {
    switch (key) {
      case 'experience':
        return content.experiences.length;
      case 'projects':
        return content.projects.length;
      case 'education':
        return content.educations.length;
      case 'skills':
        return content.skills.length;
      case 'languages':
        return content.languages.length;
      case 'certifications':
        return content.certifications.length;
      case 'awards':
        return content.awards.length;
      default:
        return undefined;
    }
  };

  // ------------------------------------------------------------------ Actions

  const handleStartBlank = async (prefillProfile = false) => {
    const nextLang: 'vi' | 'en' = isVi ? 'vi' : 'en';
    setDocId(null);
    setSourceType('SCRATCH');
    setSetAsDefault(false);
    setActiveSection('personal');
    setMobileView('cv');
    if (prefillProfile && isAuthenticated && isCandidate) {
      try {
        const prefilled = await cvBuilderApi.profilePrefill(nextLang);
        commitChange((prev) => ({
          ...prev,
          cvLanguage: nextLang,
          content: normalizeCvContent(prefilled),
          title:
            nextLang === 'vi'
              ? `CV ${prefilled.personal.fullName || 'Cá nhân'}`
              : `Resume - ${prefilled.personal.fullName || 'Candidate'}`,
        }));
        toast(isVi ? 'Đã tạo CV mới và điền sẵn từ Hồ sơ — bạn có thể sửa trực tiếp trên CV!' : 'Started new CV prefilled from your profile!');
        if (routeDocId) navigateWithoutReload('/cv-builder');
        return;
      } catch {
        // Fallback to blank
      }
    }
    commitChange((prev) => ({
      ...prev,
      cvLanguage: nextLang,
      content: createEmptyCvContent(nextLang),
      title: nextLang === 'vi' ? 'CV mới tạo từ đầu' : 'New Blank Resume',
    }));
    if (routeDocId) navigateWithoutReload('/cv-builder');
    toast(isVi ? 'Đã khởi tạo CV trống — nhấp trực tiếp lên tờ CV để nhập thông tin!' : 'Created blank CV — click directly on the paper to start typing!');
  };

  const handleApplyTemplateWithSample = (tpl: CvTemplateItem) => {
    const lang: 'vi' | 'en' = tpl.language.toLowerCase() === 'en' ? 'en' : 'vi';
    setDocId(null);
    setSourceType('TEMPLATE');
    commitChange(() => ({
      title: tpl.name,
      templateKey: tpl.layoutKey,
      accentColor: tpl.accentColor,
      fontFamily: tpl.fontFamily,
      cvLanguage: lang,
      content: normalizeCvContent(tpl.sampleContent),
    }));
    setShowTemplates(false);
    setMobileView('cv');
    if (routeDocId) navigateWithoutReload('/cv-builder');
    toast(
      isVi
        ? `Đã áp dụng mẫu "${tpl.name}". Nhấp trực tiếp lên từng mục trên CV để chỉnh sửa!`
        : `Loaded template "${tpl.name}". Click directly on the sheet to edit!`
    );
  };

  const handleApplyTemplateLayoutOnly = (tpl: CvTemplateItem) => {
    commitChange((prev) => ({
      ...prev,
      templateKey: tpl.layoutKey,
      accentColor: tpl.accentColor,
      fontFamily: tpl.fontFamily,
    }));
    setShowTemplates(false);
    toast(isVi ? `Đã chuyển sang bố cục "${tpl.name}"!` : `Switched layout to "${tpl.name}"!`);
  };

  const handlePdfImported = (result: ImportPdfCvResponse, chosenLayout: CvLayoutKey) => {
    const lang: 'vi' | 'en' = result.detectedLanguage === 'en' ? 'en' : 'vi';
    setDocId(null);
    setSourceType('PDF_IMPORT');
    commitChange((prev) => ({
      ...prev,
      title: result.suggestedTitle || (lang === 'vi' ? 'CV Import từ PDF' : 'Imported PDF Resume'),
      templateKey: chosenLayout,
      cvLanguage: lang,
      content: normalizeCvContent(result.content),
    }));
    setShowPdfImport(false);
    setActiveSection('personal');
    setMobileView('cv');
    if (routeDocId) navigateWithoutReload('/cv-builder');
    toast(
      isVi
        ? 'AI đã bóc tách và đổ toàn bộ nội dung PDF vào mẫu CV! Bạn có thể sửa thẳng trên CV và bấm Lưu.'
        : 'AI extracted your PDF into the CV template! Edit directly on the paper and click Save.'
    );
  };

  const handleSave = async () => {
    if (!isAuthenticated || !isCandidate) {
      // Save draft synchronously before redirecting to /login so guest edits are never lost (F1)
      writeGuestDraft({
        title,
        templateKey,
        accentColor,
        fontFamily,
        cvLanguage,
        sourceType,
        content,
        savedAt: Date.now(),
      });
      setHasGuestDraft(true);
      toast(
        isVi
          ? 'Bản nháp CV đã được lưu tạm trên trình duyệt. Đăng nhập để lưu vào tài khoản.'
          : 'Your CV draft is safely stored in this browser. Sign in to save it to your account.'
      );
      navigate(`/login?next=${encodeURIComponent('/cv-builder')}`);
      return;
    }
    const cleanTitle = title.trim() || (cvLanguage === 'vi' ? 'CV TalentBridge' : 'TalentBridge Resume');
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: cleanTitle,
        templateKey,
        accentColor,
        fontFamily,
        cvLanguage,
        sourceType,
        content,
        publishToProfile: true,
        setAsDefault,
      };
      const saved = docId
        ? await cvBuilderApi.updateDocument(docId, payload)
        : await cvBuilderApi.createDocument(payload);

      clearGuestDraft();
      setHasGuestDraft(false);
      loadIntoEditor(saved);
      const refreshed = await cvBuilderApi.listDocuments();
      setDocuments(refreshed);
      if (String(saved.id) !== routeDocId) {
        navigateWithoutReload(`/cv-builder/${saved.id}`);
      }
      toast(
        isVi
          ? 'Đã lưu CV và tự động tạo file PDF trong Hồ sơ (sẵn sàng ứng tuyển).'
          : 'CV saved & PDF synced to your Profile (ready to apply).'
      );
    } catch (err) {
      setError((err as Error).message || (isVi ? 'Không thể lưu CV' : 'Failed to save CV'));
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    setError(null);
    try {
      const safeName = title.trim() || 'TalentBridge_CV';
      if (docId && !dirty && isAuthenticated && isCandidate) {
        await cvBuilderApi.downloadDocumentPdf(docId, safeName);
      } else {
        await cvBuilderApi.downloadPreviewPdf(
          {
            title: safeName,
            templateKey,
            accentColor,
            fontFamily,
            cvLanguage,
            content,
          },
          safeName
        );
      }
      toast(isVi ? 'Đã tải xuống file PDF chuẩn UTF-8!' : 'Downloaded UTF-8 PDF resume!');
    } catch (err) {
      setError((err as Error).message || (isVi ? 'Không thể xuất file PDF' : 'Failed to export PDF'));
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleCopyPlainText = async () => {
    const txt = formatCvAsPlainText(content, cvLanguage);
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedText(true);
      toast(isVi ? 'Đã sao chép văn bản CV chuẩn ATS!' : 'Copied ATS plain-text CV!');
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      toast(isVi ? 'Trình duyệt không cho phép sao chép tự động.' : 'Clipboard permission denied.');
    }
  };

  const handleSyncSkillsToProfile = async () => {
    if (!isAuthenticated || !isCandidate || content.skills.length === 0) return;
    setSyncingSkills(true);
    try {
      const items = content.skills
        .filter((s) => s.name.trim())
        .map((s) => ({
          name: s.name.trim(),
          proficiency: s.level || 'INTERMEDIATE',
          yearsExperience: s.level === 'EXPERT' ? 4 : s.level === 'ADVANCED' ? 2 : 1,
        }));
      await aiApi.syncSkills(items, false);
      toast(
        isVi
          ? `Đã đồng bộ ${items.length} kỹ năng từ CV lên Hồ sơ TalentBridge!`
          : `Synced ${items.length} skills to your TalentBridge Profile!`
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSyncingSkills(false);
    }
  };

  const handleDuplicateDoc = async (doc: CvDocumentItem) => {
    setDocBusy(true);
    try {
      const copy = await cvBuilderApi.duplicateDocument(doc.id);
      const list = await cvBuilderApi.listDocuments();
      setDocuments(list);
      loadIntoEditor(copy);
      setShowMyDocs(false);
      navigateWithoutReload(`/cv-builder/${copy.id}`);
      toast(isVi ? `Đã nhân bản thành "${copy.title}"` : `Duplicated as "${copy.title}"`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setDocBusy(false);
    }
  };

  const confirmDeleteDoc = async () => {
    if (!pendingDeleteDoc) return;
    const doc = pendingDeleteDoc;
    setDocBusy(true);
    try {
      await cvBuilderApi.deleteDocument(doc.id, true);
      const list = await cvBuilderApi.listDocuments();
      setDocuments(list);
      if (docId === doc.id) {
        if (list.length > 0) {
          loadIntoEditor(list[0]);
          navigateWithoutReload(`/cv-builder/${list[0].id}`);
        } else {
          const nextLang: 'vi' | 'en' = isVi ? 'vi' : 'en';
          setDocId(null);
          setSourceType('SCRATCH');
          setSetAsDefault(false);
          resetHistory({
            title: nextLang === 'vi' ? 'CV mới tạo từ đầu' : 'New Blank Resume',
            templateKey,
            accentColor,
            fontFamily,
            cvLanguage: nextLang,
            content: createEmptyCvContent(nextLang),
          });
          setDirty(false);
          if (routeDocId) navigateWithoutReload('/cv-builder');
        }
      }
      toast(isVi ? 'Đã xóa CV' : 'CV deleted');
      setPendingDeleteDoc(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setDocBusy(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const activeAccentName =
    ACCENT_COLORS.find((c) => c.hex.toUpperCase() === accentColor.toUpperCase())?.[isVi ? 'nameVi' : 'nameEn'] ??
    accentColor;
  const activeLayoutMeta = LAYOUT_OPTIONS.find((opt) => opt.key === templateKey) ?? LAYOUT_OPTIONS[0];
  const isGuestMode = !isAuthenticated || !isCandidate;
  const isViewingSample = !docId && !dirty && !hasGuestDraft;
  const scale = zoom / 100;

  return (
    <div className="min-h-screen bg-[#F6F5F0] dark:bg-[#151513] pb-12 overflow-x-clip" data-testid="cv-builder-studio">
      <h1 className="sr-only">
        {isVi ? 'Tạo và chỉnh sửa CV trực tuyến' : 'Online CV Builder'}
      </h1>
      {/* Single Clean Studio Top Bar */}
      <div className="print:hidden sticky top-16 z-30 bg-white/95 dark:bg-[#1C1B19]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 min-h-[3.5rem] py-2 xl:py-0 flex flex-wrap items-center gap-2 sm:gap-3 justify-between">
          {/* Left: Editable CV Title + Honest Status */}
          <div className="flex items-center gap-2 min-w-0 w-full sm:w-auto sm:min-w-[200px] flex-1 max-w-xl">
            <PenLine className="w-4 h-4 text-slate-400 shrink-0 stroke-[1.5]" />
            <input
              data-testid="cv-title-input"
              value={title}
              onChange={(e) => commitChange((prev) => ({ ...prev, title: e.target.value }), 'typing:cv-title')}
              aria-label={isVi ? 'Tên CV' : 'CV Title'}
              placeholder={isVi ? 'Đặt tên cho CV của bạn...' : 'Name your resume...'}
              className="w-full text-base sm:text-[15px] font-semibold text-slate-900 dark:text-slate-50 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-emerald-600 focus:outline-none py-0.5 truncate"
            />
            {dirty ? (
              <span
                data-testid="cv-status-badge"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500" />
                {isGuestMode && hasGuestDraft
                  ? isVi
                    ? 'Lưu nháp máy'
                    : 'Draft saved'
                  : isVi
                  ? 'Chưa lưu'
                  : 'Unsaved'}
              </span>
            ) : docId ? (
              <span
                data-testid="cv-status-badge"
                className="hidden md:inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 shrink-0"
              >
                <Check className="w-3.5 h-3.5" />
                {isVi ? 'Đã lưu' : 'Saved'}
              </span>
            ) : (
              <span
                data-testid="cv-status-badge"
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0"
              >
                {isVi ? 'Đang xem mẫu' : 'Sample'}
              </span>
            )}
          </div>

          {/* Right: Undo/Redo + Quiet Ghost Shortcuts + Role-Appropriate Primary CTA */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                data-testid="btn-cv-undo"
                disabled={historyCounts.undo === 0}
                onClick={handleUndo}
                title={isVi ? 'Hoàn tác (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
                aria-label={isVi ? 'Hoàn tác (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
                className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5 stroke-[1.5]" />
              </button>
              <button
                type="button"
                data-testid="btn-cv-redo"
                disabled={historyCounts.redo === 0}
                onClick={handleRedo}
                title={isVi ? 'Làm lại (Ctrl+Y)' : 'Redo (Ctrl+Y)'}
                aria-label={isVi ? 'Làm lại (Ctrl+Y)' : 'Redo (Ctrl+Y)'}
                className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <Redo2 className="w-3.5 h-3.5 stroke-[1.5]" />
              </button>
            </div>

            <span className="hidden sm:block w-px h-5 bg-slate-200 dark:bg-slate-800 mx-0.5" />

            <button
              type="button"
              data-testid="btn-open-template-gallery"
              onClick={() => setShowTemplates(true)}
              className="min-h-[32px] px-2.5 py-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LayoutTemplate className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
              <span>{isVi ? 'Kho mẫu' : 'Templates'}</span>
            </button>

            <button
              type="button"
              data-testid="btn-open-pdf-import"
              onClick={() => {
                if (!isAuthenticated) {
                  writeGuestDraft({
                    title,
                    templateKey,
                    accentColor,
                    fontFamily,
                    cvLanguage,
                    sourceType,
                    content,
                    savedAt: Date.now(),
                  });
                  toast(isVi ? 'Bản nháp đã lưu tạm. Đăng nhập để dùng AI bóc tách file PDF.' : 'Draft saved locally. Sign in to use AI PDF Import.');
                  navigate(`/login?next=${encodeURIComponent('/cv-builder')}`);
                  return;
                }
                setShowPdfImport(true);
              }}
              className="hidden sm:inline-flex min-h-[32px] px-2.5 py-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-medium items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
              <span>{isVi ? 'Nhập PDF' : 'Import PDF'}</span>
            </button>

            {isAuthenticated && isCandidate && (
              <button
                type="button"
                data-testid="btn-open-my-cv-docs"
                onClick={() => setShowMyDocs(true)}
                className="min-h-[32px] px-2.5 py-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                <span>{isVi ? `CV của tôi (${documents.length})` : `My CVs (${documents.length})`}</span>
              </button>
            )}

            <span className="hidden sm:block w-px h-5 bg-slate-200 dark:bg-slate-800 mx-0.5" />

            <button
              type="button"
              data-testid="btn-download-cv-pdf"
              disabled={downloadingPdf}
              onClick={() => void handleDownloadPdf()}
              className={
                isGuestMode
                  ? 'min-h-[34px] px-3.5 py-1.5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer'
                  : 'min-h-[34px] px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer'
              }
            >
              <Download className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>
                {downloadingPdf
                  ? isVi
                    ? 'Đang xuất...'
                    : 'Exporting...'
                  : isGuestMode
                  ? isVi
                    ? 'Tải PDF miễn phí'
                    : 'Download Free PDF'
                  : isVi
                  ? 'Tải PDF'
                  : 'PDF'}
              </span>
            </button>

            <button
              type="button"
              data-testid="btn-save-cv-document"
              disabled={saving}
              onClick={() => void handleSave()}
              title={
                isGuestMode
                  ? isVi
                    ? 'Bản nháp được tự lưu tạm trên trình duyệt — đăng nhập để đồng bộ lên tài khoản'
                    : 'Draft auto-saved locally — sign in to sync to your account'
                  : isVi
                  ? 'Lưu CV vào tài khoản (Ctrl+S)'
                  : 'Save CV to your account (Ctrl+S)'
              }
              className={
                isGuestMode
                  ? 'min-h-[34px] px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer'
                  : 'min-h-[34px] px-4 py-1.5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium inline-flex items-center gap-1.5 transition-colors active:scale-[0.98] cursor-pointer'
              }
            >
              <Save className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>
                {saving
                  ? isVi
                    ? 'Đang lưu...'
                    : 'Saving...'
                  : isGuestMode
                  ? isVi
                    ? 'Lưu trực tuyến'
                    : 'Save online'
                  : isVi
                  ? 'Lưu CV'
                  : 'Save CV'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Studio Workspace */}
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 pt-3 sm:pt-4 space-y-3 print:max-w-none print:p-0 print:m-0 print:space-y-0">
        {error && (
          <div className="print:hidden">
            <ErrorBox message={error} />
          </div>
        )}

        {!isAuthenticated && !guestBannerDismissed && (
          <div className="print:hidden px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="leading-snug">
              {isVi
                ? 'Sửa trực tiếp trên CV và tải PDF miễn phí. Mọi thay đổi được tự lưu tạm trên trình duyệt này.'
                : 'Edit directly on the sheet and download PDF for free. Your edits auto-save locally in this browser.'}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleSave()}
                className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                {isVi ? 'Đăng nhập để lưu' : 'Sign in to save'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setGuestBannerDismissed(true)}
                aria-label={isVi ? 'Ẩn thông báo' : 'Dismiss notice'}
                className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Mobile & Tablet View Switcher (CV Canvas default!) */}
        <div className="print:hidden lg:hidden flex gap-1 rounded-xl bg-white dark:bg-[#1C1B19] p-1 border border-slate-200/90 dark:border-slate-800 shadow-soft-xs">
          <button
            type="button"
            onClick={() => setMobileView('cv')}
            className={`flex-1 py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              mobileView === 'cv'
                ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] shadow-soft-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <PenLine className="w-3.5 h-3.5 stroke-[1.6]" />
            {isVi ? 'Chỉnh sửa trên CV' : 'Edit CV Directly'}
          </button>
          <button
            type="button"
            onClick={() => setMobileView('tools')}
            className={`flex-1 py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              mobileView === 'tools'
                ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] shadow-soft-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Palette className="w-3.5 h-3.5 stroke-[1.6]" />
            {isVi ? 'Thiết kế & Sắp xếp' : 'Design & Order'}
          </button>
        </div>

        {/* Left: Compact Design & Section Order Sidebar | Right: Expansive WYSIWYG A4 CV Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:block">
          {/* LEFT SIDEBAR: Design, Typography, Colors, Spacing & Section Ordering */}
          <aside
            className={`print:hidden lg:col-span-4 xl:col-span-4 lg:sticky lg:top-[132px] space-y-3 ${
              mobileView === 'cv' ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* 3 Clean Inspector Tabs */}
            <div
              className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#ECEAE3] dark:bg-[#171614] border border-slate-200/80 dark:border-slate-800"
              role="tablist"
              aria-label={isVi ? 'Công cụ thiết kế CV' : 'CV Design Inspector'}
            >
              {[
                { key: 'design' as const, icon: Palette, label: isVi ? 'Thiết kế' : 'Design' },
                { key: 'sections' as const, icon: ListOrdered, label: isVi ? 'Sắp xếp mục' : 'Sections' },
                { key: 'quickstart' as const, icon: Wand2, label: isVi ? 'Tạo mới' : 'Start' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={leftTab === t.key}
                  data-testid={`studio-tab-${t.key}`}
                  onClick={() => setLeftTab(t.key)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    leftTab === t.key
                      ? 'bg-white dark:bg-[#262522] text-emerald-700 dark:text-emerald-300 shadow-soft-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <t.icon className="w-3.5 h-3.5 shrink-0 stroke-[1.5]" />
                  <span className="truncate">{t.label}</span>
                </button>
              ))}
            </div>

            {/* TAB 1 (DEFAULT): DESIGN, FONT, SIZE, SPACING, COLOR & LAYOUT */}
            {leftTab === 'design' && (
              <div className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 space-y-4 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] lg:max-h-[calc(100vh-195px)] lg:overflow-y-auto custom-scrollbar">
                {/* Typography: Font Family + Font Size + Line Spacing */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                    <Type className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isVi ? 'Phông chữ & Cỡ chữ' : 'Typography & Sizing'}</span>
                  </div>

                  {/* Font Family */}
                  <select
                    id="cv-font-select"
                    data-testid="cv-font-select"
                    aria-label={isVi ? 'Phông chữ' : 'Font Family'}
                    value={fontFamily}
                    onChange={(e) => commitChange((prev) => ({ ...prev, fontFamily: e.target.value as CvFontKey }))}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-base sm:text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.key} value={f.key}>
                        {isVi ? f.labelVi : f.labelEn}
                      </option>
                    ))}
                  </select>

                  {/* Font Size + Line Spacing side-by-side */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {isVi ? 'Cỡ chữ' : 'Font size'}
                      </span>
                      <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                        {FONT_SIZE_OPTIONS.map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            data-testid={`cv-fontsize-${opt.key}`}
                            onClick={() => setFontSize(opt.key)}
                            className={`py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                              styleCfg.fontSize === opt.key
                                ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-soft-xs'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                            }`}
                          >
                            {isVi ? opt.labelVi : opt.labelEn}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {isVi ? 'Giãn dòng' : 'Line spacing'}
                      </span>
                      <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                        {LINE_SPACING_OPTIONS.map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            data-testid={`cv-spacing-${opt.key}`}
                            onClick={() => setLineSpacing(opt.key)}
                            className={`py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                              styleCfg.lineSpacing === opt.key
                                ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-soft-xs'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                            }`}
                          >
                            {isVi ? opt.labelVi : opt.labelEn}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Color Palette + Custom Picker */}
                <div className="space-y-2.5 pt-3.5 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-100">
                      {isVi ? 'Màu chủ đạo' : 'Accent Color'}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{activeAccentName}</span>
                  </div>
                  <div className="grid grid-cols-5 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-2 justify-items-center">
                    {ACCENT_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        data-testid={`cv-color-${c.hex.slice(1)}`}
                        onClick={() => commitChange((prev) => ({ ...prev, accentColor: c.hex }))}
                        title={isVi ? c.nameVi : c.nameEn}
                        aria-label={isVi ? `Chọn màu ${c.nameVi}` : `Select ${c.nameEn} accent`}
                        aria-pressed={accentColor.toUpperCase() === c.hex.toUpperCase()}
                        className={`w-7 h-7 rounded-full border border-black/15 dark:border-white/30 transition-transform cursor-pointer ${
                          accentColor.toUpperCase() === c.hex.toUpperCase()
                            ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-[#F2EFE9] dark:ring-offset-[#1C1B19]'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                    <label
                      title={isVi ? 'Chọn màu tùy chỉnh' : 'Custom hex color'}
                      aria-label={isVi ? 'Chọn màu tùy chỉnh' : 'Custom hex color'}
                      className="w-7 h-7 rounded-full border border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center cursor-pointer overflow-hidden relative hover:border-emerald-600"
                    >
                      <Palette className="w-3.5 h-3.5 text-slate-500" />
                      <input
                        type="color"
                        aria-label={isVi ? 'Mã màu tùy chỉnh' : 'Custom color hex'}
                        value={accentColor}
                        onChange={(e) => commitChange((prev) => ({ ...prev, accentColor: e.target.value }), 'color-picker')}
                        className="opacity-0 absolute inset-0 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                {/* Single Canonical Layout Selector (eliminates duplicate cards + dropdown) */}
                <div className="space-y-2 pt-3.5 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="cv-layout-select" className="text-xs font-medium text-slate-800 dark:text-slate-100">
                      {isVi ? 'Bố cục CV' : 'Resume layout'}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowTemplates(true)}
                      className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {isVi ? 'Xem kho mẫu →' : 'Browse templates →'}
                    </button>
                  </div>
                  <select
                    id="cv-layout-select"
                    data-testid="cv-layout-select"
                    value={templateKey}
                    onChange={(e) => commitChange((prev) => ({ ...prev, templateKey: e.target.value as CvLayoutKey }))}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-base sm:text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    {LAYOUT_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {isVi ? opt.labelVi : opt.labelEn}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                    {isVi ? activeLayoutMeta.descVi : activeLayoutMeta.descEn}
                  </p>
                </div>

                {/* CV Language + Avatar toggle */}
                <div className="space-y-3 pt-3.5 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-100">
                      {isVi ? 'Ngôn ngữ CV' : 'CV Language'}
                    </span>
                    <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200/80 dark:border-slate-700">
                      {(['vi', 'en'] as const).map((l) => (
                        <button
                          key={l}
                          type="button"
                          data-testid={`cv-lang-${l}`}
                          onClick={() => commitChange((prev) => ({ ...prev, cvLanguage: l }))}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                            cvLanguage === l
                              ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513]'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          {l === 'vi' ? 'Tiếng Việt' : 'English'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                    <span>{isVi ? 'Hiển thị ảnh đại diện trên CV' : 'Show profile photo on CV'}</span>
                    <input
                      type="checkbox"
                      checked={content.sections.showAvatar}
                      onChange={(e) =>
                        updateContent((prev) => ({
                          ...prev,
                          sections: { ...prev.sections, showAvatar: e.target.checked },
                        }))
                      }
                      className="accent-emerald-600 w-4 h-4"
                    />
                  </label>
                </div>

                {/* Compact ATS Score Strip at bottom of Design Panel */}
                <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setLeftTab('sections')}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 stroke-[1.5]" />
                      {isViewingSample
                        ? isVi
                          ? 'Độ đầy đủ bố cục (mẫu)'
                          : 'Template structure score'
                        : isVi
                        ? 'Điểm hoàn thiện CV (ATS)'
                        : 'ATS readiness'}
                    </span>
                    <span
                      data-testid="cv-readiness-score"
                      className={`font-semibold tabular-nums ${
                        readiness.score >= 80
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : readiness.score >= 55
                          ? 'text-teal-700 dark:text-teal-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {readiness.score}% →
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: REORDER & TOGGLE CV SECTIONS + ATS CHECKLIST */}
            {leftTab === 'sections' && (
              <div className="space-y-3 lg:max-h-[calc(100vh-195px)] lg:overflow-y-auto custom-scrollbar pr-0.5">
                <div className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]">
                  <div className="px-4 py-3.5 flex items-center justify-between gap-2 border-b border-slate-200/75 dark:border-slate-800">
                    <div>
                      <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                        {isVi ? 'Thứ tự & Bật/Tắt các mục CV' : 'Reorder & Toggle Sections'}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {isVi ? 'Bấm mũi tên để đổi vị trí hiển thị trên CV & file PDF.' : 'Use arrows to reorder sections on both CV & PDF.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateContent((prev) => ({ ...prev, sectionOrder: [...DEFAULT_SECTION_ORDER] }))}
                      title={isVi ? 'Khôi phục thứ tự mặc định' : 'Reset default order'}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="divide-y divide-slate-200/70 dark:divide-slate-800/90">
                    {sectionOrder.map((key, idx) => {
                      const meta = SECTION_META[key];
                      const Icon = meta.icon;
                      const isVis = content.sections[meta.visKey];
                      const count = getSectionCount(key);
                      return (
                        <div
                          key={key}
                          data-testid={`sidebar-section-row-${key}`}
                          className={`flex items-center justify-between gap-2 px-4 py-2.5 transition-colors ${
                            isVis
                              ? 'hover:bg-[#FAF9F5] dark:hover:bg-[#23221F]'
                              : 'bg-[#FAF9F5]/70 dark:bg-[#161513]/70 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <Icon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[1.6]" />
                            <span className={`text-xs font-medium truncate ${isVis ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400 line-through'}`}>
                              {isVi ? meta.labelVi : meta.labelEn}
                            </span>
                            {typeof count === 'number' && (
                              <span className="text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                {count}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              data-testid={`sidebar-move-up-${key}`}
                              disabled={idx === 0}
                              onClick={() => moveOrderSection(idx, -1)}
                              aria-label={`Move ${key} up`}
                              className="p-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              data-testid={`sidebar-move-down-${key}`}
                              disabled={idx === sectionOrder.length - 1}
                              onClick={() => moveOrderSection(idx, 1)}
                              aria-label={`Move ${key} down`}
                              className="p-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              data-testid={`sidebar-toggle-${key}`}
                              onClick={() =>
                                updateContent((prev) => ({
                                  ...prev,
                                  sections: { ...prev.sections, [meta.visKey]: !prev.sections[meta.visKey] },
                                }))
                              }
                              title={isVis ? (isVi ? 'Ẩn mục này' : 'Hide section') : (isVi ? 'Hiện mục này' : 'Show section')}
                              className={`p-1 rounded-md cursor-pointer transition-colors ${
                                isVis
                                  ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                                  : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              {isVis ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {isAuthenticated && isCandidate && content.skills.length > 0 && (
                    <div className="p-3.5 border-t border-slate-200/75 dark:border-slate-800 bg-[#FAF9F5]/70 dark:bg-[#161513]/70">
                      <button
                        type="button"
                        disabled={syncingSkills}
                        onClick={() => void handleSyncSkillsToProfile()}
                        className="w-full py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 cursor-pointer transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {syncingSkills
                          ? isVi
                            ? 'Đang đồng bộ...'
                            : 'Syncing...'
                          : isVi
                          ? 'Đồng bộ kỹ năng lên Hồ sơ'
                          : 'Sync skills to Profile'}
                      </button>
                    </div>
                  )}
                </div>

                {/* ATS Readiness Breakdown */}
                <div className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 p-4 space-y-2.5 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 stroke-[1.5]" />
                      {isVi ? 'Kiểm tra độ đầy đủ CV (chuẩn lọc hồ sơ ATS)' : 'ATS Resume Readiness Checklist'}
                    </span>
                    <span className="text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {readiness.score}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
                      style={{ width: `${readiness.score}%` }}
                    />
                  </div>
                  <div className="space-y-1.5 pt-1">
                    {readiness.checks.map((c) => (
                      <div
                        key={c.key}
                        className={`flex items-center gap-2 text-[11px] ${
                          c.passed ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${c.passed ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-700'}`} />
                        <span>{isVi ? c.labelVi : c.labelEn}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: QUICK START, IMPORT PDF & EXPORT OPTIONS */}
            {leftTab === 'quickstart' && (
              <div className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]">
                <div className="px-4 py-3.5 border-b border-slate-200/75 dark:border-slate-800">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-[#F2EFE9]">
                    {isVi ? 'Bắt đầu tạo CV mới' : 'Start a new resume'}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {isVi
                      ? 'Chọn mẫu có sẵn, nhập PDF bằng AI hoặc tạo mới từ trang trắng.'
                      : 'Choose a template, import a PDF with AI, or start blank.'}
                  </p>
                </div>

                <div className="divide-y divide-slate-200/70 dark:divide-slate-800/90">
                  <button
                    type="button"
                    onClick={() => setShowTemplates(true)}
                    className="w-full px-4 py-3 hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] text-left flex items-start gap-3 transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#EDF6F2] dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <LayoutTemplate className="w-4 h-4 stroke-[1.6]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 dark:text-[#F2EFE9]">
                        {isVi ? `Chọn từ ${templates.length} mẫu VI & EN` : `Browse ${templates.length} VI & EN Templates`}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {isVi ? 'Có sẵn nội dung gợi ý theo nhiều ngành nghề.' : 'Pre-filled industry samples ready to edit.'}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isAuthenticated) {
                        toast(isVi ? 'Vui lòng đăng nhập để dùng AI bóc tách file PDF.' : 'Please sign in to use AI PDF Import.');
                        navigate(`/login?next=${encodeURIComponent('/cv-builder')}`);
                        return;
                      }
                      setShowPdfImport(true);
                    }}
                    className="w-full px-4 py-3 hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] text-left flex items-start gap-3 transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#EDF6F2] dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Upload className="w-4 h-4 stroke-[1.6]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 dark:text-[#F2EFE9]">
                        {isVi ? 'Nhập CV từ PDF / DOCX bằng AI' : 'Import PDF / DOCX Resume with AI'}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {isVi ? 'Tự động bóc tách nội dung file đổ vào mẫu CV.' : 'Auto-extract file sections into editable layout.'}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid="btn-start-blank-cv"
                    onClick={() => void handleStartBlank(false)}
                    className="w-full px-4 py-3 hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] text-left flex items-start gap-3 transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                      <FilePlus2 className="w-4 h-4 stroke-[1.6]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 dark:text-[#F2EFE9]">
                        {isVi ? 'Tạo trắng từ đầu' : 'Start from Blank Slate'}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {isVi ? 'Bắt đầu từ trang A4 sạch, tự nhập thông tin của bạn.' : 'Begin with a clean A4 layout and write from scratch.'}
                      </p>
                    </div>
                  </button>

                  {isAuthenticated && isCandidate && (
                    <button
                      type="button"
                      data-testid="btn-prefill-from-profile"
                      onClick={() => void handleStartBlank(true)}
                      className="w-full px-4 py-3 hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] text-left flex items-start gap-3 transition-colors cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-lg bg-[#EDF6F2] dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                        <UserCheck className="w-4 h-4 stroke-[1.6]" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-900 dark:text-[#F2EFE9]">
                          {isVi ? 'Điền tự động từ Hồ sơ' : 'Prefill from Profile'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {isVi ? 'Tự động nạp kinh nghiệm, học vấn và kỹ năng từ tài khoản.' : 'Pull experience, education, and skills from your profile.'}
                        </p>
                      </div>
                    </button>
                  )}
                </div>

                {/* Default CV + Print + Copy ATS Text */}
                <div className="p-4 space-y-2.5 border-t border-slate-200/75 dark:border-slate-800 bg-[#FAF9F5]/75 dark:bg-[#161513]/75">
                  {isAuthenticated && isCandidate && (
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer pb-1">
                      <input
                        type="checkbox"
                        checked={setAsDefault}
                        onChange={(e) => {
                          setSetAsDefault(e.target.checked);
                          setDirty(true);
                        }}
                        className="accent-emerald-600 cursor-pointer"
                      />
                      <Star className={`w-3.5 h-3.5 ${setAsDefault ? 'text-emerald-600 fill-emerald-600 dark:text-emerald-400 dark:fill-emerald-400' : 'text-slate-400'}`} />
                      <span>{isVi ? 'Đặt làm CV mặc định ứng tuyển' : 'Set as default CV'}</span>
                    </label>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="py-2 px-3 rounded-lg bg-white dark:bg-[#1C1B19] border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      {isVi ? 'In bản A4' : 'Print A4'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyPlainText()}
                      className="py-2 px-3 rounded-lg bg-white dark:bg-[#1C1B19] border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedText ? (isVi ? 'Đã chép' : 'Copied') : isVi ? 'Chép nội dung' : 'Copy Text'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </aside>

          {/* RIGHT MAIN CANVAS: DIRECT INLINE-EDITABLE WYSIWYG A4 CV */}
          <section
            aria-label={isVi ? 'Khung soạn thảo CV trực tiếp' : 'Live CV Editor Canvas'}
            className={`lg:col-span-8 xl:col-span-8 space-y-2.5 print:!block print:w-full print:space-y-0 ${
              mobileView === 'tools' ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* Helpful Canvas Top Bar */}
            <div className="print:hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
              <span className="font-normal text-slate-600 dark:text-slate-400 inline-flex items-center gap-1.5">
                <PenLine className="w-3.5 h-3.5 text-emerald-600 shrink-0 stroke-[1.5]" />
                {isVi
                  ? 'Chạm hoặc nhấp trực tiếp vào chữ trên CV để sửa · Chọn mục để sắp xếp ↑ ↓ hoặc thêm mới'
                  : 'Tap or click any text on the sheet to edit · Select a section to reorder ↑ ↓ or add items'}
              </span>
              <div className="flex items-center gap-1">
                {autoFitZoom < 100 && zoom !== autoFitZoom && (
                  <button
                    type="button"
                    onClick={() => {
                      setManualZoomOverride(false);
                      setZoom(autoFitZoom);
                    }}
                    className="px-2 min-h-[28px] rounded-md text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                  >
                    {isVi ? 'Vừa khung' : 'Fit'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setManualZoomOverride(true);
                    setZoom((z) => Math.max(40, z - 10));
                  }}
                  className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                  aria-label={isVi ? 'Thu nhỏ trang CV' : 'Zoom out CV'}
                >
                  <ZoomOut className="w-3.5 h-3.5 stroke-[1.5]" />
                </button>
                <span
                  data-testid="cv-zoom-indicator"
                  className="text-xs font-medium tabular-nums text-slate-700 dark:text-slate-300 w-10 text-center"
                >
                  {zoom}%
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setManualZoomOverride(true);
                    setZoom((z) => Math.min(115, z + 10));
                  }}
                  className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                  aria-label={isVi ? 'Phóng to trang CV' : 'Zoom in CV'}
                >
                  <ZoomIn className="w-3.5 h-3.5 stroke-[1.5]" />
                </button>
              </div>
            </div>

            {/* Interactive WYSIWYG A4 Paper (Auto-fits mobile 390px cleanly without clipping!) */}
            <div
              ref={canvasWrapRef}
              className={`${zoom <= autoFitZoom ? 'overflow-x-clip' : 'overflow-x-auto'} pb-6 print:overflow-visible print:p-0`}
            >
              {zoom < 100 ? (
                <div
                  className="mx-auto overflow-hidden rounded-xl print:!w-full print:!h-auto print:overflow-visible"
                  style={{
                    width: `${Math.round(SHEET_BASE_WIDTH * scale)}px`,
                    height: `${Math.max(420, Math.round(sheetHeight * scale))}px`,
                  }}
                >
                  <div
                    ref={sheetMeasureRef}
                    className="origin-top-left print:!transform-none print:!w-full"
                    style={{
                      width: `${SHEET_BASE_WIDTH}px`,
                      transform: `scale(${scale})`,
                    }}
                  >
                    <CvA4Preview
                      id="cv-a4-print-sheet"
                      content={content}
                      layout={templateKey}
                      accentColor={accentColor}
                      fontFamily={fontFamily}
                      cvLanguage={cvLanguage}
                      editable
                      onChange={updateContent}
                      activeSection={activeSection}
                      onSelectSection={setActiveSection}
                    />
                  </div>
                </div>
              ) : (
                <div
                  ref={sheetMeasureRef}
                  className="mx-auto transition-transform origin-top print:!transform-none print:!w-full print:!max-w-none print:!mx-0"
                  style={{
                    maxWidth: '816px',
                    transform: zoom === 100 ? undefined : `scale(${scale})`,
                  }}
                >
                  <CvA4Preview
                    id="cv-a4-print-sheet"
                    content={content}
                    layout={templateKey}
                    accentColor={accentColor}
                    fontFamily={fontFamily}
                    cvLanguage={cvLanguage}
                    editable
                    onChange={updateContent}
                    activeSection={activeSection}
                    onSelectSection={setActiveSection}
                  />
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Modals */}
      {showTemplates && (
        <CvTemplateGalleryModal
          templates={templates}
          onClose={() => setShowTemplates(false)}
          onApplyWithSample={handleApplyTemplateWithSample}
          onApplyLayoutOnly={handleApplyTemplateLayoutOnly}
        />
      )}

      {showPdfImport && (
        <CvPdfImportModal
          existingCvs={uploadedCvs}
          onClose={() => setShowPdfImport(false)}
          onImported={handlePdfImported}
        />
      )}

      {showMyDocs && (
        <CvMyDocumentsModal
          documents={documents}
          currentDocId={docId}
          busy={docBusy}
          onClose={() => setShowMyDocs(false)}
          onSelect={(doc) => {
            clearGuestDraft();
            setHasGuestDraft(false);
            loadIntoEditor(doc);
            setShowMyDocs(false);
            navigateWithoutReload(`/cv-builder/${doc.id}`);
          }}
          onCreateNew={() => {
            setShowMyDocs(false);
            clearGuestDraft();
            setHasGuestDraft(false);
            void handleStartBlank(false);
          }}
          onDuplicate={(doc) => void handleDuplicateDoc(doc)}
          onDownloadPdf={async (doc) => {
            try {
              await cvBuilderApi.downloadDocumentPdf(doc.id, doc.title);
            } catch (err) {
              toast(
                (err as Error).message || (isVi ? 'Không thể tải PDF. Vui lòng thử lại.' : 'Failed to download PDF.'),
                'error'
              );
            }
          }}
          onDelete={(doc) => setPendingDeleteDoc(doc)}
        />
      )}

      <ConfirmDialog
        open={Boolean(pendingDeleteDoc)}
        title={isVi ? 'Xóa bản CV này?' : 'Delete this CV?'}
        message={
          pendingDeleteDoc
            ? isVi
              ? `Bạn có chắc chắn muốn xóa vĩnh viễn CV "${pendingDeleteDoc.title}" cùng tệp PDF đi kèm?`
              : `Are you sure you want to permanently delete "${pendingDeleteDoc.title}" and its synced PDF file?`
            : ''
        }
        confirmLabel={isVi ? 'Xóa CV' : 'Delete CV'}
        danger
        busy={docBusy}
        onConfirm={confirmDeleteDoc}
        onCancel={() => setPendingDeleteDoc(null)}
      />
    </div>
  );
};
