import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Globe,
  PauseCircle,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { adminApi, exportApi } from '../../lib/api';
import type { AdminCompany, AdminJob } from '../../lib/types';
import { CompanyAvatar, EmptyState, ErrorBox, PageLoader } from '../../components/ui/primitives';
import { ExportMenu } from '../../components/ui/ExportMenu';
import { daysLeft, formatDate, getCityLabel, getExpLevels, getJobTypes, label, toLines } from '../../lib/format';
import { usePageTitle } from '../../lib/usePageTitle';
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
  adminRowBtnDanger,
  adminRowBtnSolid,
  adminRowBtnWarn,
  adminSelectCls,
  adminSurfaceCls,
  adminTableHeadCls,
  formatAdminJobSalary,
  useClientPagination,
  type AdminStatusTone,
} from './adminShared';
import { useLanguage } from '../../i18n/LanguageContext';

const COMPANIES_PAGE_SIZE = 10;
const JOBS_PAGE_SIZE = 12;

export const AdminModerationPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const lang: 'vi' | 'en' = language === 'en' ? 'en' : 'vi';
  usePageTitle(isVi ? 'Kiểm duyệt Doanh nghiệp & Tin tuyển dụng' : 'Company Verification & Job Moderation');

  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'jobs' ? 'jobs' : 'companies';
  const initialStatus = searchParams.get('status') || 'ALL';

  const [activeTab, setActiveTab] = useState<'companies' | 'jobs'>(initialTab);
  const [allCompanies, setAllCompanies] = useState<AdminCompany[]>([]);
  const [allJobs, setAllJobs] = useState<AdminJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [companyKeyword, setCompanyKeyword] = useState('');
  const [verificationFilter, setVerificationFilter] = useState(initialTab === 'companies' ? initialStatus : 'ALL');
  const [jobKeyword, setJobKeyword] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState(initialTab === 'jobs' ? initialStatus : 'ALL');

  // Dossier / Preview Modals
  const [inspectingCompany, setInspectingCompany] = useState<AdminCompany | null>(null);
  const [companyNote, setCompanyNote] = useState('');
  const [inspectingJob, setInspectingJob] = useState<AdminJob | null>(null);
  const [jobReason, setJobReason] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  const jobTypesMap = getJobTypes(lang);
  const expLevelsMap = getExpLevels(lang);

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

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [compList, jobList] = await Promise.all([adminApi.getCompanies(), adminApi.getJobs()]);
      setAllCompanies(compList);
      setAllJobs(jobList);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredCompanies = useMemo(() => {
    const q = companyKeyword.trim().toLowerCase();
    return allCompanies.filter((c) => {
      if (verificationFilter !== 'ALL' && c.verificationStatus !== verificationFilter) return false;
      if (!q) return true;
      return (
        c.name?.toLowerCase().includes(q) ||
        c.industry?.toLowerCase().includes(q) ||
        c.city?.toLowerCase().includes(q) ||
        c.taxCode?.toLowerCase().includes(q) ||
        String(c.id) === q.replace('#', '')
      );
    });
  }, [allCompanies, companyKeyword, verificationFilter]);

  const filteredJobs = useMemo(() => {
    const q = jobKeyword.trim().toLowerCase();
    return allJobs.filter((j) => {
      if (jobStatusFilter === 'NON_PUBLISHED') {
        if (j.status === 'PUBLISHED') return false;
      } else if (jobStatusFilter !== 'ALL' && j.status !== jobStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        j.title?.toLowerCase().includes(q) ||
        j.companyName?.toLowerCase().includes(q) ||
        j.locationCity?.toLowerCase().includes(q) ||
        String(j.id) === q.replace('#', '')
      );
    });
  }, [allJobs, jobKeyword, jobStatusFilter]);

  const companyPagination = useClientPagination(filteredCompanies, COMPANIES_PAGE_SIZE);
  const jobPagination = useClientPagination(filteredJobs, JOBS_PAGE_SIZE);

  const stats = useMemo(() => {
    const verifiedComps = allCompanies.filter((c) => c.verificationStatus === 'VERIFIED').length;
    const pendingComps = allCompanies.filter((c) => c.verificationStatus === 'PENDING').length;
    const publishedJobs = allJobs.filter((j) => j.status === 'PUBLISHED').length;
    const nonPublishedJobs = allJobs.filter((j) => j.status !== 'PUBLISHED').length;
    return { verifiedComps, pendingComps, publishedJobs, nonPublishedJobs };
  }, [allCompanies, allJobs]);

  const verifyStatusText = (status: string) => {
    switch (status) {
      case 'VERIFIED':
        return isVi ? 'Đã xác minh' : 'Verified';
      case 'PENDING':
        return isVi ? 'Chờ thẩm định' : 'Pending';
      case 'REJECTED':
        return isVi ? 'Từ chối' : 'Rejected';
      default:
        return status;
    }
  };

  const verifyStatusTone = (status: string): AdminStatusTone => {
    if (status === 'VERIFIED') return 'emerald';
    if (status === 'PENDING') return 'amber';
    if (status === 'REJECTED') return 'rose';
    return 'slate';
  };

  const jobStatusText = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return isVi ? 'Đang hiển thị' : 'Published';
      case 'PENDING_APPROVAL':
        return isVi ? 'Chờ duyệt' : 'Pending approval';
      case 'PAUSED':
        return isVi ? 'Tạm dừng' : 'Paused';
      case 'CLOSED':
        return isVi ? 'Đã đóng' : 'Closed';
      case 'DRAFT':
        return isVi ? 'Bản nháp' : 'Draft';
      case 'EXPIRED':
        return isVi ? 'Hết hạn' : 'Expired';
      default:
        return status;
    }
  };

  const jobStatusTone = (status: string): AdminStatusTone => {
    if (status === 'PUBLISHED') return 'emerald';
    if (status === 'PAUSED' || status === 'PENDING_APPROVAL') return 'amber';
    if (status === 'CLOSED' || status === 'EXPIRED') return 'rose';
    return 'slate';
  };

  const handleVerifyCompany = async (comp: AdminCompany, nextStatus: string, customNote?: string) => {
    setBusyAction(true);
    setError(null);
    const noteText =
      customNote?.trim() ||
      (isVi
        ? `Xác minh doanh nghiệp (${verifyStatusText(nextStatus)}) bởi Quản trị viên`
        : `Enterprise verification updated to ${nextStatus} by System Administrator`);
    try {
      const updated = await adminApi.verifyCompany(comp.id, nextStatus, noteText);
      setAllCompanies((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      // Rejecting a company auto-pauses its published jobs on the backend — sync jobs immediately
      if (nextStatus === 'REJECTED') {
        setAllJobs((prev) =>
          prev.map((j) => (j.companyId === comp.id && j.status === 'PUBLISHED' ? { ...j, status: 'PAUSED' } : j))
        );
      }
      if (inspectingCompany?.id === updated.id) {
        setInspectingCompany(null);
      }
      showToast(
        isVi
          ? `Đã cập nhật trạng thái xác minh "${comp.name}" sang ${verifyStatusText(nextStatus)}`
          : `Updated verification status for "${comp.name}" to ${verifyStatusText(nextStatus)}`
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyAction(false);
    }
  };

  const handleModerateJob = async (job: AdminJob, nextStatus: string, customReason?: string) => {
    setBusyAction(true);
    setError(null);
    const reasonText =
      customReason?.trim() ||
      (isVi
        ? `Kiểm duyệt tin đăng (${jobStatusText(nextStatus)}) bởi Quản trị viên`
        : `Job posting moderated to ${nextStatus} by System Administrator`);
    try {
      const updated = await adminApi.moderateJob(job.id, nextStatus, reasonText);
      setAllJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
      if (inspectingJob?.id === updated.id) {
        setInspectingJob(null);
      }
      showToast(
        isVi
          ? `Đã chuyển trạng thái tin "${job.title}" sang ${jobStatusText(nextStatus)}`
          : `Updated job posting "${job.title}" status to ${jobStatusText(nextStatus)}`
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyAction(false);
    }
  };

  const companyNotePresets = isVi
    ? [
        'Đã đối chiếu Mã số thuế và giấy phép kinh doanh hợp lệ',
        'Yêu cầu bổ sung thông tin pháp lý / website doanh nghiệp',
        'Hồ sơ không đạt tiêu chuẩn xác minh đối tác',
      ]
    : [
        'Verified enterprise tax code and domain ownership',
        'Requested additional business registration documents',
        'Profile does not meet partner verification guidelines',
      ];

  const jobReasonPresets = isVi
    ? [
        'Nội dung JD minh bạch, đạt tiêu chuẩn hiển thị',
        'Tạm dừng để yêu cầu làm rõ mức lương / quyền lợi',
        'Đóng tin do vi phạm quy định đăng tuyển',
      ]
    : [
        'Job description meets quality and transparency standards',
        'Paused pending clarification of salary or requirements',
        'Closed due to recruitment policy violation',
      ];

  const hasCompanyFilters = Boolean(companyKeyword.trim() || verificationFilter !== 'ALL');
  const hasJobFilters = Boolean(jobKeyword.trim() || jobStatusFilter !== 'ALL');

  const isJobExpired = (j: AdminJob) => {
    const left = daysLeft(j.deadline);
    return left !== null && left < 0;
  };

  return (
    <div className={adminPageCls} data-testid="admin-moderation-page">
      <AdminHeader
        title={isVi ? 'Kiểm duyệt Doanh nghiệp & Tin tuyển dụng' : 'Company Verification & Job Moderation'}
        subtitle={
          isVi
            ? 'Thẩm định hồ sơ pháp lý doanh nghiệp đối tác (Mã số thuế, Website) và duyệt hiển thị tin tuyển dụng toàn sàn.'
            : 'Verify enterprise legal profiles (Tax Code, Website) and moderate job postings across the platform.'
        }
        rightSlot={
          <>
            <ExportMenu
              testId={`export-admin-${activeTab}`}
              onExportCsv={(l) =>
                activeTab === 'companies'
                  ? exportApi.adminCompanies(l, {
                      keyword: companyKeyword.trim() || undefined,
                      verificationStatus: verificationFilter !== 'ALL' ? verificationFilter : undefined,
                    })
                  : exportApi.adminJobs(l, {
                      keyword: jobKeyword.trim() || undefined,
                      status:
                        jobStatusFilter !== 'ALL' && jobStatusFilter !== 'NON_PUBLISHED'
                          ? jobStatusFilter
                          : undefined,
                    })
              }
            />
            <button type="button" onClick={loadData} disabled={loading} className={adminBtnPrimary}>
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{isVi ? 'Làm mới' : 'Refresh'}</span>
            </button>
          </>
        }
      />

      {/* Unified 4-cell Metric Strip (interactive cross-tab quick filters) */}
      <AdminMetricStrip
        items={[
          {
            key: 'verified',
            label: isVi ? 'DN đã xác minh' : 'Verified enterprises',
            value: stats.verifiedComps,
            meta: isVi ? `Trên tổng ${allCompanies.length} công ty` : `Out of ${allCompanies.length} companies`,
            tone: 'emerald',
            active: activeTab === 'companies' && verificationFilter === 'VERIFIED',
            onClick: () => {
              setActiveTab('companies');
              setVerificationFilter((v) => (v === 'VERIFIED' ? 'ALL' : 'VERIFIED'));
              companyPagination.resetPage();
            },
          },
          {
            key: 'pending',
            label: isVi ? 'Chờ thẩm định' : 'Pending review',
            value: stats.pendingComps,
            meta: isVi ? 'Hồ sơ pháp lý cần duyệt' : 'Awaiting legal review',
            tone: stats.pendingComps > 0 ? 'amber' : 'neutral',
            active: activeTab === 'companies' && verificationFilter === 'PENDING',
            onClick: () => {
              setActiveTab('companies');
              setVerificationFilter((v) => (v === 'PENDING' ? 'ALL' : 'PENDING'));
              companyPagination.resetPage();
            },
          },
          {
            key: 'published',
            label: isVi ? 'Tin đang mở' : 'Published jobs',
            value: stats.publishedJobs,
            meta: isVi ? `Trên tổng ${allJobs.length} tin đăng` : `Out of ${allJobs.length} total jobs`,
            active: activeTab === 'jobs' && jobStatusFilter === 'PUBLISHED',
            onClick: () => {
              setActiveTab('jobs');
              setJobStatusFilter((s) => (s === 'PUBLISHED' ? 'ALL' : 'PUBLISHED'));
              jobPagination.resetPage();
            },
          },
          {
            key: 'nonpub',
            label: isVi ? 'Tạm dừng / Đóng / Chờ' : 'Non-public jobs',
            value: stats.nonPublishedJobs,
            meta: isVi ? 'Tin không hiển thị công khai' : 'Paused, closed, or pending',
            tone: stats.nonPublishedJobs > 0 ? 'amber' : 'neutral',
            active:
              activeTab === 'jobs' &&
              (jobStatusFilter === 'NON_PUBLISHED' || (jobStatusFilter !== 'ALL' && jobStatusFilter !== 'PUBLISHED')),
            onClick: () => {
              setActiveTab('jobs');
              setJobStatusFilter((s) => (s === 'NON_PUBLISHED' ? 'ALL' : 'NON_PUBLISHED'));
              jobPagination.resetPage();
            },
          },
        ]}
      />

      <AdminToastBanner message={toast} onDismiss={() => setToast(null)} testId="admin-moderation-toast" />
      {error && <ErrorBox message={error} onRetry={loadData} />}

      {/* Unified Panel: Attached Underline Tabs + Filter Bar + High-Density Enterprise Table */}
      <div className={`${adminSurfaceCls} overflow-hidden`}>
        {/* Clean Underline Tab Bar */}
        <div className="px-4 border-b border-slate-200/85 dark:border-slate-800 flex items-center gap-4 sm:gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('companies')}
            data-testid="moderation-subtab-companies"
            className={`relative py-3 text-xs sm:text-[13.5px] inline-flex items-center gap-1.5 sm:gap-2 border-b-2 -mb-px transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              activeTab === 'companies'
                ? 'border-emerald-600 dark:border-emerald-400 text-slate-950 dark:text-[#F2EFE9] font-semibold'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <Building2 className="w-4 h-4 stroke-[1.6] shrink-0" />
            <span className="sm:hidden">{isVi ? 'Doanh nghiệp' : 'Companies'}</span>
            <span className="hidden sm:inline">{isVi ? 'Xác minh Doanh nghiệp' : 'Company verification'}</span>
            <span className="px-1.5 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
              {filteredCompanies.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('jobs')}
            data-testid="moderation-subtab-jobs"
            className={`relative py-3 text-xs sm:text-[13.5px] inline-flex items-center gap-1.5 sm:gap-2 border-b-2 -mb-px transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              activeTab === 'jobs'
                ? 'border-emerald-600 dark:border-emerald-400 text-slate-950 dark:text-[#F2EFE9] font-semibold'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium'
            }`}
          >
            <Briefcase className="w-4 h-4 stroke-[1.6] shrink-0" />
            <span className="sm:hidden">{isVi ? 'Tin tuyển dụng' : 'Jobs'}</span>
            <span className="hidden sm:inline">{isVi ? 'Kiểm duyệt Tin tuyển dụng' : 'Job moderation'}</span>
            <span className="px-1.5 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
              {filteredJobs.length}
            </span>
          </button>
        </div>

        {loading && allCompanies.length === 0 && allJobs.length === 0 ? (
          <PageLoader />
        ) : activeTab === 'companies' ? (
          /* ================= TAB 1: COMPANIES VERIFICATION TABLE ================= */
          <div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                companyPagination.resetPage();
              }}
              className="p-3.5 border-b border-slate-200/80 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
            >
              <div className="md:col-span-7 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={companyKeyword}
                  onChange={(e) => {
                    setCompanyKeyword(e.target.value);
                    companyPagination.resetPage();
                  }}
                  placeholder={
                    isVi
                      ? 'Tìm doanh nghiệp theo tên, mã số thuế, ngành nghề hoặc thành phố...'
                      : 'Search companies by name, tax code, industry, or city...'
                  }
                  aria-label={isVi ? 'Tìm doanh nghiệp' : 'Search companies'}
                  className={`${adminInputCls} pl-9 pr-8`}
                />
                {companyKeyword && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompanyKeyword('');
                      companyPagination.resetPage();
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
                  value={verificationFilter}
                  onChange={(e) => {
                    setVerificationFilter(e.target.value);
                    companyPagination.resetPage();
                  }}
                  aria-label={isVi ? 'Lọc trạng thái xác minh' : 'Filter verification status'}
                  className={adminSelectCls}
                  data-testid="company-verification-filter"
                >
                  <option value="ALL">{isVi ? 'Tất cả trạng thái' : 'All statuses'}</option>
                  <option value="VERIFIED">{isVi ? 'Đã xác minh (VERIFIED)' : 'Verified'}</option>
                  <option value="PENDING">{isVi ? 'Chờ thẩm định (PENDING)' : 'Pending review'}</option>
                  <option value="REJECTED">{isVi ? 'Đã từ chối (REJECTED)' : 'Rejected'}</option>
                </select>
              </div>

              <div className="md:col-span-2 flex items-center justify-end">
                {hasCompanyFilters ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCompanyKeyword('');
                      setVerificationFilter('ALL');
                      companyPagination.resetPage();
                    }}
                    className={`${adminBtnSecondary} w-full`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Đặt lại' : 'Reset'}</span>
                  </button>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap px-1">
                    {isVi ? `${filteredCompanies.length} doanh nghiệp` : `${filteredCompanies.length} companies`}
                  </span>
                )}
              </div>
            </form>

            {filteredCompanies.length === 0 ? (
              <EmptyState
                flat
                title={isVi ? 'Không tìm thấy doanh nghiệp phù hợp' : 'No matching companies found'}
                description={
                  isVi
                    ? 'Thử đổi từ khóa tìm kiếm hoặc chọn trạng thái xác minh khác.'
                    : 'Try changing your search keyword or verification status filter.'
                }
                action={
                  hasCompanyFilters ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCompanyKeyword('');
                        setVerificationFilter('ALL');
                        companyPagination.resetPage();
                      }}
                      className={adminBtnSecondary}
                    >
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
                        <th className="py-2.5 pl-3.5 pr-2.5 2xl:px-4 font-medium whitespace-nowrap">
                          {isVi ? 'Doanh nghiệp' : 'Enterprise'}
                        </th>
                        <th className="hidden lg:table-cell py-2.5 px-2.5 2xl:px-4 font-medium whitespace-nowrap">
                          {isVi ? 'Mã số thuế' : 'Tax code'}
                        </th>
                        <th className="py-2.5 px-2.5 2xl:px-4 font-medium whitespace-nowrap">
                          {isVi ? 'Quy mô & Tin' : 'Size & jobs'}
                        </th>
                        <th className="py-2.5 px-2.5 2xl:px-4 font-medium whitespace-nowrap">
                          {isVi ? 'Trạng thái' : 'Status'}
                        </th>
                        <th className="py-2.5 pl-2.5 pr-3.5 2xl:px-4 text-right font-medium whitespace-nowrap">
                          {isVi ? 'Thao tác' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                      {companyPagination.pageItems.map((comp) => (
                        <tr
                          key={comp.id}
                          data-testid={`admin-company-card-${comp.id}`}
                          className="hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] transition-colors"
                        >
                          <td className="py-2.5 pl-3.5 pr-2.5 2xl:px-4">
                            <div className="flex items-center gap-2.5 min-w-[185px]">
                              <CompanyAvatar name={comp.name} logoUrl={comp.logoUrl} size="sm" />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setInspectingCompany(comp);
                                      setCompanyNote('');
                                    }}
                                    className="font-medium text-slate-900 dark:text-[#F2EFE9] hover:text-emerald-700 dark:hover:text-emerald-400 truncate text-left cursor-pointer max-w-[180px] xl:max-w-[215px] 2xl:max-w-[280px]"
                                  >
                                    {comp.name}
                                  </button>
                                  <Link
                                    to={`/companies/${comp.id}`}
                                    className="text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 shrink-0"
                                    title={isVi ? 'Mở trang công ty' : 'Open public profile'}
                                    aria-label={isVi ? `Mở trang công ty ${comp.name}` : `Open ${comp.name} profile`}
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </Link>
                                </div>
                                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                                  <span className="truncate max-w-[125px] 2xl:max-w-[165px]">
                                    {comp.industry || (isVi ? 'Chưa cập nhật' : 'N/A')}
                                  </span>
                                  <span className="whitespace-nowrap">
                                    {comp.city ? getCityLabel(comp.city, language) : '—'}
                                  </span>
                                  {comp.website && (
                                    <a
                                      href={comp.website}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                                    >
                                      <Globe className="w-3 h-3 shrink-0" />
                                      <span>Web</span>
                                    </a>
                                  )}
                                  {comp.taxCode && (
                                    <span className="lg:hidden font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                                      MST {comp.taxCode}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="hidden lg:table-cell py-2.5 px-2.5 2xl:px-4 whitespace-nowrap">
                            {comp.taxCode ? (
                              <span className="font-mono text-xs text-slate-800 dark:text-slate-200 tabular-nums">
                                {comp.taxCode}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>

                          <td className="py-2.5 px-2.5 2xl:px-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                            <div>
                              <strong className="font-semibold text-slate-900 dark:text-[#F2EFE9]">
                                {comp.jobCount}
                              </strong>{' '}
                              {isVi ? 'tin' : 'jobs'} ·{' '}
                              <strong className="font-semibold text-slate-900 dark:text-[#F2EFE9]">
                                {comp.recruiterCount}
                              </strong>{' '}
                              HR
                            </div>
                            <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                              {comp.companySize || '—'}
                            </div>
                          </td>

                          <td className="py-2.5 px-2.5 2xl:px-4 whitespace-nowrap">
                            <AdminStatusBadge tone={verifyStatusTone(comp.verificationStatus)}>
                              {verifyStatusText(comp.verificationStatus)}
                            </AdminStatusBadge>
                          </td>

                          <td className="py-2.5 pl-2.5 pr-3.5 2xl:px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1 2xl:gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setInspectingCompany(comp);
                                  setCompanyNote('');
                                }}
                                className={adminRowBtn}
                              >
                                <Eye className="w-3.5 h-3.5 shrink-0" />
                                <span>{isVi ? 'Hồ sơ' : 'Dossier'}</span>
                              </button>

                              {comp.verificationStatus !== 'VERIFIED' && (
                                <button
                                  type="button"
                                  disabled={busyAction}
                                  onClick={() => handleVerifyCompany(comp, 'VERIFIED')}
                                  data-testid={`btn-verify-company-${comp.id}`}
                                  className={adminRowBtnSolid}
                                >
                                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                                  <span>{isVi ? 'Xác minh' : 'Verify'}</span>
                                </button>
                              )}
                              <span className="hidden lg:inline-flex items-center gap-1 2xl:gap-1.5">
                                {comp.verificationStatus !== 'PENDING' && (
                                  <button
                                    type="button"
                                    disabled={busyAction}
                                    onClick={() => handleVerifyCompany(comp, 'PENDING')}
                                    data-testid={`btn-pending-company-${comp.id}`}
                                    className={adminRowBtnWarn}
                                  >
                                    <Clock className="w-3.5 h-3.5 shrink-0" />
                                    <span>{isVi ? 'Chờ duyệt' : 'Pending'}</span>
                                  </button>
                                )}
                                {comp.verificationStatus !== 'REJECTED' && (
                                  <button
                                    type="button"
                                    disabled={busyAction}
                                    onClick={() => handleVerifyCompany(comp, 'REJECTED')}
                                    data-testid={`btn-reject-company-${comp.id}`}
                                    className={adminRowBtnDanger}
                                  >
                                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                                    <span>{isVi ? 'Từ chối' : 'Reject'}</span>
                                  </button>
                                )}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <AdminPaginationBar
                  page={companyPagination.page}
                  totalPages={companyPagination.totalPages}
                  totalItems={companyPagination.totalItems}
                  pageSize={companyPagination.pageSize}
                  onChange={companyPagination.setPage}
                  itemLabelVi="doanh nghiệp"
                  itemLabelEn="companies"
                />
              </>
            )}
          </div>
        ) : (
          /* ================= TAB 2: JOBS MODERATION TABLE ================= */
          <div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                jobPagination.resetPage();
              }}
              className="p-3.5 border-b border-slate-200/80 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
            >
              <div className="md:col-span-7 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={jobKeyword}
                  onChange={(e) => {
                    setJobKeyword(e.target.value);
                    jobPagination.resetPage();
                  }}
                  placeholder={
                    isVi
                      ? 'Tìm tin tuyển dụng theo tiêu đề, công ty, thành phố hoặc #ID...'
                      : 'Search jobs by title, company, location, or #ID...'
                  }
                  aria-label={isVi ? 'Tìm tin tuyển dụng' : 'Search job postings'}
                  className={`${adminInputCls} pl-9 pr-8`}
                />
                {jobKeyword && (
                  <button
                    type="button"
                    onClick={() => {
                      setJobKeyword('');
                      jobPagination.resetPage();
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
                  value={jobStatusFilter}
                  onChange={(e) => {
                    setJobStatusFilter(e.target.value);
                    jobPagination.resetPage();
                  }}
                  aria-label={isVi ? 'Lọc trạng thái tin tuyển dụng' : 'Filter job status'}
                  className={adminSelectCls}
                  data-testid="job-moderation-status-filter"
                >
                  <option value="ALL">{isVi ? 'Mọi trạng thái' : 'All statuses'}</option>
                  <option value="PUBLISHED">{isVi ? 'Đang hiển thị (PUBLISHED)' : 'Published'}</option>
                  <option value="PENDING_APPROVAL">{isVi ? 'Chờ duyệt (PENDING)' : 'Pending approval'}</option>
                  <option value="PAUSED">{isVi ? 'Tạm dừng (PAUSED)' : 'Paused'}</option>
                  <option value="CLOSED">{isVi ? 'Đã đóng (CLOSED)' : 'Closed'}</option>
                  <option value="DRAFT">{isVi ? 'Bản nháp (DRAFT)' : 'Draft'}</option>
                  <option value="NON_PUBLISHED">{isVi ? 'Tất cả tin không công khai' : 'All non-public'}</option>
                </select>
              </div>

              <div className="md:col-span-2 flex items-center justify-end">
                {hasJobFilters ? (
                  <button
                    type="button"
                    onClick={() => {
                      setJobKeyword('');
                      setJobStatusFilter('ALL');
                      jobPagination.resetPage();
                    }}
                    className={`${adminBtnSecondary} w-full`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Đặt lại' : 'Reset'}</span>
                  </button>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap px-1">
                    {isVi ? `${filteredJobs.length} tin đăng` : `${filteredJobs.length} postings`}
                  </span>
                )}
              </div>
            </form>

            {filteredJobs.length === 0 ? (
              <EmptyState
                flat
                title={isVi ? 'Không tìm thấy tin tuyển dụng phù hợp' : 'No matching job postings found'}
                description={
                  isVi
                    ? 'Thử thay đổi từ khóa hoặc chọn trạng thái tin tuyển dụng khác.'
                    : 'Try changing your search keyword or job status filter.'
                }
                action={
                  hasJobFilters ? (
                    <button
                      type="button"
                      onClick={() => {
                        setJobKeyword('');
                        setJobStatusFilter('ALL');
                        jobPagination.resetPage();
                      }}
                      className={adminBtnSecondary}
                    >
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
                        <th className="py-2.5 pl-3.5 pr-2.5 2xl:px-4 font-medium whitespace-nowrap">
                          {isVi ? 'Tin tuyển dụng' : 'Job posting'}
                        </th>
                        <th className="py-2.5 px-2.5 2xl:px-4 font-medium whitespace-nowrap">
                          {isVi ? 'Doanh nghiệp' : 'Company'}
                        </th>
                        <th className="py-2.5 px-2.5 2xl:px-4 font-medium whitespace-nowrap">
                          {isVi ? 'Hiệu suất / Hạn' : 'Stats / Deadline'}
                        </th>
                        <th className="py-2.5 px-2.5 2xl:px-4 font-medium whitespace-nowrap">
                          {isVi ? 'Trạng thái' : 'Status'}
                        </th>
                        <th className="py-2.5 pl-2.5 pr-3.5 2xl:px-4 text-right font-medium whitespace-nowrap">
                          {isVi ? 'Thao tác' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                      {jobPagination.pageItems.map((job) => {
                        const expired = isJobExpired(job);
                        return (
                          <tr
                            key={job.id}
                            data-testid={`admin-job-row-${job.id}`}
                            className="hover:bg-[#FAF9F5] dark:hover:bg-[#23221F] transition-colors"
                          >
                            <td className="py-2.5 pl-3.5 pr-2.5 2xl:px-4">
                              <div className="font-medium text-slate-900 dark:text-[#F2EFE9] flex items-center gap-1.5 min-w-[165px]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInspectingJob(job);
                                    setJobReason('');
                                  }}
                                  className="hover:text-emerald-700 dark:hover:text-emerald-400 text-left cursor-pointer truncate max-w-[180px] xl:max-w-[190px] 2xl:max-w-[330px]"
                                  title={job.title}
                                >
                                  {job.title}
                                </button>
                                <Link
                                  to={`/jobs/${job.id}`}
                                  className="text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 shrink-0"
                                  title={isVi ? 'Mở trang việc làm' : 'Open public job'}
                                  aria-label={isVi ? `Mở tin ${job.title}` : `Open ${job.title}`}
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </Link>
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                <span className="font-mono text-[11px] text-slate-400">#{job.id}</span>
                                <span className="font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                  {formatAdminJobSalary(
                                    job.minSalary,
                                    job.maxSalary,
                                    job.currency,
                                    job.isSalaryNegotiable,
                                    isVi
                                  )}
                                </span>
                                <span className="whitespace-nowrap">{label(jobTypesMap, job.jobType)}</span>
                                <span className="whitespace-nowrap">{label(expLevelsMap, job.expLevel)}</span>
                                {job.locationCity && (
                                  <span className="whitespace-nowrap">{getCityLabel(job.locationCity, language)}</span>
                                )}
                              </div>
                            </td>

                            <td className="py-2.5 px-2.5 2xl:px-4">
                              <div className="flex items-center gap-2 min-w-[110px]">
                                <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="sm" />
                                <Link
                                  to={job.companyId ? `/companies/${job.companyId}` : '/companies'}
                                  className="text-xs font-medium text-slate-800 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 truncate max-w-[110px] xl:max-w-[116px] 2xl:max-w-[205px]"
                                  title={job.companyName}
                                >
                                  {job.companyName}
                                </Link>
                              </div>
                            </td>

                            <td className="py-2.5 px-2.5 2xl:px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                              <div>
                                {job.viewsCount ?? 0} {isVi ? 'xem' : 'views'} ·{' '}
                                <strong className="font-semibold text-slate-900 dark:text-[#F2EFE9]">
                                  {job.applicationsCount ?? 0}
                                </strong>{' '}
                                {isVi ? 'đơn' : 'apps'}
                              </div>
                              {job.deadline && (
                                <div
                                  className={`mt-0.5 text-[11px] flex items-center gap-1 ${
                                    expired ? 'text-rose-600 dark:text-rose-400 font-medium' : 'text-slate-400'
                                  }`}
                                >
                                  <Calendar className="w-3 h-3 shrink-0" />
                                  <span>
                                    {formatDate(job.deadline, lang)}
                                    {expired ? (isVi ? ' (Hết hạn)' : ' (Expired)') : ''}
                                  </span>
                                </div>
                              )}
                            </td>

                            <td className="py-2.5 px-2.5 2xl:px-4 whitespace-nowrap">
                              <AdminStatusBadge tone={jobStatusTone(job.status)}>
                                {jobStatusText(job.status)}
                              </AdminStatusBadge>
                            </td>

                            <td className="py-2.5 pl-2.5 pr-3.5 2xl:px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-1 2xl:gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInspectingJob(job);
                                    setJobReason('');
                                  }}
                                  className={adminRowBtn}
                                  title={isVi ? 'Xem nội dung JD & ghi chú kiểm duyệt' : 'Preview JD & moderation notes'}
                                >
                                  <Eye className="w-3.5 h-3.5 shrink-0" />
                                  <span>{isVi ? 'Xem JD' : 'Preview'}</span>
                                </button>

                                {job.status !== 'PUBLISHED' && (
                                  <button
                                    type="button"
                                    disabled={busyAction || expired}
                                    onClick={() => handleModerateJob(job, 'PUBLISHED')}
                                    data-testid={`btn-publish-job-${job.id}`}
                                    title={expired ? (isVi ? 'Tin đã hết hạn nộp hồ sơ' : 'Deadline expired') : undefined}
                                    className={adminRowBtnSolid}
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    <span>{isVi ? 'Duyệt' : 'Publish'}</span>
                                  </button>
                                )}
                                {job.status === 'PUBLISHED' && (
                                  <button
                                    type="button"
                                    disabled={busyAction}
                                    onClick={() => handleModerateJob(job, 'PAUSED')}
                                    data-testid={`btn-pause-job-${job.id}`}
                                    className={adminRowBtnWarn}
                                  >
                                    <PauseCircle className="w-3.5 h-3.5 shrink-0" />
                                    <span>{isVi ? 'Tạm dừng' : 'Pause'}</span>
                                  </button>
                                )}
                                {job.status !== 'CLOSED' && (
                                  <button
                                    type="button"
                                    disabled={busyAction}
                                    onClick={() => handleModerateJob(job, 'CLOSED')}
                                    data-testid={`btn-close-job-${job.id}`}
                                    className={adminRowBtnDanger}
                                  >
                                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                                    <span>{isVi ? 'Đóng' : 'Close'}</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <AdminPaginationBar
                  page={jobPagination.page}
                  totalPages={jobPagination.totalPages}
                  totalItems={jobPagination.totalItems}
                  pageSize={jobPagination.pageSize}
                  onChange={jobPagination.setPage}
                  itemLabelVi="tin tuyển dụng"
                  itemLabelEn="job postings"
                />
              </>
            )}
          </div>
        )}
      </div>

      {/* Company Legal Verification Dossier Modal */}
      {inspectingCompany && (
        <AdminModal
          title={inspectingCompany.name}
          subtitle={`${inspectingCompany.industry || (isVi ? 'Chưa cập nhật lĩnh vực' : 'Industry N/A')} · ${inspectingCompany.city ? getCityLabel(inspectingCompany.city, language) : (isVi ? 'Chưa cập nhật thành phố' : 'City N/A')}`}
          icon={<CompanyAvatar name={inspectingCompany.name} logoUrl={inspectingCompany.logoUrl} size="sm" />}
          maxWidth="2xl"
          onClose={() => setInspectingCompany(null)}
          footer={
            <>
              <Link
                to={`/companies/${inspectingCompany.id}`}
                className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <span>{isVi ? 'Mở trang công ty công khai' : 'Open public company page'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyAction || inspectingCompany.verificationStatus === 'VERIFIED'}
                  onClick={() => handleVerifyCompany(inspectingCompany, 'VERIFIED', companyNote)}
                  className={adminBtnPrimary}
                >
                  {isVi ? 'Xác minh' : 'Verify'}
                </button>
                <button
                  type="button"
                  disabled={busyAction || inspectingCompany.verificationStatus === 'PENDING'}
                  onClick={() => handleVerifyCompany(inspectingCompany, 'PENDING', companyNote)}
                  className={adminRowBtnWarn + ' !h-9 !px-3'}
                >
                  {isVi ? 'Chờ duyệt' : 'Set pending'}
                </button>
                <button
                  type="button"
                  disabled={busyAction || inspectingCompany.verificationStatus === 'REJECTED'}
                  onClick={() => handleVerifyCompany(inspectingCompany, 'REJECTED', companyNote)}
                  className={adminRowBtnDanger + ' !h-9 !px-3'}
                >
                  {isVi ? 'Từ chối' : 'Reject'}
                </button>
              </div>
            </>
          }
        >
          <div className="space-y-4">
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-y border-slate-200/80 dark:border-slate-800 text-xs tabular-nums">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Mã số thuế' : 'Tax code'}</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-[#F2EFE9]">
                  {inspectingCompany.taxCode || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Quy mô' : 'Size'}</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-[#F2EFE9]">
                  {inspectingCompany.companySize || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Hoạt động' : 'Activity'}</dt>
                <dd className="mt-0.5 font-medium text-slate-900 dark:text-[#F2EFE9]">
                  {inspectingCompany.jobCount} {isVi ? 'tin' : 'jobs'} · {inspectingCompany.recruiterCount} HR
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{isVi ? 'Trạng thái' : 'Status'}</dt>
                <dd className="mt-1">
                  <AdminStatusBadge tone={verifyStatusTone(inspectingCompany.verificationStatus)}>
                    {verifyStatusText(inspectingCompany.verificationStatus)}
                  </AdminStatusBadge>
                </dd>
              </div>
            </dl>

            {inspectingCompany.address && (
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <strong className="font-medium text-slate-900 dark:text-[#F2EFE9]">
                  {isVi ? 'Địa chỉ trụ sở: ' : 'Headquarters: '}
                </strong>
                {inspectingCompany.address}
              </div>
            )}

            {inspectingCompany.description && (
              <p className="text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                {inspectingCompany.description}
              </p>
            )}

            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                {isVi
                  ? 'Ghi chú thẩm định pháp lý (Gửi tới HR & lưu Audit)'
                  : 'Verification audit note (Sent to HR & logged)'}
              </label>
              <input
                type="text"
                value={companyNote}
                onChange={(e) => setCompanyNote(e.target.value)}
                placeholder={
                  isVi
                    ? 'VD: Đã đối chiếu Mã số thuế và giấy phép kinh doanh hợp lệ...'
                    : 'e.g. Verified enterprise tax code and official domain ownership...'
                }
                className={adminInputCls}
              />
              <div className="flex flex-wrap gap-1.5">
                {companyNotePresets.map((preset) => {
                  const active = companyNote === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCompanyNote(preset)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-300 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 dark:hover:text-emerald-300'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* Job Moderation Content Preview Modal */}
      {inspectingJob && (
        <AdminModal
          title={inspectingJob.title}
          subtitle={`${inspectingJob.companyName} · ${inspectingJob.locationCity ? getCityLabel(inspectingJob.locationCity, language) : '—'} · ${formatAdminJobSalary(
            inspectingJob.minSalary,
            inspectingJob.maxSalary,
            inspectingJob.currency,
            inspectingJob.isSalaryNegotiable,
            isVi
          )}`}
          icon={<CompanyAvatar name={inspectingJob.companyName} logoUrl={inspectingJob.companyLogo} size="sm" />}
          maxWidth="2xl"
          onClose={() => setInspectingJob(null)}
          footer={
            <>
              <Link
                to={`/jobs/${inspectingJob.id}`}
                className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <span>{isVi ? 'Mở trang tin tuyển dụng' : 'Open public job posting'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyAction || inspectingJob.status === 'PUBLISHED' || isJobExpired(inspectingJob)}
                  onClick={() => handleModerateJob(inspectingJob, 'PUBLISHED', jobReason)}
                  className={adminBtnPrimary}
                >
                  {isVi ? 'Duyệt đăng' : 'Publish'}
                </button>
                <button
                  type="button"
                  disabled={busyAction || inspectingJob.status === 'PAUSED'}
                  onClick={() => handleModerateJob(inspectingJob, 'PAUSED', jobReason)}
                  className={adminRowBtnWarn + ' !h-9 !px-3'}
                >
                  {isVi ? 'Tạm dừng' : 'Pause'}
                </button>
                <button
                  type="button"
                  disabled={busyAction || inspectingJob.status === 'CLOSED'}
                  onClick={() => handleModerateJob(inspectingJob, 'CLOSED', jobReason)}
                  className={adminRowBtnDanger + ' !h-9 !px-3'}
                >
                  {isVi ? 'Đóng tin' : 'Close'}
                </button>
              </div>
            </>
          }
        >
          <div className="space-y-4">
            {isJobExpired(inspectingJob) && (
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 text-xs font-medium text-rose-800 dark:text-rose-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {isVi
                    ? `Tin này đã hết hạn nộp hồ sơ (${formatDate(inspectingJob.deadline, lang)}). Không thể duyệt đăng công khai cho đến khi NTD gia hạn.`
                    : `This posting's deadline (${formatDate(inspectingJob.deadline, lang)}) has passed and cannot be published until extended.`}
                </span>
              </div>
            )}

            {inspectingJob.description && (
              <div>
                <h4 className="text-xs font-semibold text-slate-900 dark:text-[#F2EFE9] mb-1.5">
                  {isVi ? 'Mô tả công việc' : 'Job description'}
                </h4>
                <ul className="space-y-1 text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed pl-1">
                  {toLines(inspectingJob.description).map((line, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-2 w-1 h-1 rounded-full bg-slate-400 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {inspectingJob.requirements && (
              <div className="pt-3 border-t border-slate-200/75 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-[#F2EFE9] mb-1.5">
                  {isVi ? 'Yêu cầu ứng viên' : 'Candidate requirements'}
                </h4>
                <ul className="space-y-1 text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed pl-1">
                  {toLines(inspectingJob.requirements).map((line, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-2 w-1 h-1 rounded-full bg-slate-400 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {inspectingJob.benefits && (
              <div className="pt-3 border-t border-slate-200/75 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-slate-900 dark:text-[#F2EFE9] mb-1.5">
                  {isVi ? 'Chế độ đãi ngộ' : 'Compensation & benefits'}
                </h4>
                <ul className="space-y-1 text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed pl-1">
                  {toLines(inspectingJob.benefits).map((line, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-2 w-1 h-1 rounded-full bg-slate-400 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                {isVi
                  ? 'Ghi chú kiểm duyệt tin đăng (Gửi thông báo tới HR)'
                  : 'Moderation audit reason (Sent to recruiter)'}
              </label>
              <input
                type="text"
                value={jobReason}
                onChange={(e) => setJobReason(e.target.value)}
                placeholder={
                  isVi
                    ? 'VD: Nội dung JD rõ ràng, minh bạch mức lương và yêu cầu kỹ năng...'
                    : 'e.g. Job description meets platform quality and salary transparency standards...'
                }
                className={adminInputCls}
              />
              <div className="flex flex-wrap gap-1.5">
                {jobReasonPresets.map((preset) => {
                  const active = jobReason === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setJobReason(preset)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-300 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 dark:hover:text-emerald-300'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
};
