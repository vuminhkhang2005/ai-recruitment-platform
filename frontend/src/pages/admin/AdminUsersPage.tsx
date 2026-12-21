import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Ban,
  Building2,
  CheckCircle2,
  Eye,
  KeyRound,
  Lock,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Unlock,
  X,
} from 'lucide-react';
import { adminApi, exportApi } from '../../lib/api';
import type { AdminUser } from '../../lib/types';
import { EmptyState, ErrorBox, PageLoader } from '../../components/ui/primitives';
import { ExportMenu } from '../../components/ui/ExportMenu';
import { Avatar } from '../../components/layout/Navbar';
import { usePageTitle } from '../../lib/usePageTitle';
import { useAuth } from '../../context/AuthContext';
import { AdminHeader } from './AdminHeader';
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
  adminRowBtnSolid,
  adminRowBtnWarn,
  adminSelectCls,
  adminSurfaceCls,
  adminTableHeadCls,
  formatAdminDateTime,
  useClientPagination,
  type AdminStatusTone,
} from './adminShared';
import { useLanguage } from '../../i18n/LanguageContext';

const PAGE_SIZE = 12;

export const AdminUsersPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Quản lý Người dùng & Phân quyền RBAC' : 'User Management & RBAC');
  const { user: currentAdmin } = useAuth();
  const [searchParams] = useSearchParams();

  // Keep full list so metric totals remain stable while filtering
  const [allUsers, setAllUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters (initialized from optional query string for deep-linking from Overview)
  const [keyword, setKeyword] = useState(() => searchParams.get('keyword') || '');
  const [roleFilter, setRoleFilter] = useState(() => searchParams.get('role') || 'ALL');
  const [statusFilter, setStatusFilter] = useState(() => searchParams.get('status') || 'ALL');

  // Role modal state
  const [editingRoleUser, setEditingRoleUser] = useState<AdminUser | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [savingAction, setSavingAction] = useState(false);

  // User Dossier & Status Governance modal state
  const [inspectingUser, setInspectingUser] = useState<AdminUser | null>(null);
  const [statusTarget, setStatusTarget] = useState<string>('ACTIVE');
  const [statusReason, setStatusReason] = useState<string>('');

  const allRoles = useMemo(
    () => [
      {
        code: 'ROLE_CANDIDATE',
        label: isVi ? 'Ứng viên (CANDIDATE)' : 'Candidate (CANDIDATE)',
        desc: isVi
          ? 'Tìm kiếm việc làm, tạo CV AI, ứng tuyển và theo dõi lịch phỏng vấn.'
          : 'Browse jobs, build AI resumes, submit applications, and track interviews.',
      },
      {
        code: 'ROLE_RECRUITER',
        label: isVi ? 'Nhà tuyển dụng (RECRUITER)' : 'Recruiter (RECRUITER)',
        desc: isVi
          ? 'Đăng tin tuyển dụng, quản lý Kanban ATS, đặt lịch phỏng vấn và săn nhân tài.'
          : 'Post jobs, manage ATS Kanban pipelines, schedule interviews, and source talent.',
      },
      {
        code: 'ROLE_HIRING_MANAGER',
        label: isVi ? 'Quản lý tuyển dụng (HIRING_MANAGER)' : 'Hiring Manager (HIRING_MANAGER)',
        desc: isVi
          ? 'Thẩm định hồ sơ chuyên môn, chấm điểm phỏng vấn và phê duyệt tuyển dụng.'
          : 'Evaluate technical candidates, submit interview scorecards, and approve hires.',
      },
      {
        code: 'ROLE_ADMIN',
        label: isVi ? 'Quản trị viên (ADMIN)' : 'Administrator (ADMIN)',
        desc: isVi
          ? 'Toàn quyền quản trị hệ thống, phân quyền RBAC, kiểm duyệt và truy vết Audit.'
          : 'Full system governance, RBAC permissions, moderation, and audit trail access.',
      },
    ],
    [isVi]
  );

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getUsers();
      setAllUsers(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return allUsers.filter((u) => {
      if (roleFilter !== 'ALL' && !u.roles.includes(roleFilter)) return false;
      if (statusFilter === 'RESTRICTED') {
        if (u.status !== 'SUSPENDED' && u.status !== 'BANNED') return false;
      } else if (statusFilter !== 'ALL' && u.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        u.fullName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q) ||
        u.companyName?.toLowerCase().includes(q) ||
        u.candidateHeadline?.toLowerCase().includes(q) ||
        String(u.id) === q.replace('#', '')
      );
    });
  }, [allUsers, keyword, roleFilter, statusFilter]);

  const pagination = useClientPagination(filteredUsers, PAGE_SIZE);

  const stats = useMemo(() => {
    const total = allUsers.length;
    const active = allUsers.filter((u) => u.status === 'ACTIVE').length;
    const restricted = allUsers.filter((u) => u.status === 'SUSPENDED' || u.status === 'BANNED').length;
    const candidates = allUsers.filter((u) => u.roles.includes('ROLE_CANDIDATE')).length;
    const recruiters = allUsers.filter(
      (u) => u.roles.includes('ROLE_RECRUITER') || u.roles.includes('ROLE_HIRING_MANAGER')
    ).length;
    const admins = allUsers.filter((u) => u.roles.includes('ROLE_ADMIN')).length;
    return { total, active, restricted, candidates, recruiters, admins };
  }, [allUsers]);

  const hasFilters = Boolean(keyword.trim() || roleFilter !== 'ALL' || statusFilter !== 'ALL');

  const resetFilters = () => {
    setKeyword('');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
    pagination.resetPage();
  };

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
    }, 4500);
  };

  const statusText = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return isVi ? 'Hoạt động' : 'Active';
      case 'SUSPENDED':
        return isVi ? 'Tạm khóa' : 'Suspended';
      case 'BANNED':
        return isVi ? 'Đã cấm' : 'Banned';
      case 'PENDING_VERIFY':
        return isVi ? 'Chờ xác thực' : 'Pending verify';
      default:
        return status;
    }
  };

  const statusTone = (status: string): AdminStatusTone => {
    if (status === 'ACTIVE') return 'emerald';
    if (status === 'SUSPENDED' || status === 'PENDING_VERIFY') return 'amber';
    if (status === 'BANNED') return 'rose';
    return 'slate';
  };

  const handleStatusChange = async (target: AdminUser, nextStatus: string, customReason?: string) => {
    setSavingAction(true);
    setError(null);
    const reasonText =
      customReason?.trim() ||
      (isVi
        ? `Cập nhật trạng thái sang ${statusText(nextStatus)} bởi Quản trị viên`
        : `Account status updated to ${nextStatus} by System Administrator`);
    try {
      const updated = await adminApi.updateUserStatus(target.id, nextStatus, reasonText);
      setAllUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      if (inspectingUser?.id === updated.id) {
        setInspectingUser(updated);
        setStatusTarget(updated.status);
        setStatusReason('');
      }
      showToast(
        isVi
          ? `Đã chuyển trạng thái tài khoản "${target.fullName}" sang ${statusText(nextStatus)}`
          : `Updated account status for "${target.fullName}" to ${statusText(nextStatus)}`
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSavingAction(false);
    }
  };

  const openInspectModal = (u: AdminUser) => {
    setInspectingUser(u);
    setStatusTarget(u.status);
    setStatusReason('');
  };

  const openRoleModal = (u: AdminUser) => {
    setEditingRoleUser(u);
    setSelectedRoles([...u.roles]);
  };

  const toggleRoleInModal = (roleCode: string) => {
    if (editingRoleUser && currentAdmin?.id === editingRoleUser.id && roleCode === 'ROLE_ADMIN') {
      return;
    }
    setSelectedRoles((prev) =>
      prev.includes(roleCode) ? prev.filter((r) => r !== roleCode) : [...prev, roleCode]
    );
  };

  const rolesUnchanged = useMemo(() => {
    if (!editingRoleUser) return true;
    const a = [...editingRoleUser.roles].sort().join(',');
    const b = [...selectedRoles].sort().join(',');
    return a === b;
  }, [editingRoleUser, selectedRoles]);

  const saveRoles = async () => {
    if (!editingRoleUser || selectedRoles.length === 0 || rolesUnchanged) return;
    setSavingAction(true);
    setError(null);
    try {
      const updated = await adminApi.updateUserRoles(editingRoleUser.id, selectedRoles);
      setAllUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      if (inspectingUser?.id === updated.id) {
        setInspectingUser(updated);
      }
      showToast(
        isVi
          ? `Đã cập nhật quyền RBAC cho "${editingRoleUser.fullName}"`
          : `Updated RBAC permissions for "${editingRoleUser.fullName}"`
      );
      setEditingRoleUser(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSavingAction(false);
    }
  };

  const roleDisplayName = (role: string) => {
    switch (role) {
      case 'ROLE_ADMIN':
        return isVi ? 'Quản trị' : 'Admin';
      case 'ROLE_RECRUITER':
        return isVi ? 'Tuyển dụng' : 'Recruiter';
      case 'ROLE_HIRING_MANAGER':
        return isVi ? 'Quản lý TD' : 'Hiring Mgr';
      case 'ROLE_CANDIDATE':
        return isVi ? 'Ứng viên' : 'Candidate';
      default:
        return role.replace('ROLE_', '');
    }
  };

  const roleChip = (role: string) => {
    const tone =
      role === 'ROLE_ADMIN'
        ? 'bg-emerald-50/90 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/70'
        : 'bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700';
    return (
      <span
        key={role}
        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11.5px] font-medium border whitespace-nowrap ${tone}`}
      >
        {roleDisplayName(role)}
      </span>
    );
  };

  const presetReasons = isVi
    ? [
        'Tài khoản đã xác minh hợp lệ',
        'Vi phạm quy chuẩn cộng đồng tuyển dụng',
        'Phát hiện hành vi spam tin nhắn / hồ sơ',
        'Yêu cầu tạm khóa bảo mật từ chủ tài khoản',
      ]
    : [
        'Account verified and in good standing',
        'Violation of platform recruitment guidelines',
        'Suspicious or spam activity detected',
        'Security hold requested by account owner',
      ];

  const renderUserOrg = (u: AdminUser) => {
    if (u.companyName) {
      return (
        <div
          className="flex items-center gap-1.5 text-[13px] text-slate-700 dark:text-slate-200 max-w-[140px] 2xl:max-w-[220px]"
          title={u.companyName}
        >
          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{u.companyName}</span>
        </div>
      );
    }
    if (u.candidateHeadline) {
      return (
        <span
          className="text-[13px] text-slate-600 dark:text-slate-300 truncate block max-w-[140px] 2xl:max-w-[230px]"
          title={u.candidateHeadline}
        >
          {u.candidateHeadline}
        </span>
      );
    }
    if (u.roles.includes('ROLE_ADMIN')) {
      return (
        <span className="text-[13px] text-slate-600 dark:text-slate-300 truncate block max-w-[140px] 2xl:max-w-[220px]">
          {isVi ? 'Quản trị hệ thống' : 'System Administrator'}
        </span>
      );
    }
    return <span className="text-xs text-slate-400">—</span>;
  };

  return (
    <div className={adminPageCls} data-testid="admin-users-page">
      <AdminHeader
        title={isVi ? 'Người dùng & Phân quyền RBAC' : 'Users & RBAC Permissions'}
        subtitle={
          isVi
            ? 'Tra cứu tài khoản, lọc vai trò hoặc trạng thái hoạt động, tạm khóa/mở khóa và cấp phát quyền truy cập.'
            : 'Search accounts, filter by role or status, suspend or reactivate access, and manage RBAC assignments.'
        }
        rightSlot={
          <>
            <ExportMenu
              testId="export-admin-users"
              onExportCsv={(l) =>
                exportApi.adminUsers(l, {
                  keyword: keyword.trim() || undefined,
                  role: roleFilter !== 'ALL' ? roleFilter : undefined,
                  status: statusFilter !== 'ALL' && statusFilter !== 'RESTRICTED' ? statusFilter : undefined,
                })
              }
            />
            <button type="button" onClick={loadUsers} disabled={loading} className={adminBtnPrimary}>
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{isVi ? 'Làm mới' : 'Refresh'}</span>
            </button>
          </>
        }
      />

      {/* Unified 4-cell Metric Strip (interactive quick filters) */}
      <AdminMetricStrip
        items={[
          {
            key: 'total',
            label: isVi ? 'Tổng tài khoản' : 'Total accounts',
            value: stats.total,
            meta: `${stats.admins} ${isVi ? 'quản trị viên' : 'system admins'}`,
            active: roleFilter === 'ALL' && statusFilter === 'ALL',
            onClick: resetFilters,
          },
          {
            key: 'active',
            label: isVi ? 'Đang hoạt động' : 'Active accounts',
            value: stats.active,
            meta: isVi ? 'Xác thực & bình thường' : 'Verified & operational',
            tone: 'emerald',
            active: statusFilter === 'ACTIVE',
            onClick: () => {
              setStatusFilter((s) => (s === 'ACTIVE' ? 'ALL' : 'ACTIVE'));
              pagination.resetPage();
            },
          },
          {
            key: 'split',
            label: isVi ? 'Ứng viên / NTD' : 'Candidates / Recruiters',
            value: (
              <span>
                {stats.candidates} <span className="text-sm font-normal text-slate-400">/</span> {stats.recruiters}
              </span>
            ),
            meta: isVi ? 'Nhấn để lọc nhà tuyển dụng' : 'Click to filter recruiters',
            active: roleFilter === 'ROLE_RECRUITER',
            onClick: () => {
              setRoleFilter((r) => (r === 'ROLE_RECRUITER' ? 'ALL' : 'ROLE_RECRUITER'));
              pagination.resetPage();
            },
          },
          {
            key: 'restricted',
            label: isVi ? 'Tạm khóa / Cấm' : 'Suspended / Banned',
            value: stats.restricted,
            meta: isVi ? 'Tài khoản bị hạn chế' : 'Restricted access accounts',
            tone: stats.restricted > 0 ? 'amber' : 'neutral',
            active: statusFilter === 'RESTRICTED' || statusFilter === 'SUSPENDED' || statusFilter === 'BANNED',
            onClick: () => {
              setStatusFilter((s) =>
                s === 'RESTRICTED' || s === 'SUSPENDED' || s === 'BANNED' ? 'ALL' : 'RESTRICTED'
              );
              pagination.resetPage();
            },
          },
        ]}
      />

      <AdminToastBanner message={toast} onDismiss={() => setToast(null)} testId="admin-user-toast" />
      {error && <ErrorBox message={error} onRetry={loadUsers} />}

      {/* Unified Data Panel: Attached Filter Toolbar + Dense Table + Pagination */}
      <div className={`${adminSurfaceCls} overflow-hidden`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            pagination.resetPage();
          }}
          className="p-3.5 border-b border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center"
        >
          <div className="sm:col-span-2 lg:col-span-5 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                pagination.resetPage();
              }}
              placeholder={
                isVi
                  ? 'Tìm theo tên, email, SĐT, công ty hoặc #ID...'
                  : 'Search name, email, phone, company, or #ID...'
              }
              aria-label={isVi ? 'Tìm tài khoản người dùng' : 'Search user accounts'}
              className={`${adminInputCls} pl-9 pr-8`}
              data-testid="admin-user-search-input"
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

          <div className="lg:col-span-3">
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                pagination.resetPage();
              }}
              aria-label={isVi ? 'Lọc theo vai trò' : 'Filter by role'}
              className={adminSelectCls}
              data-testid="admin-user-role-filter"
            >
              <option value="ALL">{isVi ? 'Tất cả vai trò' : 'All roles'}</option>
              <option value="ROLE_CANDIDATE">{isVi ? 'Ứng viên' : 'Candidate'}</option>
              <option value="ROLE_RECRUITER">{isVi ? 'Nhà tuyển dụng' : 'Recruiter'}</option>
              <option value="ROLE_HIRING_MANAGER">{isVi ? 'Quản lý tuyển dụng' : 'Hiring Manager'}</option>
              <option value="ROLE_ADMIN">{isVi ? 'Quản trị viên' : 'Administrator'}</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                pagination.resetPage();
              }}
              aria-label={isVi ? 'Lọc theo trạng thái' : 'Filter by status'}
              className={adminSelectCls}
              data-testid="admin-user-status-filter"
            >
              <option value="ALL">{isVi ? 'Mọi trạng thái' : 'All statuses'}</option>
              <option value="ACTIVE">{isVi ? 'Hoạt động' : 'Active'}</option>
              <option value="RESTRICTED">{isVi ? 'Tạm khóa / Cấm' : 'Suspended / Banned'}</option>
              <option value="SUSPENDED">{isVi ? 'Tạm khóa' : 'Suspended'}</option>
              <option value="BANNED">{isVi ? 'Cấm vĩnh viễn' : 'Banned'}</option>
              <option value="PENDING_VERIFY">{isVi ? 'Chờ xác thực' : 'Pending verify'}</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-2 flex items-center justify-end gap-2">
            {hasFilters ? (
              <button type="button" onClick={resetFilters} className={`${adminBtnSecondary} w-full`}>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isVi ? 'Đặt lại' : 'Reset'}</span>
              </button>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap px-1">
                {isVi ? `${filteredUsers.length} tài khoản` : `${filteredUsers.length} accounts`}
              </span>
            )}
          </div>
        </form>

        {loading && allUsers.length === 0 ? (
          <PageLoader />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            flat
            title={isVi ? 'Không tìm thấy tài khoản phù hợp' : 'No matching user accounts found'}
            description={
              isVi
                ? 'Thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc vai trò / trạng thái.'
                : 'Try adjusting your search query or resetting the role/status filters.'
            }
            action={
              hasFilters ? (
                <button type="button" onClick={resetFilters} className={adminBtnSecondary}>
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isVi ? 'Xóa bộ lọc' : 'Clear filters'}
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
                    <th className="py-2.5 pl-3.5 pr-2 2xl:px-4 font-medium whitespace-nowrap">
                      {isVi ? 'Tài khoản' : 'Account'}
                    </th>
                    <th className="py-2.5 px-2 2xl:px-4 font-medium whitespace-nowrap">
                      {isVi ? 'Đơn vị / Chức danh' : 'Organization / Title'}
                    </th>
                    <th className="py-2.5 px-2 2xl:px-4 font-medium whitespace-nowrap">{isVi ? 'Vai trò' : 'Roles'}</th>
                    <th className="py-2.5 px-2 2xl:px-4 font-medium whitespace-nowrap">{isVi ? 'Trạng thái' : 'Status'}</th>
                    <th className="py-2.5 pl-2 pr-3.5 2xl:px-4 text-right font-medium whitespace-nowrap">
                      {isVi ? 'Thao tác' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                  {pagination.pageItems.map((u) => {
                    const isSelf = currentAdmin?.id === u.id;
                    return (
                      <tr
                        key={u.id}
                        className="hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] transition-colors"
                        data-testid={`admin-user-row-${u.id}`}
                      >
                        <td className="py-2.5 pl-3.5 pr-2 2xl:px-4">
                          <div className="flex items-center gap-2 min-w-[175px]">
                            <Avatar name={u.fullName || 'U'} url={u.avatarUrl} size="w-8 h-8 text-[11px]" />
                            <div className="min-w-0">
                              <div className="font-medium text-slate-900 dark:text-[#F2EFE9] flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openInspectModal(u)}
                                  className="hover:text-emerald-700 dark:hover:text-emerald-400 truncate cursor-pointer text-left max-w-[125px] 2xl:max-w-[175px]"
                                  title={u.fullName}
                                >
                                  {u.fullName}
                                </button>
                                <span className="text-[11px] font-mono text-slate-400 shrink-0">#{u.id}</span>
                                {isSelf && (
                                  <span className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/70 shrink-0">
                                    {isVi ? 'Bạn' : 'You'}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[160px] 2xl:max-w-[230px] flex items-center gap-1">
                                <span className="truncate" title={u.email}>
                                  {u.email}
                                </span>
                                {u.isEmailVerified && (
                                  <span title={isVi ? 'Email đã xác thực' : 'Verified email'}>
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                  </span>
                                )}
                              </div>
                              <div className="mt-1.5 flex items-center gap-1.5 sm:hidden">
                                <button
                                  type="button"
                                  onClick={() => openInspectModal(u)}
                                  className="px-2 py-0.5 rounded text-[11px] font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                                >
                                  {isVi ? 'Chi tiết' : 'Inspect'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openRoleModal(u)}
                                  className="px-2 py-0.5 rounded text-[11px] font-medium border border-emerald-200/80 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 cursor-pointer"
                                >
                                  {isVi ? 'Phân quyền' : 'Roles'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-2.5 px-2 2xl:px-4">{renderUserOrg(u)}</td>

                        <td className="py-2.5 px-2 2xl:px-4">
                          <div className="flex flex-wrap gap-1">{u.roles.map(roleChip)}</div>
                        </td>

                        <td className="py-2.5 px-2 2xl:px-4 whitespace-nowrap">
                          <AdminStatusBadge tone={statusTone(u.status)}>{statusText(u.status)}</AdminStatusBadge>
                        </td>

                        <td className="py-2.5 pl-2 pr-3.5 2xl:px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1 2xl:gap-1.5">
                            <button
                              type="button"
                              onClick={() => openInspectModal(u)}
                              className={adminRowBtn}
                              title={isVi ? 'Xem hồ sơ & quản lý trạng thái' : 'Inspect user dossier & status'}
                            >
                              <Eye className="w-3.5 h-3.5 shrink-0" />
                              <span>{isVi ? 'Chi tiết' : 'Inspect'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => openRoleModal(u)}
                              className={adminRowBtnAccent}
                              data-testid={`btn-edit-roles-${u.id}`}
                            >
                              <KeyRound className="w-3.5 h-3.5 shrink-0" />
                              <span>{isVi ? 'Phân quyền' : 'Roles'}</span>
                            </button>

                            {!isSelf &&
                              (u.status === 'ACTIVE' ? (
                                <button
                                  type="button"
                                  disabled={savingAction}
                                  onClick={() => handleStatusChange(u, 'SUSPENDED')}
                                  className={adminRowBtnWarn}
                                  data-testid={`btn-suspend-user-${u.id}`}
                                >
                                  <Lock className="w-3.5 h-3.5 shrink-0" />
                                  <span>{isVi ? 'Tạm khóa' : 'Suspend'}</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={savingAction}
                                  onClick={() => handleStatusChange(u, 'ACTIVE')}
                                  className={adminRowBtnSolid}
                                  data-testid={`btn-activate-user-${u.id}`}
                                >
                                  <Unlock className="w-3.5 h-3.5 shrink-0" />
                                  <span>{isVi ? 'Mở khóa' : 'Activate'}</span>
                                </button>
                              ))}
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
              itemLabelVi="tài khoản"
              itemLabelEn="accounts"
            />
          </>
        )}
      </div>

      {/* User Dossier & Account Status Governance Modal */}
      {inspectingUser && (
        <AdminModal
          title={
            <span className="inline-flex items-center gap-2 flex-wrap">
              <span>{inspectingUser.fullName}</span>
              <AdminStatusBadge tone={statusTone(inspectingUser.status)}>
                {statusText(inspectingUser.status)}
              </AdminStatusBadge>
            </span>
          }
          subtitle={
            <span className="font-mono">
              #{inspectingUser.id} · {inspectingUser.uuid}
            </span>
          }
          icon={<Avatar name={inspectingUser.fullName || 'U'} url={inspectingUser.avatarUrl} size="w-9 h-9" />}
          maxWidth="xl"
          onClose={() => setInspectingUser(null)}
          footer={
            <div className="w-full flex items-center justify-end gap-2">
              <button type="button" onClick={() => setInspectingUser(null)} className={adminBtnSecondary}>
                {isVi ? 'Đóng' : 'Close'}
              </button>
              {currentAdmin?.id !== inspectingUser.id && (
                <button
                  type="button"
                  disabled={savingAction || statusTarget === inspectingUser.status}
                  onClick={() => handleStatusChange(inspectingUser, statusTarget, statusReason)}
                  className={adminBtnPrimary}
                >
                  {savingAction
                    ? isVi
                      ? 'Đang cập nhật...'
                      : 'Updating...'
                    : isVi
                    ? `Áp dụng: ${statusText(statusTarget)}`
                    : `Apply: ${statusText(statusTarget)}`}
                </button>
              )}
            </div>
          }
        >
          <div className="space-y-4">
            {/* Flat hairline-divided metadata definition grid (no nested card) */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 py-3 border-y border-slate-200/80 dark:border-slate-800 text-xs">
              <div className="min-w-0">
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Địa chỉ Email' : 'Email address'}</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-[#F2EFE9] truncate">{inspectingUser.email}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Số điện thoại' : 'Phone number'}</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-[#F2EFE9] tabular-nums">
                  {inspectingUser.phone || '—'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-slate-500 dark:text-slate-400">
                  {isVi ? 'Đơn vị / Chức danh' : 'Organization / Title'}
                </dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-[#F2EFE9] truncate">
                  {inspectingUser.companyName ||
                    inspectingUser.candidateHeadline ||
                    (inspectingUser.roles.includes('ROLE_ADMIN')
                      ? isVi
                        ? 'Quản trị hệ thống'
                        : 'System Administrator'
                      : '—')}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Ngày đăng ký' : 'Registered date'}</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-[#F2EFE9] tabular-nums">
                  {formatAdminDateTime(inspectingUser.createdAt, isVi)}
                </dd>
              </div>
            </dl>

            {/* Roles summary row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                  {isVi ? 'Vai trò RBAC hiện tại' : 'Assigned RBAC roles'}
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">{inspectingUser.roles.map(roleChip)}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const target = inspectingUser;
                  setInspectingUser(null);
                  openRoleModal(target);
                }}
                className={adminRowBtnAccent}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{isVi ? 'Đổi phân quyền' : 'Edit roles'}</span>
              </button>
            </div>

            {/* Status Governance Controls (Only for non-self accounts) */}
            {currentAdmin?.id !== inspectingUser.id ? (
              <div className="space-y-3">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                  {isVi ? 'Cập nhật trạng thái tài khoản & ghi chú Audit' : 'Update account status & audit reason'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { code: 'ACTIVE', label: isVi ? 'Hoạt động' : 'Active', icon: CheckCircle2 },
                    { code: 'SUSPENDED', label: isVi ? 'Tạm khóa' : 'Suspended', icon: Lock },
                    { code: 'BANNED', label: isVi ? 'Cấm vĩnh viễn' : 'Banned', icon: Ban },
                  ].map((st) => {
                    const Icon = st.icon;
                    const selected = statusTarget === st.code;
                    return (
                      <button
                        key={st.code}
                        type="button"
                        onClick={() => setStatusTarget(st.code)}
                        className={`flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                          selected
                            ? st.code === 'ACTIVE'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : st.code === 'SUSPENDED'
                              ? 'bg-slate-800 dark:bg-[#F2EFE9] text-white dark:text-[#151513] border-slate-800 dark:border-[#F2EFE9]'
                              : 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white dark:bg-[#151513] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{st.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <input
                    type="text"
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    placeholder={
                      isVi
                        ? 'Nhập lý do thay đổi trạng thái (lưu vào Audit Log & gửi thông báo)...'
                        : 'Enter reason for status change (recorded in Audit Trail & notification)...'
                    }
                    className={adminInputCls}
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {presetReasons.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setStatusReason(r)}
                        className="px-2 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isVi
                  ? 'Đây là tài khoản Quản trị viên bạn đang đăng nhập — hệ thống bảo vệ không cho phép tự khóa tài khoản của chính mình.'
                  : 'This is your active Administrator account — self-suspension is disabled to prevent lockouts.'}
              </p>
            )}
          </div>
        </AdminModal>
      )}

      {/* Edit RBAC Roles Modal */}
      {editingRoleUser && (
        <AdminModal
          title={isVi ? 'Cấu hình quyền RBAC' : 'Configure RBAC permissions'}
          subtitle={`${editingRoleUser.fullName} · ${editingRoleUser.email}`}
          icon={
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          }
          maxWidth="lg"
          onClose={() => setEditingRoleUser(null)}
          footer={
            <div className="w-full flex items-center justify-end gap-2">
              <button type="button" onClick={() => setEditingRoleUser(null)} className={adminBtnSecondary}>
                {isVi ? 'Hủy' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={savingAction || selectedRoles.length === 0 || rolesUnchanged}
                onClick={saveRoles}
                className={adminBtnPrimary}
                data-testid="btn-save-user-roles"
              >
                {savingAction
                  ? isVi
                    ? 'Đang lưu...'
                    : 'Saving...'
                  : isVi
                  ? 'Lưu phân quyền RBAC'
                  : 'Save RBAC permissions'}
              </button>
            </div>
          }
        >
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800 border border-slate-200/80 dark:border-slate-800 rounded-lg overflow-hidden">
            {allRoles.map((r) => {
              const checked = selectedRoles.includes(r.code);
              const lockedSelfAdmin = currentAdmin?.id === editingRoleUser.id && r.code === 'ROLE_ADMIN';
              return (
                <label
                  key={r.code}
                  className={`flex items-start justify-between gap-3 px-4 py-3 transition-colors ${
                    lockedSelfAdmin ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'
                  } ${
                    checked
                      ? 'bg-emerald-50/45 dark:bg-emerald-950/25'
                      : 'bg-white dark:bg-[#1C1B19] hover:bg-[#FAF9F5] dark:hover:bg-[#23221F]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="text-[13px] font-medium block text-slate-900 dark:text-[#F2EFE9]">
                      {r.label}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 block leading-relaxed">
                      {r.desc}
                    </span>
                    {lockedSelfAdmin && (
                      <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 mt-1 block">
                        {isVi
                          ? 'Không thể tự gỡ quyền Quản trị viên khỏi tài khoản đang đăng nhập.'
                          : 'Cannot remove ROLE_ADMIN from your own active account.'}
                      </span>
                    )}
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={lockedSelfAdmin}
                    onChange={() => toggleRoleInModal(r.code)}
                    className="w-4 h-4 mt-0.5 accent-emerald-600 shrink-0 disabled:cursor-not-allowed"
                  />
                </label>
              );
            })}
          </div>
        </AdminModal>
      )}
    </div>
  );
};
