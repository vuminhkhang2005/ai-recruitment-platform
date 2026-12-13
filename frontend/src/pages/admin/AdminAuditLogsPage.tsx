import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  FileSearch,
  Mail,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { adminApi } from '../../lib/api';
import type { AuditLogEntry, EmailLogEntry } from '../../lib/types';
import { EmptyState, ErrorBox, PageLoader, btnPrimary, btnSecondary, inputCls } from '../../components/ui/primitives';
import { Avatar } from '../../components/layout/Navbar';
import { usePageTitle } from '../../lib/usePageTitle';
import { AdminHeader } from './AdminHeader';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  AdminKpiCard,
  AdminModal,
  AdminPaginationBar,
  adminSelectCls,
  adminSurfaceCls,
  adminTableHeadCls,
  useClientPagination,
} from './adminShared';

function tryParseJson(raw?: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function formatPrettyJson(raw?: string | null): string {
  if (!raw) return '—';
  const parsed = tryParseJson(raw);
  if (!parsed) return raw;
  return JSON.stringify(parsed, null, 2);
}

function escapeCsvCell(val: unknown): string {
  const s = val == null ? '' : String(val);
  return `"${s.replace(/"/g, '""')}"`;
}

function getActionBadgeTone(action?: string): string {
  const a = (action || '').toUpperCase();
  if (a.includes('ROLE') || a.includes('STATUS') || a.includes('SUSPEND') || a.includes('BAN')) {
    return 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800';
  }
  if (a.includes('REVIEW') || a.includes('REJECT') || a.includes('HIDE')) {
    return 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800';
  }
  if (a.includes('SKILL')) {
    return 'bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 border-teal-200/80 dark:border-teal-800';
  }
  return 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800';
}

export const AdminAuditLogsPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Nhật ký Audit & Email Giao dịch' : 'System Audit Trail & Email Logs');

  const [activeTab, setActiveTab] = useState<'audit' | 'email'>('audit');
  const [allAuditLogs, setAllAuditLogs] = useState<AuditLogEntry[]>([]);
  const [allEmailLogs, setAllEmailLogs] = useState<EmailLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [keyword, setKeyword] = useState('');
  const [entityFilter, setEntityFilter] = useState('ALL');
  const [actionQuickFilter, setActionQuickFilter] = useState('ALL');
  const [emailStatusFilter, setEmailStatusFilter] = useState('ALL');
  const [emailKeyword, setEmailKeyword] = useState('');

  // Inspector Modals
  const [inspectingAudit, setInspectingAudit] = useState<AuditLogEntry | null>(null);
  const [inspectingEmail, setInspectingEmail] = useState<EmailLogEntry | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [audits, emails] = await Promise.all([
        adminApi.getAuditLogs({ limit: 500 }),
        adminApi.getEmailLogs({ limit: 500 }),
      ]);
      setAllAuditLogs(audits);
      setAllEmailLogs(emails);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const stats = useMemo(() => {
    const totalAudits = allAuditLogs.length;
    const securityEvents = allAuditLogs.filter(
      (l) => l.entityName === 'users' || l.action?.includes('USER') || l.action?.includes('ROLE')
    ).length;
    const moderationEvents = allAuditLogs.filter(
      (l) => l.entityName === 'companies' || l.entityName === 'jobs' || l.entityName === 'company_reviews'
    ).length;
    const sentEmails = allEmailLogs.filter((e) => e.status === 'SENT').length;
    const failedEmails = allEmailLogs.filter((e) => e.status === 'FAILED').length;
    return { totalAudits, securityEvents, moderationEvents, sentEmails, failedEmails };
  }, [allAuditLogs, allEmailLogs]);

  const filteredAuditLogs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return allAuditLogs.filter((l) => {
      if (entityFilter !== 'ALL' && l.entityName !== entityFilter) return false;
      if (actionQuickFilter === 'MODERATION') {
        if (l.entityName !== 'companies' && l.entityName !== 'jobs' && l.entityName !== 'company_reviews') {
          return false;
        }
      } else if (actionQuickFilter !== 'ALL') {
        const act = (l.action || '').toUpperCase();
        if (actionQuickFilter === 'REVIEW') {
          if (l.entityName !== 'company_reviews' && !act.includes('REVIEW')) return false;
        } else if (!act.includes(actionQuickFilter)) {
          return false;
        }
      }
      if (!q) return true;
      return (
        l.action?.toLowerCase().includes(q) ||
        l.actorName?.toLowerCase().includes(q) ||
        l.actorEmail?.toLowerCase().includes(q) ||
        l.entityName?.toLowerCase().includes(q) ||
        l.entityId?.toLowerCase().includes(q) ||
        l.oldValues?.toLowerCase().includes(q) ||
        l.newValues?.toLowerCase().includes(q) ||
        l.ipAddress?.toLowerCase().includes(q)
      );
    });
  }, [allAuditLogs, entityFilter, actionQuickFilter, keyword]);

  const filteredEmailLogs = useMemo(() => {
    const q = emailKeyword.trim().toLowerCase();
    return allEmailLogs.filter((e) => {
      if (emailStatusFilter !== 'ALL' && e.status !== emailStatusFilter) return false;
      if (!q) return true;
      return (
        e.toEmail?.toLowerCase().includes(q) ||
        e.subject?.toLowerCase().includes(q) ||
        e.template?.toLowerCase().includes(q) ||
        e.errorMessage?.toLowerCase().includes(q) ||
        e.referenceType?.toLowerCase().includes(q)
      );
    });
  }, [allEmailLogs, emailStatusFilter, emailKeyword]);

  const auditPagination = useClientPagination(filteredAuditLogs, 15);
  const emailPagination = useClientPagination(filteredEmailLogs, 15);

  const hasAuditFilters = keyword.trim() !== '' || entityFilter !== 'ALL' || actionQuickFilter !== 'ALL';
  const hasEmailFilters = emailKeyword.trim() !== '' || emailStatusFilter !== 'ALL';

  const resetAuditFilters = () => {
    setKeyword('');
    setEntityFilter('ALL');
    setActionQuickFilter('ALL');
    auditPagination.resetPage();
  };

  const resetEmailFilters = () => {
    setEmailKeyword('');
    setEmailStatusFilter('ALL');
    emailPagination.resetPage();
  };

  const exportActiveTabCsv = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    let csvContent = '';
    let filename = '';

    if (activeTab === 'audit') {
      const headers = ['ID', 'Timestamp', 'IP', 'ActorName', 'ActorEmail', 'Action', 'Entity', 'EntityID', 'OldValues', 'NewValues'];
      const rows = filteredAuditLogs.map((l) => [
        escapeCsvCell(l.id),
        escapeCsvCell(l.createdAt),
        escapeCsvCell(l.ipAddress || ''),
        escapeCsvCell(l.actorName),
        escapeCsvCell(l.actorEmail),
        escapeCsvCell(l.action),
        escapeCsvCell(l.entityName),
        escapeCsvCell(l.entityId),
        escapeCsvCell(l.oldValues || ''),
        escapeCsvCell(l.newValues || ''),
      ]);
      csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
      filename = `talentbridge-audit-logs-${dateStamp}.csv`;
    } else {
      const headers = ['ID', 'Timestamp', 'Recipient', 'Subject', 'Template', 'Status', 'Reference', 'ErrorMessage'];
      const rows = filteredEmailLogs.map((e) => [
        escapeCsvCell(e.id),
        escapeCsvCell(e.createdAt),
        escapeCsvCell(e.toEmail),
        escapeCsvCell(e.subject),
        escapeCsvCell(e.template),
        escapeCsvCell(e.status),
        escapeCsvCell(e.referenceType ? `${e.referenceType} #${e.referenceId ?? ''}` : ''),
        escapeCsvCell(e.errorMessage || ''),
      ]);
      csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
      filename = `talentbridge-email-logs-${dateStamp}.csv`;
    }

    // UTF-8 BOM for clean Vietnamese display in Excel
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const renderEmailStatusBadge = (status: string) => {
    if (status === 'SENT') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 whitespace-nowrap">
          <CheckCircle2 className="w-3 h-3 shrink-0" />
          <span>{isVi ? 'Đã gửi (SENT)' : 'SENT'}</span>
        </span>
      );
    }
    if (status === 'FAILED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800 whitespace-nowrap">
          <XCircle className="w-3 h-3 shrink-0" />
          <span>{isVi ? 'Lỗi (FAILED)' : 'FAILED'}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 whitespace-nowrap">
        <AlertTriangle className="w-3 h-3 shrink-0" />
        <span>{status}</span>
      </span>
    );
  };

  const renderDiffSummary = (log: AuditLogEntry) => {
    const oldObj = tryParseJson(log.oldValues);
    const newObj = tryParseJson(log.newValues);
    if (oldObj || newObj) {
      const keys = Array.from(new Set([...Object.keys(oldObj || {}), ...Object.keys(newObj || {})]));
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {keys.slice(0, 3).map((k) => {
            const oldVal = oldObj && k in oldObj ? JSON.stringify(oldObj[k]).replace(/^"|"$/g, '') : undefined;
            const newVal = newObj && k in newObj ? JSON.stringify(newObj[k]).replace(/^"|"$/g, '') : undefined;
            return (
              <span
                key={k}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 font-mono"
              >
                <span className="font-bold text-slate-600 dark:text-slate-300">{k}:</span>
                {oldVal !== undefined && (
                  <>
                    <span className="px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 font-semibold max-w-[110px] truncate">
                      {oldVal}
                    </span>
                    <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                  </>
                )}
                {newVal !== undefined && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold max-w-[150px] truncate">
                    {newVal}
                  </span>
                )}
              </span>
            );
          })}
          {keys.length > 3 && (
            <span className="text-[11px] font-semibold text-slate-400">+{keys.length - 3}</span>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-0.5 max-w-md">
        {log.oldValues && (
          <div className="text-[11px] font-mono text-rose-600 dark:text-rose-400 truncate">- {log.oldValues}</div>
        )}
        {log.newValues && (
          <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 truncate">+ {log.newValues}</div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6" data-testid="admin-audit-logs-page">
      <AdminHeader
        title={isVi ? 'Nhật ký Audit & Email Giao dịch' : 'System Audit Trail & Email Logs'}
        subtitle={
          isVi
            ? 'Giám sát minh bạch mọi thao tác quản trị, lịch sử thay đổi dữ liệu (cũ → mới), địa chỉ IP và trạng thái gửi email hệ thống.'
            : 'Monitor administrative actions, before/after JSON payloads, IP addresses, and transactional email delivery status.'
        }
        rightSlot={
          <>
            <button
              type="button"
              onClick={exportActiveTabCsv}
              className={`${btnSecondary} !py-2 !px-3.5 text-xs sm:text-sm font-bold`}
            >
              <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>
                {activeTab === 'audit'
                  ? isVi
                    ? 'Xuất CSV Audit'
                    : 'Export Audit CSV'
                  : isVi
                  ? 'Xuất CSV Email'
                  : 'Export Email CSV'}
              </span>
            </button>
            <button
              type="button"
              onClick={loadLogs}
              disabled={loading}
              className={`${btnPrimary} !py-2 !px-4 text-xs sm:text-sm font-bold`}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{isVi ? 'Làm mới' : 'Refresh'}</span>
            </button>
          </>
        }
      />

      {/* 4 Interactive KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <AdminKpiCard
          label={isVi ? 'Tổng Sự kiện Audit' : 'Total Audit Events'}
          value={stats.totalAudits}
          caption={isVi ? 'Nhật ký bảo mật không thể sửa xóa' : 'Immutable security audit log'}
          icon={FileSearch}
          tone="slate"
          active={activeTab === 'audit' && !hasAuditFilters}
          onClick={() => {
            setActiveTab('audit');
            resetAuditFilters();
          }}
        />
        <AdminKpiCard
          label={isVi ? 'Bảo mật & RBAC' : 'RBAC & Security'}
          value={stats.securityEvents}
          caption={isVi ? 'Thay đổi quyền & trạng thái tài khoản' : 'Role & account status changes'}
          icon={ShieldCheck}
          tone="teal"
          active={activeTab === 'audit' && entityFilter === 'users'}
          onClick={() => {
            setActiveTab('audit');
            setEntityFilter((prev) => (prev === 'users' ? 'ALL' : 'users'));
            setActionQuickFilter('ALL');
            auditPagination.resetPage();
          }}
        />
        <AdminKpiCard
          label={isVi ? 'Thao tác Kiểm duyệt' : 'Moderation Actions'}
          value={stats.moderationEvents}
          caption={isVi ? 'Công ty, tin tuyển dụng & đánh giá' : 'Companies, jobs & reviews'}
          icon={CheckCircle2}
          tone="cyan"
          active={activeTab === 'audit' && actionQuickFilter === 'MODERATION'}
          onClick={() => {
            setActiveTab('audit');
            setEntityFilter('ALL');
            setActionQuickFilter((prev) => (prev === 'MODERATION' ? 'ALL' : 'MODERATION'));
            auditPagination.resetPage();
          }}
        />
        <AdminKpiCard
          label={isVi ? 'Email Đã gửi' : 'Emails Sent'}
          value={stats.sentEmails}
          caption={
            stats.failedEmails > 0
              ? isVi
                ? `${allEmailLogs.length} bản ghi · ${stats.failedEmails} lỗi gửi`
                : `${allEmailLogs.length} total · ${stats.failedEmails} failed`
              : isVi
              ? `Tổng ${allEmailLogs.length} bản ghi email`
              : `${allEmailLogs.length} total email logs`
          }
          icon={Mail}
          tone={stats.failedEmails > 0 ? 'amber' : 'emerald'}
          active={activeTab === 'email'}
          onClick={() => setActiveTab('email')}
        />
      </div>

      {error && <ErrorBox message={error} onRetry={loadLogs} />}

      {/* Segmented Sub-tabs (matches AdminModerationPage) */}
      <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          data-testid="subtab-audit-logs"
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer tabular-nums ${
            activeTab === 'audit'
              ? 'bg-emerald-600 text-white shadow-soft-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800'
          }`}
        >
          <FileSearch className="w-4 h-4" />
          <span>
            {isVi
              ? `Nhật ký Thao tác (${filteredAuditLogs.length})`
              : `System Audit Logs (${filteredAuditLogs.length})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('email')}
          data-testid="subtab-email-logs"
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer tabular-nums ${
            activeTab === 'email'
              ? 'bg-emerald-600 text-white shadow-soft-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>
            {isVi
              ? `Nhật ký Email Giao dịch (${filteredEmailLogs.length})`
              : `Transactional Emails (${filteredEmailLogs.length})`}
          </span>
        </button>
      </div>

      {loading && allAuditLogs.length === 0 && allEmailLogs.length === 0 ? (
        <PageLoader />
      ) : activeTab === 'audit' ? (
        /* ================= TAB 1: AUDIT LOGS ================= */
        <div className="space-y-5">
          <div className={`${adminSurfaceCls} p-4 sm:p-5 space-y-3.5`}>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-7 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    auditPagination.resetPage();
                  }}
                  placeholder={
                    isVi
                      ? 'Tìm theo hành động, người thực hiện, email, IP hoặc dữ liệu JSON...'
                      : 'Search by action, actor, email, IP, or JSON payload...'
                  }
                  className={`${inputCls} pl-10 pr-9`}
                  data-testid="audit-search-input"
                />
                {keyword && (
                  <button
                    type="button"
                    onClick={() => {
                      setKeyword('');
                      auditPagination.resetPage();
                    }}
                    aria-label={isVi ? 'Xóa từ khóa' : 'Clear search'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="md:col-span-5">
                <select
                  value={entityFilter}
                  onChange={(e) => {
                    setEntityFilter(e.target.value);
                    if (actionQuickFilter === 'MODERATION') setActionQuickFilter('ALL');
                    auditPagination.resetPage();
                  }}
                  className={adminSelectCls}
                  data-testid="audit-entity-filter"
                  aria-label={isVi ? 'Lọc theo phân hệ dữ liệu' : 'Filter by data entity'}
                >
                  <option value="ALL">{isVi ? 'Mọi phân hệ dữ liệu' : 'All Data Entities'}</option>
                  <option value="users">{isVi ? 'users — Tài khoản & RBAC' : 'users — Accounts & RBAC'}</option>
                  <option value="companies">{isVi ? 'companies — Doanh nghiệp' : 'companies — Enterprises'}</option>
                  <option value="jobs">{isVi ? 'jobs — Tin tuyển dụng' : 'jobs — Job Postings'}</option>
                  <option value="company_reviews">
                    {isVi ? 'company_reviews — Đánh giá công ty' : 'company_reviews — Company Reviews'}
                  </option>
                  <option value="skills">{isVi ? 'skills — Từ điển Kỹ năng' : 'skills — Skill Taxonomy'}</option>
                  <option value="job_applications">
                    {isVi ? 'job_applications — Đơn ứng tuyển' : 'job_applications — Applications'}
                  </option>
                </select>
              </div>
            </div>

            {/* Quick Action Type Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { code: 'ALL', label: isVi ? 'Mọi sự kiện' : 'All Events' },
                  { code: 'USER_STATUS', label: isVi ? 'Trạng thái User' : 'User Status' },
                  { code: 'USER_ROLES', label: isVi ? 'Phân quyền RBAC' : 'RBAC Roles' },
                  { code: 'COMPANY', label: isVi ? 'Xác minh Công ty' : 'Company Verify' },
                  { code: 'JOB', label: isVi ? 'Kiểm duyệt Tin' : 'Job Moderation' },
                  { code: 'REVIEW', label: isVi ? 'Đánh giá Công ty' : 'Review Mod' },
                  { code: 'SKILL', label: isVi ? 'Từ điển Kỹ năng' : 'Skill Taxonomy' },
                ].map((pill) => (
                  <button
                    key={pill.code}
                    type="button"
                    onClick={() => {
                      setActionQuickFilter(pill.code);
                      auditPagination.resetPage();
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                      actionQuickFilter === pill.code
                        ? 'bg-emerald-600 text-white shadow-soft-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {hasAuditFilters && (
                <button
                  type="button"
                  onClick={resetAuditFilters}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isVi ? 'Đặt lại' : 'Reset'}
                </button>
              )}
            </div>
          </div>

          {filteredAuditLogs.length === 0 ? (
            <EmptyState
              title={isVi ? 'Không tìm thấy bản ghi Audit phù hợp' : 'No matching audit log entries'}
              description={
                isVi
                  ? 'Thử đổi bộ lọc phân hệ hoặc từ khóa tìm kiếm.'
                  : 'Try changing the entity filter or search keyword.'
              }
            />
          ) : (
            <div className={`${adminSurfaceCls} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={adminTableHeadCls}>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Thời gian / IP' : 'Timestamp / IP'}</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Người thực hiện' : 'Actor'}</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Sự kiện' : 'Action'}</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Đối tượng' : 'Target'}</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Thay đổi (Cũ → Mới)' : 'Changes (Old → New)'}</th>
                      <th className="py-3.5 px-4 text-right whitespace-nowrap">{isVi ? 'Chi tiết' : 'Inspect'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
                    {auditPagination.pageItems.map((log) => (
                      <tr
                        key={log.id}
                        data-testid={`audit-log-row-${log.id}`}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                          <div className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                            {log.createdAt
                              ? new Date(log.createdAt).toLocaleString(isVi ? 'vi-VN' : 'en-GB')
                              : isVi
                              ? 'Vừa xong'
                              : 'Just now'}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            IP: {log.ipAddress || '127.0.0.1'}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5 min-w-[160px]">
                            <Avatar name={log.actorName || 'S'} size="w-8 h-8" />
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 dark:text-white truncate text-xs sm:text-sm">
                                {log.actorName}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {log.actorEmail}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${getActionBadgeTone(
                              log.action
                            )}`}
                          >
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>{log.action}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-xs text-slate-700 dark:text-slate-300">
                            {log.entityName} #{log.entityId}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 max-w-sm">{renderDiffSummary(log)}</td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setInspectingAudit(log)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-600 transition cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5 shrink-0" />
                            <span>JSON</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <AdminPaginationBar
                page={auditPagination.page}
                totalPages={auditPagination.totalPages}
                totalItems={auditPagination.totalItems}
                pageSize={auditPagination.pageSize}
                onChange={auditPagination.setPage}
                itemLabelVi="sự kiện audit"
                itemLabelEn="audit events"
              />
            </div>
          )}
        </div>
      ) : (
        /* ================= TAB 2: EMAIL LOGS ================= */
        <div className="space-y-5">
          <div className={`${adminSurfaceCls} p-4 sm:p-5`}>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-7 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={emailKeyword}
                  onChange={(e) => {
                    setEmailKeyword(e.target.value);
                    emailPagination.resetPage();
                  }}
                  placeholder={
                    isVi
                      ? 'Tìm theo email người nhận, tiêu đề, template hoặc thông báo lỗi...'
                      : 'Search by recipient, subject, template, or error message...'
                  }
                  className={`${inputCls} pl-10 pr-9`}
                />
                {emailKeyword && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmailKeyword('');
                      emailPagination.resetPage();
                    }}
                    aria-label={isVi ? 'Xóa từ khóa' : 'Clear search'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="md:col-span-5 flex items-center gap-2">
                <select
                  value={emailStatusFilter}
                  onChange={(e) => {
                    setEmailStatusFilter(e.target.value);
                    emailPagination.resetPage();
                  }}
                  className={adminSelectCls}
                  aria-label={isVi ? 'Lọc theo trạng thái gửi email' : 'Filter by email status'}
                >
                  <option value="ALL">
                    {isVi ? `Mọi trạng thái (${allEmailLogs.length})` : `All Statuses (${allEmailLogs.length})`}
                  </option>
                  <option value="SENT">
                    {isVi ? `Đã gửi — SENT (${stats.sentEmails})` : `SENT (${stats.sentEmails})`}
                  </option>
                  <option value="FAILED">
                    {isVi ? `Lỗi gửi — FAILED (${stats.failedEmails})` : `FAILED (${stats.failedEmails})`}
                  </option>
                  <option value="DISABLED">{isVi ? 'Đã tắt — DISABLED' : 'DISABLED'}</option>
                </select>

                {hasEmailFilters && (
                  <button
                    type="button"
                    onClick={resetEmailFilters}
                    className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {isVi ? 'Đặt lại' : 'Reset'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {filteredEmailLogs.length === 0 ? (
            <EmptyState
              title={isVi ? 'Không có bản ghi email giao dịch nào khớp bộ lọc' : 'No matching email logs'}
              description={
                isVi
                  ? 'Thử đổi trạng thái hoặc từ khóa tìm kiếm.'
                  : 'Try changing the status filter or search query.'
              }
            />
          ) : (
            <div className={`${adminSurfaceCls} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={adminTableHeadCls}>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Thời gian' : 'Timestamp'}</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Người nhận' : 'Recipient'}</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Tiêu đề Email' : 'Subject'}</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Template / Ref</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Trạng thái' : 'Status'}</th>
                      <th className="py-3.5 px-4 text-right whitespace-nowrap">{isVi ? 'Chi tiết' : 'Inspect'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
                    {emailPagination.pageItems.map((em) => (
                      <tr key={em.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {em.createdAt ? new Date(em.createdAt).toLocaleString(isVi ? 'vi-VN' : 'en-GB') : '—'}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {em.toEmail}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 max-w-xs">
                          <div className="line-clamp-2 leading-snug">{em.subject}</div>
                          {em.errorMessage && (
                            <div className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400 truncate">
                              {em.errorMessage}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-mono text-xs text-teal-600 dark:text-teal-400 block">{em.template}</span>
                          {em.referenceType && (
                            <span className="text-[11px] font-mono text-slate-400">
                              {em.referenceType} #{em.referenceId}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">{renderEmailStatusBadge(em.status)}</td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setInspectingEmail(em)}
                            aria-label={isVi ? `Xem chi tiết email #${em.id}` : `Inspect email #${em.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-600 transition cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5 shrink-0" />
                            <span>{isVi ? 'Xem' : 'View'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <AdminPaginationBar
                page={emailPagination.page}
                totalPages={emailPagination.totalPages}
                totalItems={emailPagination.totalItems}
                pageSize={emailPagination.pageSize}
                onChange={emailPagination.setPage}
                itemLabelVi="email"
                itemLabelEn="emails"
              />
            </div>
          )}
        </div>
      )}

      {/* Audit Event JSON Diff Inspector Modal */}
      {inspectingAudit && (
        <AdminModal
          title={`${isVi ? 'Chi tiết Sự kiện Audit' : 'Audit Event Inspector'} #${inspectingAudit.id}`}
          subtitle={`${inspectingAudit.action} · ${inspectingAudit.entityName} #${inspectingAudit.entityId}`}
          icon={
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
          }
          onClose={() => setInspectingAudit(null)}
          maxWidth="2xl"
          footer={
            <>
              <span className="text-xs font-mono text-slate-400">
                IP: {inspectingAudit.ipAddress || '127.0.0.1'}
              </span>
              <button type="button" onClick={() => setInspectingAudit(null)} className={`${btnPrimary} !py-2 !px-4`}>
                {isVi ? 'Đóng' : 'Close'}
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 rounded-2xl p-4 text-xs">
              <div>
                <span className="text-slate-400 block">{isVi ? 'Người thực hiện' : 'Actor'}</span>
                <strong className="text-slate-900 dark:text-white block mt-0.5">{inspectingAudit.actorName}</strong>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {inspectingAudit.actorEmail}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">{isVi ? 'Thời gian ghi nhận' : 'Timestamp'}</span>
                <strong className="text-slate-900 dark:text-white block mt-0.5 tabular-nums">
                  {inspectingAudit.createdAt
                    ? new Date(inspectingAudit.createdAt).toLocaleString(isVi ? 'vi-VN' : 'en-GB')
                    : '—'}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">{isVi ? 'Địa chỉ IP' : 'IP Address'}</span>
                <strong className="text-slate-900 dark:text-white font-mono block mt-0.5">
                  {inspectingAudit.ipAddress || '127.0.0.1'}
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 p-3.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-rose-600 dark:text-rose-400 block mb-2">
                  {isVi ? 'Trạng thái cũ (Old JSON)' : 'Previous State (Old JSON)'}
                </span>
                <pre className="text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-all max-h-64 overflow-y-auto">
                  {formatPrettyJson(inspectingAudit.oldValues)}
                </pre>
              </div>

              <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-emerald-600 dark:text-emerald-400 block mb-2">
                  {isVi ? 'Trạng thái mới (New JSON)' : 'Updated State (New JSON)'}
                </span>
                <pre className="text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-all max-h-64 overflow-y-auto">
                  {formatPrettyJson(inspectingAudit.newValues)}
                </pre>
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* Email Log Inspector Modal */}
      {inspectingEmail && (
        <AdminModal
          title={`${isVi ? 'Chi tiết Email Giao dịch' : 'Transactional Email Details'} #${inspectingEmail.id}`}
          subtitle={
            inspectingEmail.createdAt
              ? new Date(inspectingEmail.createdAt).toLocaleString(isVi ? 'vi-VN' : 'en-GB')
              : undefined
          }
          icon={
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
          }
          onClose={() => setInspectingEmail(null)}
          maxWidth="lg"
          footer={
            <>
              <div>{renderEmailStatusBadge(inspectingEmail.status)}</div>
              <button type="button" onClick={() => setInspectingEmail(null)} className={`${btnPrimary} !py-2 !px-4`}>
                {isVi ? 'Đóng' : 'Close'}
              </button>
            </>
          }
        >
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70 dark:border-slate-700/70">
                <div>
                  <span className="text-slate-400 text-[11px] block">{isVi ? 'Trạng thái gửi' : 'Delivery Status'}</span>
                  <div className="mt-1">{renderEmailStatusBadge(inspectingEmail.status)}</div>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 text-[11px] block">{isVi ? 'Thời điểm gửi' : 'Timestamp'}</span>
                  <strong className="text-slate-800 dark:text-slate-100 text-xs tabular-nums">
                    {inspectingEmail.createdAt
                      ? new Date(inspectingEmail.createdAt).toLocaleString(isVi ? 'vi-VN' : 'en-GB')
                      : '—'}
                  </strong>
                </div>
              </div>

              <div>
                <span className="text-slate-400 text-[11px] block">{isVi ? 'Người nhận (To)' : 'Recipient (To)'}</span>
                <strong className="text-slate-900 dark:text-white break-all">{inspectingEmail.toEmail}</strong>
              </div>

              <div>
                <span className="text-slate-400 text-[11px] block">{isVi ? 'Tiêu đề Email (Subject)' : 'Subject'}</span>
                <strong className="text-slate-900 dark:text-white leading-snug block">{inspectingEmail.subject}</strong>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-slate-400 text-[11px] block">Template</span>
                  <span className="font-mono text-xs text-teal-600 dark:text-teal-400 break-all">
                    {inspectingEmail.template}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[11px] block">{isVi ? 'Tham chiếu' : 'Reference'}</span>
                  <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                    {inspectingEmail.referenceType
                      ? `${inspectingEmail.referenceType} #${inspectingEmail.referenceId ?? 0}`
                      : 'SYSTEM'}
                  </span>
                </div>
              </div>
            </div>

            {inspectingEmail.errorMessage && (
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/35 p-4 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.04em] text-rose-700 dark:text-rose-300">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>{isVi ? 'Chi tiết lỗi gửi (Error Message)' : 'Delivery Error Message'}</span>
                </div>
                <pre className="text-xs font-mono text-rose-800 dark:text-rose-200 whitespace-pre-wrap break-all">
                  {inspectingEmail.errorMessage}
                </pre>
              </div>
            )}
          </div>
        </AdminModal>
      )}
    </div>
  );
};
