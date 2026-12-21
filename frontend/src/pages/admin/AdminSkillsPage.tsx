import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Edit3,
  Plus,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { adminApi } from '../../lib/api';
import type { AdminSkill, SaveSkillInput } from '../../lib/types';
import { EmptyState, ErrorBox, PageLoader } from '../../components/ui/primitives';
import { usePageTitle } from '../../lib/usePageTitle';
import { AdminHeader } from './AdminHeader';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  AdminMetricStrip,
  AdminModal,
  AdminPaginationBar,
  AdminStatusBadge,
  AdminToastBanner,
  adminBtnPrimary,
  adminBtnSecondary,
  adminInputCls,
  adminPageCls,
  adminRowBtn,
  adminRowBtnAccent,
  adminRowBtnWarn,
  adminSelectCls,
  adminSurfaceCls,
  adminTableHeadCls,
  adminTextareaCls,
  useClientPagination,
} from './adminShared';

const SKILL_CATEGORIES = [
  { code: 'PROGRAMMING_LANGUAGE', shortVi: 'Ngôn ngữ lập trình', shortEn: 'Programming Language' },
  { code: 'FRAMEWORK', shortVi: 'Framework / Thư viện', shortEn: 'Framework / Library' },
  { code: 'DATABASE', shortVi: 'Cơ sở dữ liệu', shortEn: 'Database' },
  { code: 'CLOUD_DEVOPS', shortVi: 'Cloud & DevOps', shortEn: 'Cloud & DevOps' },
  { code: 'TESTING', shortVi: 'Kiểm thử phần mềm', shortEn: 'Software Testing' },
  { code: 'METHODOLOGY', shortVi: 'Phương pháp luận', shortEn: 'Methodology' },
  { code: 'SOFT_SKILL', shortVi: 'Kỹ năng mềm', shortEn: 'Soft Skill' },
  { code: 'OTHER', shortVi: 'Chuyên môn khác', shortEn: 'Domain & Other' },
];

function previewSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/--+/g, '-');
}

