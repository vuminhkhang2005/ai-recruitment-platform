import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Briefcase,
  Eye,
  EyeOff,
  Loader2,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Star,
  ThumbsDown,
  ThumbsUp,
  UserX,
  X,
} from 'lucide-react';
import { reviewApi } from '../../lib/api';
import type { CompanyReview } from '../../lib/types';
import { EmptyState, ErrorBox, PageLoader, btnPrimary, btnSecondary, inputCls } from '../../components/ui/primitives';
import { StarRating } from '../../components/companies/CompanyReviewsSection';
import { usePageTitle } from '../../lib/usePageTitle';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { AdminHeader } from './AdminHeader';
import {
  AdminKpiCard,
  AdminModal,
  AdminPaginationBar,
  adminSelectCls,
  adminSurfaceCls,
  useClientPagination,
} from './adminShared';

type StatusFilter = 'ALL' | 'PUBLISHED' | 'HIDDEN';
type RatingFilter = 'ALL' | 'LOW' | '5' | '4' | '3' | '2' | '1';

const HIDE_REASON_PRESETS = {
  vi: [
    'Ngôn từ xúc phạm, thiếu chuẩn mực cộng đồng',
    'Nội dung spam, quảng cáo hoặc không trung thực',
    'Tiết lộ thông tin cá nhân hoặc bí mật nội bộ doanh nghiệp',
    'Không liên quan đến trải nghiệm ứng tuyển / làm việc',
  ],
  en: [
    'Abusive, defamatory, or unprofessional language',
    'Spam, promotional, or inauthentic content',
    'Discloses private personal data or confidential company info',
    'Unrelated to actual interview or workplace experience',
  ],
};

