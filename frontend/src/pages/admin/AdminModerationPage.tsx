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
  MapPin,
  PauseCircle,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { adminApi, exportApi } from '../../lib/api';
import type { AdminCompany, AdminJob } from '../../lib/types';
import { CompanyAvatar, EmptyState, ErrorBox, PageLoader, btnPrimary, btnSecondary, inputCls } from '../../components/ui/primitives';
import { ExportMenu } from '../../components/ui/ExportMenu';
import { daysLeft, formatDate, getCityLabel, getExpLevels, getJobTypes, label, toLines } from '../../lib/format';
import { usePageTitle } from '../../lib/usePageTitle';
import { AdminHeader } from './AdminHeader';
import {
  AdminKpiCard,
  AdminModal,
  AdminPaginationBar,
  AdminToastBanner,
  adminSelectCls,
  adminSurfaceCls,
  adminTableHeadCls,
  formatAdminJobSalary,
  useClientPagination,
} from './adminShared';
import { useLanguage } from '../../i18n/LanguageContext';

const COMPANIES_PAGE_SIZE = 8;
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
  // Keep unfiltered lists so KPI cards always display accurate global totals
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
  useEffect(() => () => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
  }, []);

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

  // Client-side instant filtering (zero loading flash)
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

  // Global accurate metrics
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

  const jobStatusText = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return isVi ? 'Đang hiển thị' : 'Published';
      case 'PENDING_APPROVAL':
        return isVi ? 'Chờ duyệt' : 'Pending Approval';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6" data-testid="admin-moderation-page">
      <AdminHeader
        title={isVi ? 'Trung tâm Kiểm duyệt Doanh nghiệp & Tin tuyển dụng' : 'Company Verification & Job Moderation'}
        subtitle={
          isVi
            ? 'Thẩm định hồ sơ pháp lý doanh nghiệp đối tác (Mã số thuế, Website) và kiểm duyệt chất lượng tin đăng tuyển dụng toàn sàn.'
            : 'Verify partner enterprise legal profiles (Tax Code, Website) and moderate job postings across the platform.'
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
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className={`${btnPrimary} !py-2 !px-4 text-xs sm:text-sm font-bold`}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{isVi ? 'Làm mới' : 'Refresh'}</span>
            </button>
          </>
        }
      />

      {/* 4 Accurate Global KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <AdminKpiCard
          label={isVi ? 'DN Đã xác minh' : 'Verified Enterprises'}
          value={stats.verifiedComps}
          caption={isVi ? `Trên tổng ${allCompanies.length} công ty` : `Out of ${allCompanies.length} companies`}
          icon={ShieldCheck}
          tone="emerald"
          active={activeTab === 'companies' && verificationFilter === 'VERIFIED'}
          onClick={() => {
            setActiveTab('companies');
            setVerificationFilter((v) => (v === 'VERIFIED' ? 'ALL' : 'VERIFIED'));
            companyPagination.resetPage();
          }}
        />
        <AdminKpiCard
          label={isVi ? 'Chờ thẩm định' : 'Pending Review'}
          value={stats.pendingComps}
          caption={isVi ? 'Hồ sơ pháp lý cần duyệt' : 'Awaiting legal review'}
          icon={Clock}
          tone="amber"
          active={activeTab === 'companies' && verificationFilter === 'PENDING'}
          onClick={() => {
            setActiveTab('companies');
            setVerificationFilter((v) => (v === 'PENDING' ? 'ALL' : 'PENDING'));
            companyPagination.resetPage();
          }}
        />
        <AdminKpiCard
          label={isVi ? 'Tin đang mở' : 'Published Jobs'}
          value={stats.publishedJobs}
          caption={isVi ? `Trên tổng ${allJobs.length} tin đăng` : `Out of ${allJobs.length} total jobs`}
          icon={Briefcase}
          tone="teal"
          active={activeTab === 'jobs' && jobStatusFilter === 'PUBLISHED'}
          onClick={() => {
            setActiveTab('jobs');
            setJobStatusFilter((s) => (s === 'PUBLISHED' ? 'ALL' : 'PUBLISHED'));
            jobPagination.resetPage();
          }}
        />
        <AdminKpiCard
          label={isVi ? 'Tạm dừng / Đóng / Chờ' : 'Non-Public Jobs'}
          value={stats.nonPublishedJobs}
          caption={isVi ? 'Tin không hiển thị công khai' : 'Paused, closed, or pending'}
          icon={PauseCircle}
          tone="slate"
          active={activeTab === 'jobs' && (jobStatusFilter === 'NON_PUBLISHED' || (jobStatusFilter !== 'ALL' && jobStatusFilter !== 'PUBLISHED'))}
          onClick={() => {
            setActiveTab('jobs');
            setJobStatusFilter((s) => (s === 'NON_PUBLISHED' ? 'ALL' : 'NON_PUBLISHED'));
            jobPagination.resetPage();
          }}
        />
      </div>

      <AdminToastBanner message={toast} onDismiss={() => setToast(null)} testId="admin-moderation-toast" />
      {error && <ErrorBox message={error} onRetry={loadData} />}

      {/* Mode Switcher Segmented Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('companies')}
          data-testid="moderation-subtab-companies"
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer tabular-nums ${
            activeTab === 'companies'
              ? 'bg-emerald-600 text-white shadow-soft-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>
            {isVi
              ? `Xác minh Doanh nghiệp (${filteredCompanies.length})`
              : `Company Verification (${filteredCompanies.length})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('jobs')}
          data-testid="moderation-subtab-jobs"
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer tabular-nums ${
            activeTab === 'jobs'
              ? 'bg-emerald-600 text-white shadow-soft-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>
            {isVi ? `Kiểm duyệt Tin tuyển dụng (${filteredJobs.length})` : `Job Moderation (${filteredJobs.length})`}
          </span>
        </button>
      </div>

      {loading && allCompanies.length === 0 && allJobs.length === 0 ? (
        <PageLoader />
      ) : activeTab === 'companies' ? (
        /* ================= TAB 1: COMPANIES VERIFICATION ================= */
        <div className="space-y-5">
          <div className={`${adminSurfaceCls} p-4 sm:p-5`}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                companyPagination.resetPage();
              }}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
            >
              <div className="md:col-span-7 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                  className={`${inputCls} pl-10 pr-8`}
                />
                {companyKeyword && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompanyKeyword('');
                      companyPagination.resetPage();
                    }}
                    aria-label={isVi ? 'Xóa từ khóa' : 'Clear search'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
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
                  <option value="ALL">{isVi ? 'Tất cả trạng thái xác minh' : 'All Verification Statuses'}</option>
                  <option value="VERIFIED">{isVi ? 'Đã xác minh (VERIFIED)' : 'Verified'}</option>
                  <option value="PENDING">{isVi ? 'Chờ thẩm định (PENDING)' : 'Pending Review'}</option>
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
                    className={`${btnSecondary} w-full !py-2.5 text-xs font-bold`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Đặt lại' : 'Reset'}</span>
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {isVi ? `${filteredCompanies.length} doanh nghiệp` : `${filteredCompanies.length} companies`}
                  </span>
                )}
              </div>
            </form>
          </div>

          {filteredCompanies.length === 0 ? (
            <EmptyState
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
                    className={btnSecondary}
                  >
                    <RotateCcw className="w-4 h-4" />
                    {isVi ? 'Xóa bộ lọc' : 'Clear filters'}
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {companyPagination.pageItems.map((comp) => (
                  <div
                    key={comp.id}
                    data-testid={`admin-company-card-${comp.id}`}
                    className={`${adminSurfaceCls} hover:border-emerald-400/70 dark:hover:border-emerald-600/70 hover:shadow-card-hover p-5 flex flex-col justify-between gap-4 transition-colors`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <CompanyAvatar name={comp.name} logoUrl={comp.logoUrl} size="md" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <Link
                                to={`/companies/${comp.id}`}
                                className="text-base font-semibold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 truncate transition-colors"
                              >
                                {comp.name}
                              </Link>
                              <Link
                                to={`/companies/${comp.id}`}
                                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-400 transition-colors shrink-0"
                                title={isVi ? 'Xem trang công ty' : 'View public company profile'}
                                aria-label={isVi ? `Mở trang công ty ${comp.name}` : `Open ${comp.name} profile`}
                              >
                                <ExternalLink className="w-4 h-4" />
                              </Link>
                            </div>
                            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">
                              {comp.industry || (isVi ? 'Chưa cập nhật lĩnh vực' : 'Industry not provided')}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                {comp.city ? getCityLabel(comp.city, language) : (isVi ? 'Chưa cập nhật' : 'N/A')}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Users className="w-3 h-3 text-slate-400 shrink-0" />
                                {comp.companySize || (isVi ? 'Chưa cập nhật' : 'N/A')}
                              </span>
                              {comp.website && (
                                <a
                                  href={comp.website}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400 hover:underline"
                                >
                                  <Globe className="w-3 h-3 shrink-0" />
                                  <span>Website</span>
                                </a>
                              )}
                            </div>
                          </div>
                        </div>

                        {comp.verificationStatus === 'VERIFIED' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0 whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {verifyStatusText('VERIFIED')}
                          </span>
                        ) : comp.verificationStatus === 'PENDING' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0 whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5" />
                            {verifyStatusText('PENDING')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 shrink-0 whitespace-nowrap">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            {verifyStatusText('REJECTED')}
                          </span>
                        )}
                      </div>

                      {comp.description && (
                        <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          {comp.description}
                        </p>
                      )}

                      <div className="mt-3.5 grid grid-cols-3 gap-2 text-xs bg-slate-50/90 dark:bg-slate-800/50 rounded-2xl p-3 border border-slate-100 dark:border-slate-800 tabular-nums">
                        <div className="min-w-0">
                          <span className="text-slate-400 block text-[11px]">{isVi ? 'Mã số thuế' : 'Tax Code'}</span>
                          {comp.taxCode ? (
                            <strong className="text-slate-800 dark:text-slate-200 font-mono truncate block">
                              {comp.taxCode}
                            </strong>
                          ) : (
                            <span className="text-slate-400 italic">{isVi ? 'Chưa cập nhật' : 'Not provided'}</span>
                          )}
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[11px]">{isVi ? 'Tin tuyển dụng' : 'Job Postings'}</span>
                          <strong className="text-emerald-600 dark:text-emerald-400">
                            {comp.jobCount} {isVi ? 'Tin' : 'Jobs'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[11px]">{isVi ? 'Nhân sự HR' : 'Recruiters'}</span>
                          <strong className="text-teal-600 dark:text-teal-400">{comp.recruiterCount} HR</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setInspectingCompany(comp);
                          setCompanyNote('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>{isVi ? 'Hồ sơ pháp lý' : 'Legal Dossier'}</span>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {comp.verificationStatus !== 'VERIFIED' && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => handleVerifyCompany(comp, 'VERIFIED')}
                            data-testid={`btn-verify-company-${comp.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>{isVi ? 'Xác minh' : 'Verify'}</span>
                          </button>
                        )}
                        {comp.verificationStatus !== 'PENDING' && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => handleVerifyCompany(comp, 'PENDING')}
                            data-testid={`btn-pending-company-${comp.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                          >
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>{isVi ? 'Chờ duyệt' : 'Set Pending'}</span>
                          </button>
                        )}
                        {comp.verificationStatus !== 'REJECTED' && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => handleVerifyCompany(comp, 'REJECTED')}
                            data-testid={`btn-reject-company-${comp.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{isVi ? 'Từ chối' : 'Reject'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className={`${adminSurfaceCls} overflow-hidden`}>
                <AdminPaginationBar
                  page={companyPagination.page}
                  totalPages={companyPagination.totalPages}
                  totalItems={companyPagination.totalItems}
                  pageSize={companyPagination.pageSize}
                  onChange={companyPagination.setPage}
                  itemLabelVi="doanh nghiệp"
                  itemLabelEn="companies"
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ================= TAB 2: JOBS MODERATION ================= */
        <div className="space-y-5">
          <div className={`${adminSurfaceCls} p-4 sm:p-5`}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                jobPagination.resetPage();
              }}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
            >
              <div className="md:col-span-7 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                  className={`${inputCls} pl-10 pr-8`}
                />
                {jobKeyword && (
                  <button
                    type="button"
                    onClick={() => {
                      setJobKeyword('');
                      jobPagination.resetPage();
                    }}
                    aria-label={isVi ? 'Xóa từ khóa' : 'Clear search'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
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
                  <option value="ALL">{isVi ? 'Mọi trạng thái tin đăng' : 'All Job Statuses'}</option>
                  <option value="PUBLISHED">{isVi ? 'Đang hiển thị (PUBLISHED)' : 'Published'}</option>
                  <option value="PENDING_APPROVAL">{isVi ? 'Chờ duyệt (PENDING)' : 'Pending Approval'}</option>
                  <option value="PAUSED">{isVi ? 'Tạm dừng (PAUSED)' : 'Paused'}</option>
                  <option value="CLOSED">{isVi ? 'Đã đóng (CLOSED)' : 'Closed'}</option>
                  <option value="DRAFT">{isVi ? 'Bản nháp (DRAFT)' : 'Draft'}</option>
                  <option value="NON_PUBLISHED">{isVi ? 'Tất cả tin không công khai' : 'All Non-Public'}</option>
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
                    className={`${btnSecondary} w-full !py-2.5 text-xs font-bold`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Đặt lại' : 'Reset'}</span>
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {isVi ? `${filteredJobs.length} tin đăng` : `${filteredJobs.length} postings`}
                  </span>
                )}
              </div>
            </form>
          </div>

          {filteredJobs.length === 0 ? (
            <EmptyState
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
                    className={btnSecondary}
                  >
                    <RotateCcw className="w-4 h-4" />
                    {isVi ? 'Xóa bộ lọc' : 'Clear filters'}
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className={`${adminSurfaceCls} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={adminTableHeadCls}>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Tin tuyển dụng & Mức lương' : 'Job Posting & Salary'}</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Doanh nghiệp' : 'Company'}</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Tương tác / Hạn' : 'Stats / Deadline'}</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">{isVi ? 'Trạng thái' : 'Status'}</th>
                      <th className="py-3.5 px-4 text-right whitespace-nowrap">{isVi ? 'Thao tác' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                    {jobPagination.pageItems.map((job) => {
                      const expired = isJobExpired(job);
                      return (
                        <tr
                          key={job.id}
                          data-testid={`admin-job-row-${job.id}`}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setInspectingJob(job);
                                  setJobReason('');
                                }}
                                className="hover:text-emerald-600 dark:hover:text-emerald-400 text-left cursor-pointer line-clamp-1"
                              >
                                {job.title}
                              </button>
                              <Link
                                to={`/jobs/${job.id}`}
                                className="text-slate-400 hover:text-emerald-600 shrink-0"
                                title={isVi ? 'Xem chi tiết việc làm' : 'View job details'}
                                aria-label={isVi ? `Mở tin ${job.title}` : `Open ${job.title}`}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono text-slate-400">#{job.id}</span>
                              {job.locationCity && (
                                <>
                                  <span>·</span>
                                  <span>{job.locationCity}</span>
                                </>
                              )}
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold">
                                {label(jobTypesMap, job.jobType)}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold">
                                {label(expLevelsMap, job.expLevel)}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold tabular-nums">
                                {formatAdminJobSalary(job.minSalary, job.maxSalary, job.currency, job.isSalaryNegotiable, isVi)}
                              </span>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5 min-w-[140px]">
                              <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="sm" />
                              <Link
                                to={job.companyId ? `/companies/${job.companyId}` : '/companies'}
                                className="text-xs font-bold text-slate-800 dark:text-slate-200 hover:text-emerald-600 truncate max-w-[160px]"
                              >
                                {job.companyName}
                              </Link>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                            <div>
                              {job.viewsCount ?? 0} {isVi ? 'lượt xem' : 'views'} ·{' '}
                              <strong className="text-emerald-600 dark:text-emerald-400">
                                {job.applicationsCount ?? 0} {isVi ? 'đơn' : 'apps'}
                              </strong>
                            </div>
                            {job.deadline && (
                              <div className={`mt-0.5 text-[11px] flex items-center gap-1 ${expired ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-slate-400'}`}>
                                <Calendar className="w-3 h-3 shrink-0" />
                                <span>
                                  {formatDate(job.deadline, lang)}
                                  {expired ? (isVi ? ' (Hết hạn)' : ' (Expired)') : ''}
                                </span>
                              </div>
                            )}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${
                                job.status === 'PUBLISHED'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                  : job.status === 'PAUSED' || job.status === 'PENDING_APPROVAL'
                                  ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                  : 'bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                              }`}
                            >
                              {jobStatusText(job.status)}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1.5 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  setInspectingJob(job);
                                  setJobReason('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
                                  title={expired ? (isVi ? 'Tin đã hết hạn nộp hồ sơ' : 'Deadline has expired') : undefined}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                  <span>{isVi ? 'Duyệt đăng' : 'Publish'}</span>
                                </button>
                              )}
                              {job.status === 'PUBLISHED' && (
                                <button
                                  type="button"
                                  disabled={busyAction}
                                  onClick={() => handleModerateJob(job, 'PAUSED')}
                                  data-testid={`btn-pause-job-${job.id}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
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
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                                >
                                  <XCircle className="w-3.5 h-3.5 shrink-0" />
                                  <span>{isVi ? 'Đóng tin' : 'Close'}</span>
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
            </div>
          )}
        </div>
      )}

      {/* Company Legal Verification Dossier Modal */}
      {inspectingCompany && (
        <AdminModal
          title={inspectingCompany.name}
          subtitle={`${inspectingCompany.industry || (isVi ? 'Chưa cập nhật lĩnh vực' : 'Industry N/A')} · ${inspectingCompany.city || (isVi ? 'Chưa cập nhật thành phố' : 'City N/A')}`}
          icon={<CompanyAvatar name={inspectingCompany.name} logoUrl={inspectingCompany.logoUrl} size="md" />}
          maxWidth="2xl"
          onClose={() => setInspectingCompany(null)}
          footer={
            <>
              <Link
                to={`/companies/${inspectingCompany.id}`}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <span>{isVi ? 'Mở trang công ty công khai' : 'Open public company page'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyAction || inspectingCompany.verificationStatus === 'VERIFIED'}
                  onClick={() => handleVerifyCompany(inspectingCompany, 'VERIFIED', companyNote)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isVi ? 'Xác minh' : 'Verify'}
                </button>
                <button
                  type="button"
                  disabled={busyAction || inspectingCompany.verificationStatus === 'PENDING'}
                  onClick={() => handleVerifyCompany(inspectingCompany, 'PENDING', companyNote)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isVi ? 'Chờ duyệt' : 'Set Pending'}
                </button>
                <button
                  type="button"
                  disabled={busyAction || inspectingCompany.verificationStatus === 'REJECTED'}
                  onClick={() => handleVerifyCompany(inspectingCompany, 'REJECTED', companyNote)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isVi ? 'Từ chối' : 'Reject'}
                </button>
              </div>
            </>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-200/70 dark:border-slate-800 text-xs tabular-nums">
              <div>
                <span className="text-slate-400 block">{isVi ? 'Mã số thuế' : 'Tax Code'}</span>
                {inspectingCompany.taxCode ? (
                  <strong className="text-slate-900 dark:text-white font-mono">{inspectingCompany.taxCode}</strong>
                ) : (
                  <span className="text-slate-400 italic">{isVi ? 'Chưa cập nhật' : 'Not provided'}</span>
                )}
              </div>
              <div>
                <span className="text-slate-400 block">{isVi ? 'Quy mô' : 'Company Size'}</span>
                <strong className="text-slate-900 dark:text-white">
                  {inspectingCompany.companySize || (isVi ? 'Chưa cập nhật' : 'N/A')}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">{isVi ? 'Tin tuyển dụng' : 'Job Postings'}</span>
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {inspectingCompany.jobCount} {isVi ? 'Tin' : 'Jobs'}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">{isVi ? 'Trạng thái' : 'Status'}</span>
                <strong className="text-slate-900 dark:text-white">
                  {verifyStatusText(inspectingCompany.verificationStatus)}
                </strong>
              </div>
            </div>

            {inspectingCompany.address && (
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">
                  {isVi ? 'Địa chỉ trụ sở: ' : 'Headquarters Address: '}
                </strong>
                {inspectingCompany.address}
              </div>
            )}

            {inspectingCompany.description && (
              <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {inspectingCompany.description}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block">
                {isVi ? 'Ghi chú thẩm định pháp lý (Gửi tới HR & lưu Audit)' : 'Verification Audit Note (Sent to HR & logged)'}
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
                className={inputCls}
              />
              <div className="flex flex-wrap gap-1.5">
                {companyNotePresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCompanyNote(preset)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </AdminModal>
      )}

      {/* Job Moderation Content Preview Modal */}
      {inspectingJob && (
        <AdminModal
          title={inspectingJob.title}
          subtitle={`${inspectingJob.companyName} · ${inspectingJob.locationCity || '—'} · ${formatAdminJobSalary(
            inspectingJob.minSalary,
            inspectingJob.maxSalary,
            inspectingJob.currency,
            inspectingJob.isSalaryNegotiable,
            isVi
          )}`}
          icon={<CompanyAvatar name={inspectingJob.companyName} logoUrl={inspectingJob.companyLogo} size="md" />}
          maxWidth="2xl"
          onClose={() => setInspectingJob(null)}
          footer={
            <>
              <Link
                to={`/jobs/${inspectingJob.id}`}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                <span>{isVi ? 'Mở trang tin tuyển dụng' : 'Open public job posting'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyAction || inspectingJob.status === 'PUBLISHED' || isJobExpired(inspectingJob)}
                  onClick={() => handleModerateJob(inspectingJob, 'PUBLISHED', jobReason)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isVi ? 'Duyệt đăng' : 'Publish'}
                </button>
                <button
                  type="button"
                  disabled={busyAction || inspectingJob.status === 'PAUSED'}
                  onClick={() => handleModerateJob(inspectingJob, 'PAUSED', jobReason)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isVi ? 'Tạm dừng' : 'Pause'}
                </button>
                <button
                  type="button"
                  disabled={busyAction || inspectingJob.status === 'CLOSED'}
                  onClick={() => handleModerateJob(inspectingJob, 'CLOSED', jobReason)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isVi ? 'Đóng tin' : 'Close'}
                </button>
              </div>
            </>
          }
        >
          <div className="space-y-4">
            {isJobExpired(inspectingJob) && (
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-300">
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
                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5">
                  {isVi ? 'Mô tả công việc' : 'Job Description'}
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4">
                  {toLines(inspectingJob.description).map((line, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {inspectingJob.requirements && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5">
                  {isVi ? 'Yêu cầu ứng viên' : 'Candidate Requirements'}
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4">
                  {toLines(inspectingJob.requirements).map((line, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {inspectingJob.benefits && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1.5">
                  {isVi ? 'Chế độ đãi ngộ' : 'Compensation & Benefits'}
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4">
                  {toLines(inspectingJob.benefits).map((line, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block">
                {isVi ? 'Ghi chú kiểm duyệt tin đăng (Gửi thông báo tới HR)' : 'Moderation Audit Reason (Sent to Recruiter)'}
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
                className={inputCls}
              />
              <div className="flex flex-wrap gap-1.5">
                {jobReasonPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setJobReason(preset)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
};