export const AdminSkillsPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Từ điển Kỹ năng Chuẩn AI' : 'Master AI Skill Taxonomy');

  const [allSkills, setAllSkills] = useState<AdminSkill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters & Sorting
  const [keyword, setKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [activeStatusFilter, setActiveStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [sortBy, setSortBy] = useState<'NAME' | 'DEMAND' | 'SUPPLY'>('NAME');

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<AdminSkill | null>(null);
  const [form, setForm] = useState<SaveSkillInput>({
    name: '',
    category: 'FRAMEWORK',
    description: '',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    },
    []
  );

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4000);
  };

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getSkills();
      setAllSkills(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of allSkills) {
      map[s.category] = (map[s.category] || 0) + 1;
    }
    return map;
  }, [allSkills]);

  const stats = useMemo(() => {
    const total = allSkills.length;
    const active = allSkills.filter((s) => s.isActive).length;
    const inactive = total - active;
    const totalJobLinks = allSkills.reduce((sum, s) => sum + (s.jobCount || 0), 0);
    const totalCandidateLinks = allSkills.reduce((sum, s) => sum + (s.candidateCount || 0), 0);
    return { total, active, inactive, totalJobLinks, totalCandidateLinks };
  }, [allSkills]);

  const filteredAndSortedSkills = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return allSkills
      .filter((s) => {
        if (categoryFilter !== 'ALL' && s.category !== categoryFilter) return false;
        if (activeStatusFilter === 'ACTIVE' && !s.isActive) return false;
        if (activeStatusFilter === 'INACTIVE' && s.isActive) return false;
        if (!q) return true;
        return (
          s.name?.toLowerCase().includes(q) ||
          s.slug?.toLowerCase().includes(q) ||
          s.description?.toLowerCase().includes(q) ||
          s.category?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'DEMAND') return b.jobCount - a.jobCount || a.name.localeCompare(b.name);
        if (sortBy === 'SUPPLY') return b.candidateCount - a.candidateCount || a.name.localeCompare(b.name);
        return a.name.localeCompare(b.name);
      });
  }, [allSkills, keyword, categoryFilter, activeStatusFilter, sortBy]);

  const pagination = useClientPagination(filteredAndSortedSkills, 15);
  const hasFilters =
    keyword.trim() !== '' || categoryFilter !== 'ALL' || activeStatusFilter !== 'ALL' || sortBy !== 'NAME';

  const resetFilters = () => {
    setKeyword('');
    setCategoryFilter('ALL');
    setActiveStatusFilter('ALL');
    setSortBy('NAME');
    pagination.resetPage();
  };

  const openCreateModal = () => {
    setEditingSkill(null);
    setModalError(null);
    setForm({
      name: '',
      category: 'FRAMEWORK',
      description: '',
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (sk: AdminSkill) => {
    setEditingSkill(sk);
    setModalError(null);
    setForm({
      name: sk.name,
      category: sk.category,
      description: sk.description || '',
      isActive: sk.isActive,
    });
    setModalOpen(true);
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setModalError(null);
    try {
      if (editingSkill) {
        const updated = await adminApi.updateSkill(editingSkill.id, form);
        setAllSkills((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        showToast(
          isVi
            ? `Đã cập nhật kỹ năng "${updated.name}" thành công`
            : `Updated skill "${updated.name}" successfully`
        );
      } else {
        const created = await adminApi.createSkill(form);
        setAllSkills((prev) => [created, ...prev]);
        showToast(
          isVi
            ? `Đã thêm kỹ năng mới "${created.name}" vào từ điển chuẩn AI`
            : `Added new skill "${created.name}" to the AI Skill Taxonomy`
        );
      }
      setModalOpen(false);
    } catch (err) {
      setModalError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSkill = async (sk: AdminSkill) => {
    setTogglingId(sk.id);
    try {
      const toggled = await adminApi.toggleSkill(sk.id);
      setAllSkills((prev) => prev.map((s) => (s.id === toggled.id ? toggled : s)));
      showToast(
        isVi
          ? `Đã ${toggled.isActive ? 'kích hoạt' : 'tạm ẩn'} kỹ năng "${toggled.name}"`
          : `${toggled.isActive ? 'Activated' : 'Deactivated'} skill "${toggled.name}"`
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setTogglingId(null);
    }
  };

  const getCategoryDisplay = (catCode: string) => {
    const found = SKILL_CATEGORIES.find((c) => c.code === catCode);
    if (!found) return catCode;
    return isVi ? found.shortVi : found.shortEn;
  };

  const computedSlug = form.name.trim() ? previewSlug(form.name.trim()) : editingSkill?.slug || '';

  return (
    <div className={adminPageCls} data-testid="admin-skills-page">
      <AdminHeader
        title={isVi ? 'Từ điển Kỹ năng Chuẩn AI' : 'Master AI Skill Taxonomy'}
        subtitle={
          isVi
            ? 'Chuẩn hóa danh mục kỹ năng phục vụ bóc tách CV (AI Resume Parser) và đối chiếu độ khớp ATS.'
            : 'Standardize the canonical skill ontology powering AI Resume Parsing and ATS Job-Candidate Matching.'
        }
        rightSlot={
          <>
            <button type="button" onClick={loadSkills} disabled={loading} className={adminBtnSecondary}>
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{isVi ? 'Làm mới' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              data-testid="btn-open-create-skill"
              className={adminBtnPrimary}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isVi ? 'Thêm kỹ năng' : 'Add skill'}</span>
            </button>
          </>
        }
      />

      {/* Unified 4-cell Metric Strip (restrained neutral/emerald tones — zero cyan/sky noise) */}
      <AdminMetricStrip
        items={[
          {
            key: 'total',
            label: isVi ? 'Tổng kỹ năng chuẩn' : 'Canonical skills',
            value: stats.total,
            meta: isVi ? 'Phân bổ trong 8 nhóm chuyên môn' : 'Across 8 technical categories',
            active: categoryFilter === 'ALL' && activeStatusFilter === 'ALL' && sortBy === 'NAME',
            onClick: resetFilters,
          },
          {
            key: 'active',
            label: isVi ? 'Đang kích hoạt AI' : 'Active in AI engine',
            value: stats.active,
            tone: 'emerald',
            meta:
              stats.inactive > 0
                ? isVi
                  ? `${stats.inactive} kỹ năng đang tạm ẩn`
                  : `${stats.inactive} inactive`
                : isVi
                ? '100% sẵn sàng cho CV & ATS'
                : '100% active for CV & ATS',
            active: activeStatusFilter === 'ACTIVE',
            onClick: () => {
              setActiveStatusFilter((prev) => (prev === 'ACTIVE' ? 'ALL' : 'ACTIVE'));
              pagination.resetPage();
            },
          },
          {
            key: 'demand',
            label: isVi ? 'Tổng cầu (Job Skills)' : 'Job demand links',
            value: stats.totalJobLinks,
            meta: isVi ? 'Nhấn để xếp theo cầu cao nhất' : 'Click to sort by highest demand',
            active: sortBy === 'DEMAND',
            onClick: () => {
              setSortBy((prev) => (prev === 'DEMAND' ? 'NAME' : 'DEMAND'));
              pagination.resetPage();
            },
          },
          {
            key: 'supply',
            label: isVi ? 'Tổng cung (Hồ sơ UV)' : 'Candidate supply',
            value: stats.totalCandidateLinks,
            meta: isVi ? 'Nhấn để xếp theo cung cao nhất' : 'Click to sort by highest supply',
            active: sortBy === 'SUPPLY',
            onClick: () => {
              setSortBy((prev) => (prev === 'SUPPLY' ? 'NAME' : 'SUPPLY'));
              pagination.resetPage();
            },
          },
        ]}
      />

      <AdminToastBanner message={toast} onDismiss={() => setToast(null)} testId="admin-skill-toast" />
      {error && <ErrorBox message={error} onRetry={loadSkills} />}

      {/* Unified Data Panel: Attached Filter Toolbar + Dense Enterprise Taxonomy Table + Pagination */}
      <div className={`${adminSurfaceCls} overflow-hidden`}>
        <div className="p-3.5 border-b border-slate-200/80 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  pagination.resetPage();
                }}
                aria-label={isVi ? 'Tìm kiếm kỹ năng' : 'Search skills'}
                placeholder={isVi ? 'Tìm theo tên kỹ năng, slug hoặc mô tả...' : 'Search by skill name, slug, or description...'}
                className={`${adminInputCls} pl-9 pr-8`}
                data-testid="admin-skill-search-input"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => {
                    setKeyword('');
                    pagination.resetPage();
                  }}
                  aria-label={isVi ? 'Xóa từ khóa' : 'Clear search'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="md:col-span-4">
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  pagination.resetPage();
                }}
                className={adminSelectCls}
                data-testid="admin-skill-category-filter"
                aria-label={isVi ? 'Lọc theo danh mục kỹ năng' : 'Filter by skill category'}
              >
                <option value="ALL">
                  {isVi ? `Tất cả 8 nhóm kỹ năng (${allSkills.length})` : `All 8 categories (${allSkills.length})`}
                </option>
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {isVi ? c.shortVi : c.shortEn} ({categoryCounts[c.code] || 0})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as 'NAME' | 'DEMAND' | 'SUPPLY');
                  pagination.resetPage();
                }}
                className={adminSelectCls}
                aria-label={isVi ? 'Sắp xếp kỹ năng' : 'Sort skills'}
              >
                <option value="NAME">{isVi ? 'Sắp xếp: Tên A–Z' : 'Sort: Name A–Z'}</option>
                <option value="DEMAND">{isVi ? 'Sắp xếp: Cầu cao nhất' : 'Sort: Highest demand'}</option>
                <option value="SUPPLY">{isVi ? 'Sắp xếp: Cung cao nhất' : 'Sort: Highest supply'}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800/90 p-0.5 rounded-lg border border-slate-200/70 dark:border-slate-700/70">
                {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setActiveStatusFilter(st);
                      pagination.resetPage();
                    }}
                    className={`h-7 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      activeStatusFilter === st
                        ? 'bg-white dark:bg-[#1C1B19] text-slate-900 dark:text-[#F2EFE9] shadow-soft-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {st === 'ALL'
                      ? isVi
                        ? 'Tất cả'
                        : 'All'
                      : st === 'ACTIVE'
                      ? isVi
                        ? 'Đang bật'
                        : 'Active'
                      : isVi
                      ? 'Tạm ẩn'
                      : 'Inactive'}
                  </button>
                ))}
              </div>

              <div className="hidden sm:flex items-center gap-3 text-[11.5px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  {isVi ? 'Cầu (JD)' : 'Demand (Jobs)'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                  {isVi ? 'Cung (Ứng viên)' : 'Supply (Candidates)'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">
                {isVi
                  ? `Khớp ${filteredAndSortedSkills.length} / ${allSkills.length} kỹ năng`
                  : `Matched ${filteredAndSortedSkills.length} of ${allSkills.length} skills`}
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isVi ? 'Đặt lại' : 'Reset'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* High-Density Enterprise Skill Taxonomy Table */}
        {loading && allSkills.length === 0 ? (
          <PageLoader />
        ) : filteredAndSortedSkills.length === 0 ? (
          <EmptyState
            flat
            title={isVi ? 'Không tìm thấy kỹ năng nào phù hợp' : 'No matching skills found'}
            description={
              isVi
                ? 'Thử đổi từ khóa tìm kiếm, danh mục hoặc nhấn Thêm kỹ năng.'
                : 'Try changing your search query, category filter, or add a new skill.'
            }
            action={
              hasFilters ? (
                <button type="button" onClick={resetFilters} className={adminBtnSecondary}>
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isVi ? 'Đặt lại bộ lọc' : 'Reset filters'}
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={adminTableHeadCls}>
                    <th className="py-2.5 px-4 font-medium whitespace-nowrap">
                      {isVi ? 'Kỹ năng & Slug' : 'Skill & slug'}
                    </th>
                    <th className="py-2.5 px-4 font-medium whitespace-nowrap">
                      {isVi ? 'Danh mục' : 'Category'}
                    </th>
                    <th className="py-2.5 px-4 font-medium whitespace-nowrap hidden xl:table-cell">
                      {isVi ? 'Mô tả' : 'Description'}
                    </th>
                    <th className="py-2.5 px-4 font-medium whitespace-nowrap w-48">
                      {isVi ? 'Cầu / Cung' : 'Demand / Supply'}
                    </th>
                    <th className="py-2.5 px-4 font-medium whitespace-nowrap">
                      {isVi ? 'Trạng thái' : 'Status'}
                    </th>
                    <th className="py-2.5 px-4 text-right font-medium whitespace-nowrap">
                      {isVi ? 'Thao tác' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                  {pagination.pageItems.map((sk) => {
                    const rawVol = (sk.jobCount || 0) + (sk.candidateCount || 0);
                    const demandPct = rawVol > 0 ? Math.round((sk.jobCount / rawVol) * 100) : 0;
                    const catLabel = getCategoryDisplay(sk.category);
                    return (
                      <tr
                        key={sk.id}
                        data-testid={`admin-skill-card-${sk.id}`}
                        className={`transition-colors ${
                          sk.isActive
                            ? 'hover:bg-[#FAF9F5] dark:hover:bg-[#23221F]'
                            : 'bg-slate-50/50 dark:bg-slate-900/30 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-slate-900 dark:text-[#F2EFE9] leading-snug">
                            {sk.name}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 truncate max-w-[190px]">
                            /{sk.slug}
                          </div>
                        </td>

                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/75 dark:border-slate-700">
                            {catLabel}
                          </span>
                        </td>

                        <td className="py-2.5 px-4 hidden xl:table-cell max-w-xs">
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {sk.description ||
                              (isVi
                                ? `Kỹ năng chuẩn hóa thuộc nhóm ${catLabel}`
                                : `Standardized ${catLabel} skill`)}
                          </p>
                        </td>

                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <div className="space-y-1 min-w-[145px]">
                            <div className="flex items-center justify-between text-xs tabular-nums">
                              <span className="text-slate-500 dark:text-slate-400">
                                {isVi ? 'Cầu' : 'Jobs'}{' '}
                                <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                                  {sk.jobCount}
                                </strong>
                              </span>
                              <span className="text-slate-500 dark:text-slate-400">
                                {isVi ? 'Cung' : 'Cand.'}{' '}
                                <strong className="font-semibold text-slate-800 dark:text-slate-200">
                                  {sk.candidateCount}
                                </strong>
                              </span>
                            </div>
                            <div
                              className={`w-full h-1.5 rounded-full overflow-hidden flex ${
                                rawVol > 0 ? 'bg-slate-200 dark:bg-slate-700' : 'bg-slate-100 dark:bg-slate-800'
                              }`}
                            >
                              {rawVol > 0 && (
                                <div
                                  className="h-full bg-emerald-600 dark:bg-emerald-400"
                                  style={{ width: `${demandPct}%` }}
                                />
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <AdminStatusBadge tone={sk.isActive ? 'emerald' : 'slate'}>
                            {sk.isActive ? (isVi ? 'Đang bật' : 'Active') : isVi ? 'Tạm ẩn' : 'Inactive'}
                          </AdminStatusBadge>
                        </td>

                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(sk)}
                              className={adminRowBtn}
                              title={isVi ? 'Chỉnh sửa kỹ năng' : 'Edit skill'}
                            >
                              <Edit3 className="w-3.5 h-3.5 shrink-0" />
                              <span>{isVi ? 'Sửa' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={togglingId === sk.id}
                              onClick={() => handleToggleSkill(sk)}
                              aria-label={
                                sk.isActive
                                  ? isVi
                                    ? `Tạm ẩn kỹ năng ${sk.name}`
                                    : `Deactivate ${sk.name}`
                                  : isVi
                                  ? `Kích hoạt kỹ năng ${sk.name}`
                                  : `Activate ${sk.name}`
                              }
                              className={sk.isActive ? adminRowBtnWarn : adminRowBtnAccent}
                              title={
                                sk.isActive
                                  ? isVi
                                    ? 'Tạm ẩn kỹ năng'
                                    : 'Deactivate skill'
                                  : isVi
                                  ? 'Kích hoạt kỹ năng'
                                  : 'Activate skill'
                              }
                            >
                              <Power className="w-3.5 h-3.5 shrink-0" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <AdminPaginationBar
              page={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onChange={pagination.setPage}
              itemLabelVi="kỹ năng"
              itemLabelEn="skills"
            />
          </>
        )}
      </div>

      {/* Create / Edit Skill Modal */}
      {modalOpen && (
        <AdminModal
          title={
            editingSkill
              ? isVi
                ? `Chỉnh sửa kỹ năng: ${editingSkill.name}`
                : `Edit skill: ${editingSkill.name}`
              : isVi
              ? 'Thêm kỹ năng mới vào từ điển AI'
              : 'Add new skill to AI taxonomy'
          }
          subtitle={
            editingSkill
              ? isVi
                ? `ID #${editingSkill.id} · ${editingSkill.jobCount} JD · ${editingSkill.candidateCount} ứng viên`
                : `ID #${editingSkill.id} · ${editingSkill.jobCount} jobs · ${editingSkill.candidateCount} candidates`
              : isVi
              ? 'Slug chuẩn hóa sẽ tự động sinh từ tên kỹ năng'
              : 'Normalized slug is automatically generated from the skill name'
          }
          icon={
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          }
          onClose={() => setModalOpen(false)}
          maxWidth="lg"
        >
          <form onSubmit={handleSaveSkill} className="space-y-4">
            {modalError && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                {isVi ? 'Tên kỹ năng chuẩn *' : 'Canonical skill name *'}
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={isVi ? 'VD: LangChain, Vector Database, Terraform...' : 'e.g. LangChain, Vector Database, Terraform...'}
                className={`${adminInputCls} mt-1.5`}
                data-testid="input-skill-name"
              />
              {computedSlug && (
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  Slug: <span className="text-emerald-700 dark:text-emerald-400">/{computedSlug}</span>
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                {isVi ? 'Danh mục phân loại *' : 'Category *'}
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={`${adminSelectCls} mt-1.5`}
                data-testid="select-skill-category"
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {isVi ? `${c.shortVi} (${c.code})` : `${c.shortEn} (${c.code})`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                {isVi ? 'Mô tả kỹ năng' : 'Skill description'}
              </label>
              <textarea
                rows={3}
                value={form.description || ''}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder={
                  isVi
                    ? 'Mô tả ngắn gọn ứng dụng của kỹ năng trong tuyển dụng và bóc tách CV...'
                    : 'Briefly describe how this skill is used in technical roles and CV parsing...'
                }
                className={`${adminTextareaCls} mt-1.5`}
                data-testid="input-skill-description"
              />
            </div>

            <label className="flex items-start gap-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive ?? true}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-emerald-600 cursor-pointer"
              />
              <div>
                <span className="text-[13px] font-medium text-slate-900 dark:text-[#F2EFE9] block">
                  {isVi ? 'Kích hoạt ngay trong AI Matching & CV Parser' : 'Active in AI Matching & CV Parser'}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {isVi
                    ? 'Bỏ chọn nếu muốn lưu nháp hoặc tạm ngừng gợi ý kỹ năng này.'
                    : 'Uncheck to hide this skill from suggestions and automated matching.'}
                </span>
              </div>
            </label>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
              <button type="button" onClick={() => setModalOpen(false)} className={adminBtnSecondary}>
                {isVi ? 'Hủy' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={saving || !form.name.trim()}
                data-testid="btn-submit-skill"
                className={adminBtnPrimary}
              >
                {saving
                  ? isVi
                    ? 'Đang lưu...'
                    : 'Saving...'
                  : editingSkill
                  ? isVi
                    ? 'Lưu thay đổi'
                    : 'Save changes'
                  : isVi
                  ? 'Tạo kỹ năng mới'
                  : 'Create skill'}
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
};