/** Admin moderation of candidate company reviews (hide with a reason / re-publish). */
export const AdminReviewsPage: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Kiểm duyệt Đánh giá công ty' : 'Company Review Moderation');
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [allReviews, setAllReviews] = useState<CompanyReview[]>([]);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState<StatusFilter>(() => {
    const q = (searchParams.get('status') || '').toUpperCase();
    return q === 'PUBLISHED' || q === 'HIDDEN' ? q : 'ALL';
  });
  const [keyword, setKeyword] = useState('');
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>(() => {
    const r = (searchParams.get('rating') || '').toUpperCase();
    return r === 'LOW' || ['1', '2', '3', '4', '5'].includes(r) ? (r as RatingFilter) : 'ALL';
  });

  const [hiding, setHiding] = useState<CompanyReview | null>(null);
  const [note, setNote] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await reviewApi.adminList();
      if (!mountedRef.current) return;
      setAllReviews(list);
      setLoadedOnce(true);
    } catch (e) {
      if (!mountedRef.current) return;
      setError((e as Error).message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const total = allReviews.length;
    const published = allReviews.filter((r) => r.status === 'PUBLISHED').length;
    const hidden = allReviews.filter((r) => r.status === 'HIDDEN').length;
    const low = allReviews.filter((r) => r.rating <= 2).length;
    const avg = total ? allReviews.reduce((s, r) => s + r.rating, 0) / total : 0;
    return { total, published, hidden, low, avg };
  }, [allReviews]);

  const visible = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return allReviews.filter((r) => {
      if (status !== 'ALL' && r.status !== status) return false;
      if (ratingFilter === 'LOW' && r.rating > 2) return false;
      if (ratingFilter !== 'ALL' && ratingFilter !== 'LOW' && r.rating !== Number(ratingFilter)) return false;
      if (!q) return true;
      return (
        r.title?.toLowerCase().includes(q) ||
        r.pros?.toLowerCase().includes(q) ||
        r.cons?.toLowerCase().includes(q) ||
        r.companyName?.toLowerCase().includes(q) ||
        r.authorName?.toLowerCase().includes(q) ||
        r.authorEmail?.toLowerCase().includes(q) ||
        r.jobTitle?.toLowerCase().includes(q) ||
        `#${r.id}` === q
      );
    });
  }, [allReviews, status, ratingFilter, keyword]);

  const pagination = useClientPagination(visible, 10);
  const hasFilters = status !== 'ALL' || ratingFilter !== 'ALL' || keyword.trim() !== '';

  const resetFilters = () => {
    setStatus('ALL');
    setRatingFilter('ALL');
    setKeyword('');
    pagination.resetPage();
  };

  const moderate = async (review: CompanyReview, next: 'PUBLISHED' | 'HIDDEN', reason?: string) => {
    setBusyId(review.id);
    try {
      const updated = await reviewApi.adminModerate(review.id, next, reason);
      setAllReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      toast(
        next === 'HIDDEN'
          ? isVi
            ? 'Đã ẩn đánh giá và ghi nhận Audit Log'
            : 'Review hidden and logged to audit trail'
          : isVi
          ? 'Đã hiển thị lại đánh giá công khai'
          : 'Review re-published',
        'success'
      );
      setHiding(null);
      setNote('');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const formatExpLevel = (lvl: CompanyReview['experienceLevel']) => {
    if (lvl === 'HIRED') return isVi ? 'Đã nhận việc / Nhân viên' : 'Hired / Employee';
    if (lvl === 'INTERVIEWED') return isVi ? 'Đã phỏng vấn' : 'Interviewed';
    return isVi ? 'Ứng viên đã nộp CV' : 'Applicant';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6" data-testid="admin-reviews-page">
      <AdminHeader
        title={isVi ? 'Kiểm duyệt Đánh giá công ty' : 'Company Review Moderation'}
        subtitle={
          isVi
            ? 'Rà soát đánh giá của ứng viên, ẩn nội dung vi phạm kèm lý do minh bạch và hiển thị lại khi cần. Mọi thao tác được lưu Audit Log.'
            : 'Review candidate feedback, hide policy-violating posts with a transparent reason, and re-publish when needed. Every action is recorded in the audit trail.'
        }
        rightSlot={
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className={`${btnPrimary} !py-2 !px-4 text-xs sm:text-sm font-bold`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{isVi ? 'Làm mới' : 'Refresh'}</span>
          </button>
        }
      />

      {/* 4 Interactive KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <AdminKpiCard
          label={isVi ? 'Tổng đánh giá' : 'Total Reviews'}
          value={counts.total}
          caption={
            isVi
              ? `${counts.published} đang hiển thị công khai`
              : `${counts.published} currently published`
          }
          icon={MessageSquareText}
          tone="slate"
          active={status === 'ALL' && ratingFilter === 'ALL'}
          onClick={resetFilters}
        />
        <AdminKpiCard
          label={isVi ? 'Điểm trung bình' : 'Average Rating'}
          value={
            <span className="inline-flex items-center gap-2">
              <span>{counts.avg ? counts.avg.toFixed(1) : '—'}</span>
              {counts.avg > 0 && <StarRating value={counts.avg} />}
            </span>
          }
          caption={isVi ? 'Trên thang điểm 5.0 sao' : 'Out of 5.0 stars overall'}
          icon={Star}
          tone="emerald"
        />
        <AdminKpiCard
          label={isVi ? 'Điểm thấp (≤ 2★)' : 'Low Ratings (≤ 2★)'}
          value={counts.low}
          caption={isVi ? 'Ưu tiên rà soát vi phạm' : 'Prioritize for policy review'}
          icon={AlertTriangle}
          tone="amber"
          active={ratingFilter === 'LOW'}
          onClick={() => {
            setRatingFilter((prev) => (prev === 'LOW' ? 'ALL' : 'LOW'));
            pagination.resetPage();
          }}
        />
        <AdminKpiCard
          label={isVi ? 'Đang ẩn' : 'Hidden Reviews'}
          value={counts.hidden}
          caption={isVi ? 'Đã ẩn kèm lý do kiểm duyệt' : 'Hidden with moderation note'}
          icon={EyeOff}
          tone="rose"
          active={status === 'HIDDEN'}
          onClick={() => {
            setStatus((prev) => (prev === 'HIDDEN' ? 'ALL' : 'HIDDEN'));
            pagination.resetPage();
          }}
        />
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}

      {/* Unified Filter Bar */}
      <div className={`${adminSurfaceCls} p-4 sm:p-5`}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                pagination.resetPage();
              }}
              placeholder={
                isVi
                  ? 'Tìm theo tên công ty, tiêu đề, tác giả, ưu / nhược điểm...'
                  : 'Search by company, title, author, pros or cons...'
              }
              className={`${inputCls} pl-10 pr-9`}
              aria-label={isVi ? 'Tìm đánh giá' : 'Search reviews'}
            />
            {keyword && (
              <button
                type="button"
                onClick={() => {
                  setKeyword('');
                  pagination.resetPage();
                }}
                aria-label={isVi ? 'Xóa từ khóa' : 'Clear search'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as StatusFilter);
                pagination.resetPage();
              }}
              className={adminSelectCls}
              aria-label={isVi ? 'Lọc theo trạng thái' : 'Filter by status'}
            >
              <option value="ALL">
                {isVi ? `Mọi trạng thái (${counts.total})` : `All Statuses (${counts.total})`}
              </option>
              <option value="PUBLISHED">
                {isVi ? `Đang hiển thị (${counts.published})` : `Published (${counts.published})`}
              </option>
              <option value="HIDDEN">
                {isVi ? `Đang ẩn (${counts.hidden})` : `Hidden (${counts.hidden})`}
              </option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={ratingFilter}
              onChange={(e) => {
                setRatingFilter(e.target.value as RatingFilter);
                pagination.resetPage();
              }}
              className={adminSelectCls}
              aria-label={isVi ? 'Lọc theo số sao' : 'Filter by rating'}
            >
              <option value="ALL">{isVi ? 'Mọi mức sao' : 'All Ratings'}</option>
              <option value="LOW">
                {isVi ? `Điểm thấp ≤ 2★ (${counts.low})` : `Low Ratings ≤ 2★ (${counts.low})`}
              </option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={String(n)}>
                  {n}★
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            {isVi
              ? `Khớp ${visible.length} / ${allReviews.length} đánh giá`
              : `Matched ${visible.length} of ${allReviews.length} reviews`}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isVi ? 'Đặt lại bộ lọc' : 'Reset filters'}
            </button>
          )}
        </div>
      </div>

      {/* Review List */}
      {loading && !loadedOnce ? (
        <PageLoader />
      ) : visible.length === 0 ? (
        <EmptyState
          title={isVi ? 'Không có đánh giá phù hợp' : 'No matching reviews'}
          description={
            isVi
              ? 'Thử thay đổi từ khóa tìm kiếm, trạng thái hoặc mức đánh giá.'
              : 'Try adjusting your search query, status, or rating filter.'
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="space-y-3.5">
            {pagination.pageItems.map((r) => (
              <article
                key={r.id}
                data-testid="admin-review-row"
                className={`rounded-2xl border p-4 sm:p-5 transition-colors shadow-soft-sm ${
                  r.status === 'HIDDEN'
                    ? 'bg-rose-50/25 dark:bg-rose-950/15 border-rose-200/90 dark:border-rose-900/60'
                    : 'bg-white dark:bg-slate-900/95 border-slate-200/85 dark:border-slate-800 hover:border-emerald-300/80 dark:hover:border-emerald-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StarRating value={r.rating} />
                      <span className="text-xs font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                        {r.rating}.0
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                        {r.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          r.status === 'HIDDEN'
                            ? 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                        }`}
                      >
                        {r.status === 'HIDDEN' ? (isVi ? 'Đang ẩn' : 'Hidden') : isVi ? 'Đang hiển thị' : 'Published'}
                      </span>
                      {r.anonymous && (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                          title={
                            isVi
                              ? 'Ẩn danh với công chúng — chỉ Admin thấy danh tính thực'
                              : 'Anonymous publicly — identity visible to admins only'
                          }
                        >
                          <UserX className="w-3 h-3" />
                          {isVi ? 'Ẩn danh công khai' : 'Posted anonymously'}
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <Link
                        to={`/companies/${r.companyId}#reviews`}
                        className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        {r.companyName || `#${r.companyId}`}
                      </Link>
                      <span>·</span>
                      <span className="text-slate-700 dark:text-slate-300 font-medium">
                        {r.authorName || (isVi ? 'Ứng viên' : 'Candidate')}
                      </span>
                      {r.authorEmail && <span className="font-mono text-[11px]">&lt;{r.authorEmail}&gt;</span>}
                      <span>·</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {formatExpLevel(r.experienceLevel)}
                      </span>
                      {r.jobTitle && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                            <Briefcase className="w-3 h-3 text-slate-400" />
                            {r.jobTitle}
                          </span>
                        </>
                      )}
                      <span>·</span>
                      <span className="tabular-nums">
                        {new Date(r.createdAt).toLocaleString(isVi ? 'vi-VN' : 'en-GB')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {r.status === 'PUBLISHED' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setHiding(r);
                          setNote('');
                        }}
                        disabled={busyId === r.id}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                        data-testid="admin-review-hide"
                      >
                        <EyeOff className="w-3.5 h-3.5 shrink-0" />
                        <span>{isVi ? 'Ẩn đánh giá' : 'Hide'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => moderate(r, 'PUBLISHED')}
                        disabled={busyId === r.id}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer whitespace-nowrap shadow-soft-xs disabled:opacity-50"
                        data-testid="admin-review-publish"
                      >
                        {busyId === r.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{isVi ? 'Hiển thị lại' : 'Re-publish'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {(r.pros || r.cons) && (
                  <div className="mt-3.5 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {r.pros && (
                      <div className="rounded-xl bg-emerald-50/45 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/50 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-emerald-700 dark:text-emerald-400 mb-1">
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>{isVi ? 'Điểm cộng' : 'Pros'}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                          {r.pros}
                        </p>
                      </div>
                    )}
                    {r.cons && (
                      <div className="rounded-xl bg-rose-50/45 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/50 p-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-rose-700 dark:text-rose-400 mb-1">
                          <ThumbsDown className="w-3.5 h-3.5" />
                          <span>{isVi ? 'Điểm cần cải thiện' : 'Cons'}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                          {r.cons}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {r.status === 'HIDDEN' && r.moderationNote && (
                  <div className="mt-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">{isVi ? 'Lý do ẩn: ' : 'Hidden reason: '}</span>
                      <span>{r.moderationNote}</span>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className={`${adminSurfaceCls} overflow-hidden`}>
            <AdminPaginationBar
              page={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onChange={pagination.setPage}
              itemLabelVi="đánh giá"
              itemLabelEn="reviews"
            />
          </div>
        </div>
      )}

      {/* Hide Review Modal */}
      {hiding && (
        <AdminModal
          title={isVi ? 'Ẩn đánh giá vi phạm' : 'Hide Policy-Violating Review'}
          subtitle={`${hiding.companyName || `#${hiding.companyId}`} · ${hiding.rating}★`}
          icon={
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <EyeOff className="w-5 h-5" />
            </div>
          }
          onClose={() => setHiding(null)}
          maxWidth="lg"
          footer={
            <>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {note.length}/500 {isVi ? 'ký tự' : 'chars'}
              </span>
              <div className="flex items-center gap-2">
                <button type="button" className={btnSecondary} onClick={() => setHiding(null)}>
                  {isVi ? 'Huỷ' : 'Cancel'}
                </button>
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-soft-xs transition disabled:opacity-50 cursor-pointer"
                  disabled={!note.trim() || busyId === hiding.id}
                  onClick={() => moderate(hiding, 'HIDDEN', note.trim())}
                  data-testid="admin-review-confirm-hide"
                >
                  {busyId === hiding.id && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isVi ? 'Xác nhận ẩn' : 'Confirm Hide'}</span>
                </button>
              </div>
            </>
          }
        >
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 p-3.5 text-sm text-slate-700 dark:text-slate-200">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <MessageSquareText className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>“{hiding.title}”</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {hiding.authorName} {hiding.authorEmail ? `(${hiding.authorEmail})` : ''}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400 mb-2">
                {isVi ? 'Chọn nhanh lý do phổ biến' : 'Quick preset reasons'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(isVi ? HIDE_REASON_PRESETS.vi : HIDE_REASON_PRESETS.en).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setNote(preset)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      note === preset
                        ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 font-bold'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-rose-300'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.05em] text-slate-600 dark:text-slate-300">
                {isVi ? 'Lý do kiểm duyệt (hiển thị cho tác giả) *' : 'Moderation reason (shown to author) *'}
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                maxLength={500}
                className={`${inputCls} mt-1.5`}
                placeholder={
                  isVi
                    ? 'Nhập lý do cụ thể để ứng viên nắm rõ quy định cộng đồng...'
                    : 'Enter a clear moderation reason for the candidate...'
                }
                data-testid="admin-review-note"
              />
            </label>
          </div>
        </AdminModal>
      )}
    </div>
  );
};
