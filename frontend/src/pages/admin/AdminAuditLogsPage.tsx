import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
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
import { EmptyState, ErrorBox, PageLoader } from '../../components/ui/primitives';
import { Avatar } from '../../components/layout/Navbar';
import { usePageTitle } from '../../lib/usePageTitle';
import { AdminHeader } from './AdminHeader';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  AdminMetricStrip,
  AdminModal,
  AdminPaginationBar,
  AdminStatusBadge,
  adminBtnPrimary,
  adminBtnSecondary,
  adminInputCls,
  adminPageCls,
  adminRowBtn,
  adminSelectCls,
  adminSurfaceCls,
  adminTableHeadCls,
  formatAdminDateTime,
  useClientPagination,
  type AdminStatusTone,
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

function getActionTone(action?: string): AdminStatusTone {
  const a = (action || '').toUpperCase();
  if (a.includes('HIDE') || a.includes('HIDDEN') || a.includes('REJECT') || a.includes('DELETE') || a.includes('BAN')) {
    return 'rose';
  }
  if (a.includes('ROLE') || a.includes('STATUS') || a.includes('SUSPEND') || a.includes('PAUSE')) {
    return 'amber';
  }
  if (a.includes('SKILL')) return 'slate';
  return 'emerald';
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
  const [copiedAuditJson, setCopiedAuditJson] = useState(false);

  const handleCopyAuditJson = (entry: AuditLogEntry) => {
    const payload = JSON.stringify(
      {
        id: entry.id,
        action: entry.action,
        entity: `${entry.entityName} #${entry.entityId}`,
        actor: `${entry.actorName} <${entry.actorEmail}>`,
        ipAddress: entry.ipAddress || '127.0.0.1',
        createdAt: entry.createdAt,
        oldValues: tryParseJson(entry.oldValues) ?? entry.oldValues ?? null,
        newValues: tryParseJson(entry.newValues) ?? entry.newValues ?? null,
      },
      null,
      2
    );
    navigator.clipboard?.writeText(payload).catch(() => undefined);
    setCopiedAuditJson(true);
    window.setTimeout(() => setCopiedAuditJson(false), 1800);
  };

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
    if (status === 'SENT') return <AdminStatusBadge tone="emerald">{isVi ? 'Đã gửi' : 'SENT'}</AdminStatusBadge>;
    if (status === 'FAILED') return <AdminStatusBadge tone="rose">{isVi ? 'Lỗi gửi' : 'FAILED'}</AdminStatusBadge>;
    return <AdminStatusBadge tone="slate">{status}</AdminStatusBadge>;
  };

  const renderDiffSummary = (log: AuditLogEntry) => {
    const oldObj = tryParseJson(log.oldValues);
    const newObj = tryParseJson(log.newValues);
    if (oldObj || newObj) {
      const keys = Array.from(new Set([...Object.keys(oldObj || {}), ...Object.keys(newObj || {})]));
      return (
        <div className="space-y-1 max-w-[175px] 2xl:max-w-[235px]">
          {keys.slice(0, 2).map((k) => {
            const oldVal = oldObj && k in oldObj ? JSON.stringify(oldObj[k]).replace(/^"|"$/g, '') : undefined;
            const newVal = newObj && k in newObj ? JSON.stringify(newObj[k]).replace(/^"|"$/g, '') : undefined;
            return (
              <div key={k} className="flex items-center gap-1 text-[11px] font-mono leading-tight">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">{k}:</span>
                {oldVal !== undefined && (
                  <>
                    <span className="text-rose-700 dark:text-rose-400 line-through truncate max-w-[58px] 2xl:max-w-[78px]">
                      {oldVal}
                    </span>
                    <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                  </>
                )}
                {newVal !== undefined && (
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium truncate max-w-[76px] 2xl:max-w-[105px]">
                    {newVal}
                  </span>
                )}
              </div>
            );
          })}
          {keys.length > 2 && (
            <span className="text-[11px] font-mono text-slate-400">+{keys.length - 2} fields</span>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-0.5 max-w-[175px] 2xl:max-w-[225px] font-mono text-[11px]">
        {log.oldValues && <div className="text-rose-600 dark:text-rose-400 truncate">- {log.oldValues}</div>}
        {log.newValues && <div className="text-emerald-700 dark:text-emerald-400 truncate">+ {log.newValues}</div>}
      </div>
    );
  };

  return (
    <div className={adminPageCls} data-testid="admin-audit-logs-page">
      <AdminHeader
        title={isVi ? 'Nhật ký Audit & Email Giao dịch' : 'System Audit Trail & Email Logs'}
        subtitle={
          isVi
            ? 'Giám sát minh bạch thao tác quản trị, lịch sử thay đổi dữ liệu (cũ → mới), IP và trạng thái gửi email.'
            : 'Inspect immutable admin actions, before/after JSON payloads, IP addresses, and email delivery status.'
        }
        rightSlot={
          <>
            <button type="button" onClick={exportActiveTabCsv} className={adminBtnSecondary}>
              <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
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
            <button type="button" onClick={loadLogs} disabled={loading} className={adminBtnPrimary}>
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{isVi ? 'Làm mới' : 'Refresh'}</span>
            </button>
          </>
        }
      />

      {/* Unified 4-cell Metric Strip */}
      <AdminMetricStrip
        items={[
          {
            key: 'audits',
            label: isVi ? 'Sự kiện Audit' : 'Total audit events',
            value: stats.totalAudits,
            meta: isVi ? 'Nhật ký bảo mật không sửa xóa' : 'Immutable security log',
            active: activeTab === 'audit' && !hasAuditFilters,
            onClick: () => {
              setActiveTab('audit');
              resetAuditFilters();
            },
          },
          {
            key: 'security',
            label: isVi ? 'Bảo mật & RBAC' : 'RBAC & security',
            value: stats.securityEvents,
            meta: isVi ? 'Thay đổi quyền & tài khoản' : 'Role & account changes',
            active: activeTab === 'audit' && entityFilter === 'users',
            onClick: () => {
              setActiveTab('audit');
              setEntityFilter((prev) => (prev === 'users' ? 'ALL' : 'users'));
              setActionQuickFilter('ALL');
              auditPagination.resetPage();
            },
          },
          {
            key: 'moderation',
            label: isVi ? 'Thao tác kiểm duyệt' : 'Moderation actions',
            value: stats.moderationEvents,
            meta: isVi ? 'Công ty, tin tuyển & đánh giá' : 'Companies, jobs & reviews',
            active: activeTab === 'audit' && actionQuickFilter === 'MODERATION',
            onClick: () => {
              setActiveTab('audit');
              setEntityFilter('ALL');
              setActionQuickFilter((prev) => (prev === 'MODERATION' ? 'ALL' : 'MODERATION'));
              auditPagination.resetPage();
            },
          },
          {
            key: 'emails',
            label: isVi ? 'Email đã gửi' : 'Emails sent',
            value: stats.sentEmails,
            tone: stats.failedEmails > 0 ? 'rose' : 'emerald',
            meta:
              stats.failedEmails > 0
                ? isVi
                  ? `${allEmailLogs.length} bản ghi · ${stats.failedEmails} lỗi gửi`
                  : `${allEmailLogs.length} total · ${stats.failedEmails} failed`
                : isVi
                ? `Tổng ${allEmailLogs.length} bản ghi email`
                : `${allEmailLogs.length} total email logs`,
            active: activeTab === 'email',
            onClick: () => setActiveTab('email'),
          },
        ]}
      />

      {error && <ErrorBox message={error} onRetry={loadLogs} />}

      {/* Unified Panel: Attached Underline Sub-Tabs + Filter Toolbar + Dense Table */}
      <div className={`${adminSurfaceCls} overflow-hidden`}>
        <div className="px-4 border-b border-slate-200/85 dark:border-slate-800 flex items-center gap-4 sm:gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            data-testid="subtab-audit-logs"
            className={`relative py-3 text-xs sm:text-[13.5px] inline-flex items-center gap-1.5 sm:gap-2 border-b-2 -mb-px transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              activeTab === 'audit'
                ? 'border-emerald-600 dark:border-emerald-400 text-slate-950 dark:text-[#F2EFE9] font-semibold'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <FileSearch className="w-4 h-4 stroke-[1.6] shrink-0" />
            <span className="sm:hidden">{isVi ? 'Thao tác' : 'Audit logs'}</span>
            <span className="hidden sm:inline">{isVi ? 'Nhật ký Thao tác' : 'System Audit Logs'}</span>
            <span className="px-1.5 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
              {filteredAuditLogs.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('email')}
            data-testid="subtab-email-logs"
            className={`relative py-3 text-xs sm:text-[13.5px] inline-flex items-center gap-1.5 sm:gap-2 border-b-2 -mb-px transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              activeTab === 'email'
                ? 'border-emerald-600 dark:border-emerald-400 text-slate-950 dark:text-[#F2EFE9] font-semibold'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <Mail className="w-4 h-4 stroke-[1.6] shrink-0" />
            <span className="sm:hidden">{isVi ? 'Email giao dịch' : 'Emails'}</span>
            <span className="hidden sm:inline">{isVi ? 'Nhật ký Email Giao dịch' : 'Transactional Emails'}</span>
            <span className="px-1.5 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
              {filteredEmailLogs.length}
            </span>
          </button>
        </div>

        {loading && allAuditLogs.length === 0 && allEmailLogs.length === 0 ? (
          <PageLoader />
        ) : activeTab === 'audit' ? (
          /* ================= TAB 1: AUDIT LOGS ================= */
          <div>
            <div className="p-3.5 border-b border-slate-200/80 dark:border-slate-800 space-y-2.5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                <div className="md:col-span-6 relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => {
                      setKeyword(e.target.value);
                      auditPagination.resetPage();
                    }}
                    aria-label={isVi ? 'Tìm kiếm nhật ký kiểm toán' : 'Search audit logs'}
                    placeholder={
                      isVi
                        ? 'Tìm theo hành động, người thực hiện, email, IP hoặc JSON...'
                        : 'Search by action, actor, email, IP, or JSON payload...'
                    }
                    className={`${adminInputCls} pl-9 pr-8`}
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
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="md:col-span-4">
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
                    <option value="ALL">{isVi ? 'Mọi phân hệ dữ liệu' : 'All data entities'}</option>
                    <option value="users">{isVi ? 'users — Tài khoản & RBAC' : 'users — Accounts & RBAC'}</option>
                    <option value="companies">{isVi ? 'companies — Doanh nghiệp' : 'companies — Enterprises'}</option>
                    <option value="jobs">{isVi ? 'jobs — Tin tuyển dụng' : 'jobs — Job postings'}</option>
                    <option value="company_reviews">
                      {isVi ? 'company_reviews — Đánh giá' : 'company_reviews — Reviews'}
                    </option>
                    <option value="skills">{isVi ? 'skills — Từ điển kỹ năng' : 'skills — Skill taxonomy'}</option>
                    <option value="job_applications">
                      {isVi ? 'job_applications — Đơn ứng tuyển' : 'job_applications — Applications'}
                    </option>
                  </select>
                </div>

                <div className="md:col-span-2 flex items-center justify-end">
                  {hasAuditFilters ? (
                    <button type="button" onClick={resetAuditFilters} className={`${adminBtnSecondary} w-full`}>
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isVi ? 'Đặt lại' : 'Reset'}</span>
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap px-1">
                      {isVi ? `${filteredAuditLogs.length} bản ghi` : `${filteredAuditLogs.length} events`}
                    </span>
                  )}
                </div>
              </div>

              {/* Compact Event Type Quick Filters */}
              <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                {[
                  { code: 'ALL', label: isVi ? 'Mọi sự kiện' : 'All events' },
                  { code: 'USER_STATUS', label: isVi ? 'Trạng thái User' : 'User status' },
                  { code: 'USER_ROLES', label: isVi ? 'Phân quyền RBAC' : 'RBAC roles' },
                  { code: 'COMPANY', label: isVi ? 'Xác minh DN' : 'Company verify' },
                  { code: 'JOB', label: isVi ? 'Kiểm duyệt Tin' : 'Job mod' },
                  { code: 'REVIEW', label: isVi ? 'Đánh giá' : 'Review mod' },
                  { code: 'SKILL', label: isVi ? 'Kỹ năng AI' : 'Skill taxonomy' },
                ].map((pill) => (
                  <button
                    key={pill.code}
                    type="button"
                    onClick={() => {
                      setActionQuickFilter(pill.code);
                      auditPagination.resetPage();
                    }}
                    className={`h-7 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      actionQuickFilter === pill.code
                        ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513]'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredAuditLogs.length === 0 ? (
              <EmptyState
                flat
                title={isVi ? 'Không tìm thấy bản ghi Audit phù hợp' : 'No matching audit log entries'}
                description={
                  isVi ? 'Thử đổi bộ lọc phân hệ hoặc từ khóa tìm kiếm.' : 'Try changing the entity filter or search keyword.'
                }
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={adminTableHeadCls}>
                        <th className="py-2.5 pl-3.5 pr-2 2xl:pl-4 2xl:pr-2.5 font-medium whitespace-nowrap">
                          {isVi ? 'Thời gian / IP' : 'Timestamp / IP'}
                        </th>
                        <th className="py-2.5 px-2 2xl:px-2.5 font-medium whitespace-nowrap">
                          {isVi ? 'Người thực hiện' : 'Actor'}
                        </th>
                        <th className="py-2.5 px-2 2xl:px-2.5 font-medium whitespace-nowrap">{isVi ? 'Sự kiện' : 'Action'}</th>
                        <th className="py-2.5 px-2 2xl:px-2.5 font-medium whitespace-nowrap">{isVi ? 'Đối tượng' : 'Target'}</th>
                        <th className="py-2.5 px-2 2xl:px-2.5 font-medium whitespace-nowrap">
                          {isVi ? 'Thay đổi' : 'Changes'}
                        </th>
                        <th className="py-2.5 pl-2 pr-3.5 2xl:pl-2.5 2xl:pr-4 text-right font-medium whitespace-nowrap">
                          {isVi ? 'Chi tiết' : 'Inspect'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                      {auditPagination.pageItems.map((log) => (
                        <tr
                          key={log.id}
                          data-testid={`audit-log-row-${log.id}`}
                          className="hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] transition-colors"
                        >
                          <td className="py-2.5 pl-3.5 pr-2 2xl:pl-4 2xl:pr-2.5 whitespace-nowrap tabular-nums">
                            <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                              {formatAdminDateTime(log.createdAt, isVi)}
                            </div>
                            <div className="text-[11px] font-mono text-slate-400">
                              {log.ipAddress || '127.0.0.1'}
                            </div>
                          </td>

                          <td className="py-2.5 px-2 2xl:px-2.5">
                            <div className="flex items-center gap-2 min-w-[116px]">
                              <Avatar name={log.actorName || 'S'} size="w-7 h-7 text-[10px]" />
                              <div className="min-w-0">
                                <div className="font-medium text-slate-900 dark:text-[#F2EFE9] truncate text-xs max-w-[114px] 2xl:max-w-[148px]">
                                  {log.actorName}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[114px] 2xl:max-w-[148px]">
                                  {log.actorEmail}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-2.5 px-2 2xl:px-2.5 whitespace-nowrap">
                            <AdminStatusBadge tone={getActionTone(log.action)}>
                              <span className="font-mono text-[10.5px]">{log.action}</span>
                            </AdminStatusBadge>
                          </td>

                          <td className="py-2.5 px-2 2xl:px-2.5 whitespace-nowrap">
                            <span
                              className="font-mono text-xs text-slate-600 dark:text-slate-300 inline-block align-bottom truncate max-w-[118px] 2xl:max-w-[155px]"
                              title={`${log.entityName} #${log.entityId}`}
                            >
                              {log.entityName} #{log.entityId}
                            </span>
                          </td>

                          <td className="py-2.5 px-2 2xl:px-2.5">{renderDiffSummary(log)}</td>

                          <td className="py-2.5 pl-2 pr-3.5 2xl:pl-2.5 2xl:pr-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setInspectingAudit(log)}
                              className={adminRowBtn}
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
              </>
            )}
          </div>
        ) : (
          /* ================= TAB 2: EMAIL LOGS ================= */
          <div>
            <div className="p-3.5 border-b border-slate-200/80 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
              <div className="md:col-span-7 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={emailKeyword}
                  onChange={(e) => {
                    setEmailKeyword(e.target.value);
                    emailPagination.resetPage();
                  }}
                  aria-label={isVi ? 'Tìm kiếm nhật ký email' : 'Search email logs'}
                  placeholder={
                    isVi
                      ? 'Tìm theo email người nhận, tiêu đề, template hoặc thông báo lỗi...'
                      : 'Search by recipient, subject, template, or error message...'
                  }
                  className={`${adminInputCls} pl-9 pr-8`}
                />
                {emailKeyword && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmailKeyword('');
                      emailPagination.resetPage();
                    }}
                    aria-label={isVi ? 'Xóa từ khóa' : 'Clear search'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="md:col-span-3">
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
                    {isVi ? `Mọi trạng thái (${allEmailLogs.length})` : `All statuses (${allEmailLogs.length})`}
                  </option>
                  <option value="SENT">
                    {isVi ? `Đã gửi — SENT (${stats.sentEmails})` : `SENT (${stats.sentEmails})`}
                  </option>
                  <option value="FAILED">
                    {isVi ? `Lỗi gửi — FAILED (${stats.failedEmails})` : `FAILED (${stats.failedEmails})`}
                  </option>
                  <option value="DISABLED">{isVi ? 'Đã tắt — DISABLED' : 'DISABLED'}</option>
                </select>
              </div>

              <div className="md:col-span-2 flex items-center justify-end">
                {hasEmailFilters ? (
                  <button type="button" onClick={resetEmailFilters} className={`${adminBtnSecondary} w-full`}>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Đặt lại' : 'Reset'}</span>
                  </button>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap px-1">
                    {isVi ? `${filteredEmailLogs.length} email` : `${filteredEmailLogs.length} emails`}
                  </span>
                )}
              </div>
            </div>

            {filteredEmailLogs.length === 0 ? (
              <EmptyState
                flat
                title={isVi ? 'Không có bản ghi email giao dịch nào khớp bộ lọc' : 'No matching email logs'}
                description={isVi ? 'Thử đổi trạng thái hoặc từ khóa tìm kiếm.' : 'Try changing the status filter or search query.'}
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={adminTableHeadCls}>
                        <th className="py-2.5 pl-4 pr-3 font-medium whitespace-nowrap">{isVi ? 'Thời gian' : 'Timestamp'}</th>
                        <th className="py-2.5 px-3 font-medium whitespace-nowrap">{isVi ? 'Người nhận' : 'Recipient'}</th>
                        <th className="py-2.5 px-3 font-medium whitespace-nowrap">{isVi ? 'Tiêu đề' : 'Subject'}</th>
                        <th className="py-2.5 px-3 font-medium whitespace-nowrap">Template / Ref</th>
                        <th className="py-2.5 px-3 font-medium whitespace-nowrap">{isVi ? 'Trạng thái' : 'Status'}</th>
                        <th className="py-2.5 pl-3 pr-4 text-right font-medium whitespace-nowrap">
                          {isVi ? 'Chi tiết' : 'Inspect'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                      {emailPagination.pageItems.map((em) => (
                        <tr key={em.id} className="hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] transition-colors">
                          <td className="py-2.5 pl-4 pr-3 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {formatAdminDateTime(em.createdAt, isVi)}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-[#F2EFE9] whitespace-nowrap">
                            {em.toEmail}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 dark:text-slate-200 max-w-md xl:max-w-lg">
                            <div className="line-clamp-1" title={em.subject}>{em.subject}</div>
                            {em.errorMessage && (
                              <div className="mt-0.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 truncate">
                                {em.errorMessage}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className="font-mono text-xs text-slate-700 dark:text-slate-300 block">
                              {em.template}
                            </span>
                            {em.referenceType && (
                              <span className="text-[11px] font-mono text-slate-400">
                                {em.referenceType} #{em.referenceId}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">{renderEmailStatusBadge(em.status)}</td>
                          <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setInspectingEmail(em)}
                              aria-label={isVi ? `Xem chi tiết email #${em.id}` : `Inspect email #${em.id}`}
                              className={adminRowBtn}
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
              </>
            )}
          </div>
        )}
      </div>

      {/* Audit Event JSON Diff Inspector Modal */}
      {inspectingAudit && (
        <AdminModal
          title={`${isVi ? 'Chi tiết sự kiện Audit' : 'Audit event inspector'} #${inspectingAudit.id}`}
          subtitle={`${inspectingAudit.action} · ${inspectingAudit.entityName} #${inspectingAudit.entityId}`}
          icon={
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          }
          onClose={() => setInspectingAudit(null)}
          maxWidth="2xl"
          footer={
            <>
              <button
                type="button"
                onClick={() => handleCopyAuditJson(inspectingAudit)}
                data-testid="audit-copy-json-btn"
                className={adminBtnSecondary}
              >
                {copiedAuditJson ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{isVi ? 'Đã sao chép JSON' : 'Copied JSON'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Sao chép JSON' : 'Copy JSON'}</span>
                  </>
                )}
              </button>
              <button type="button" onClick={() => setInspectingAudit(null)} className={adminBtnPrimary}>
                {isVi ? 'Đóng' : 'Close'}
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-y border-slate-200/80 dark:border-slate-800 text-xs">
              <div className="min-w-0">
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Người thực hiện' : 'Actor'}</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-[#F2EFE9] truncate">
                  {inspectingAudit.actorName}
                </dd>
                <dd className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{inspectingAudit.actorEmail}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Thời gian ghi nhận' : 'Timestamp'}</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-[#F2EFE9] tabular-nums">
                  {formatAdminDateTime(inspectingAudit.createdAt, isVi)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Địa chỉ IP' : 'IP address'}</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-[#F2EFE9]">
                  {inspectingAudit.ipAddress || '127.0.0.1'}
                </dd>
              </div>
            </dl>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/35 dark:bg-rose-950/20 p-3">
                <span className="text-[11.5px] font-medium text-rose-700 dark:text-rose-400 block mb-2">
                  {isVi ? 'Trạng thái cũ (Old JSON)' : 'Previous state (Old JSON)'}
                </span>
                <pre className="text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words max-h-64 overflow-y-auto leading-relaxed">
                  {formatPrettyJson(inspectingAudit.oldValues)}
                </pre>
              </div>

              <div className="rounded-lg border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/35 dark:bg-emerald-950/20 p-3">
                <span className="text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400 block mb-2">
                  {isVi ? 'Trạng thái mới (New JSON)' : 'Updated state (New JSON)'}
                </span>
                <pre className="text-xs font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words max-h-64 overflow-y-auto leading-relaxed">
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
          title={`${isVi ? 'Chi tiết Email giao dịch' : 'Transactional email details'} #${inspectingEmail.id}`}
          subtitle={formatAdminDateTime(inspectingEmail.createdAt, isVi)}
          icon={
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
          }
          onClose={() => setInspectingEmail(null)}
          maxWidth="lg"
          footer={
            <>
              <div>{renderEmailStatusBadge(inspectingEmail.status)}</div>
              <button type="button" onClick={() => setInspectingEmail(null)} className={adminBtnPrimary}>
                {isVi ? 'Đóng' : 'Close'}
              </button>
            </>
          }
        >
          <div className="space-y-4 text-xs">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 py-3 border-y border-slate-200/80 dark:border-slate-800">
              <div className="sm:col-span-2">
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Người nhận (To)' : 'Recipient (To)'}</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-[#F2EFE9] break-all">
                  {inspectingEmail.toEmail}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Tiêu đề Email' : 'Subject'}</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-[#F2EFE9] leading-snug">
                  {inspectingEmail.subject}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Template</dt>
                <dd className="mt-0.5 font-mono text-slate-800 dark:text-slate-200 break-all">
                  {inspectingEmail.template}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Tham chiếu' : 'Reference'}</dt>
                <dd className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">
                  {inspectingEmail.referenceType
                    ? `${inspectingEmail.referenceType} #${inspectingEmail.referenceId ?? 0}`
                    : 'SYSTEM'}
                </dd>
              </div>
            </dl>

            {inspectingEmail.errorMessage && (
              <div className="rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50/60 dark:bg-rose-950/35 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>{isVi ? 'Chi tiết lỗi gửi (Error Message)' : 'Delivery error message'}</span>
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
