import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  UserX,
  X,
} from 'lucide-react';
import { reviewApi } from '../../lib/api';
import type { CompanyReview } from '../../lib/types';
import { EmptyState, ErrorBox, PageLoader } from '../../components/ui/primitives';
import { StarRating } from '../../components/companies/CompanyReviewsSection';
import { usePageTitle } from '../../lib/usePageTitle';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { AdminHeader } from './AdminHeader';
import {
  AdminMetricStrip,
  AdminModal,
  AdminPaginationBar,
  AdminStatusBadge,
  adminBtnPrimary,
  adminBtnSecondary,
  adminInputCls,
  adminPageCls,
  adminRowBtnDanger,
  adminRowBtnSolid,
  adminSelectCls,
  adminSurfaceCls,
  adminTextareaCls,
  formatAdminDateTime,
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
    <div className={adminPageCls} data-testid="admin-reviews-page">
      <AdminHeader
        title={isVi ? 'Kiểm duyệt Đánh giá công ty' : 'Company Review Moderation'}
        subtitle={
          isVi
            ? 'Rà soát đánh giá ứng viên, ẩn nội dung vi phạm kèm lý do minh bạch và khôi phục khi cần. Mọi thao tác được lưu Audit Log.'
            : 'Review candidate feedback, hide policy-violating posts with a transparent reason, and re-publish when needed.'
        }
        rightSlot={
          <button type="button" onClick={load} disabled={loading} className={adminBtnPrimary}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isVi ? 'Làm mới' : 'Refresh'}</span>
          </button>
        }
      />

      {/* Unified 4-cell Metric Strip */}
      <AdminMetricStrip
        items={[
          {
            key: 'total',
            label: isVi ? 'Tổng đánh giá' : 'Total reviews',
            value: counts.total,
            meta: isVi ? `${counts.published} đang hiển thị` : `${counts.published} published`,
            active: status === 'ALL' && ratingFilter === 'ALL',
            onClick: resetFilters,
          },
          {
            key: 'avg',
            label: isVi ? 'Điểm trung bình' : 'Average rating',
            value: (
              <span className="inline-flex items-center gap-2">
                <span>{counts.avg ? counts.avg.toFixed(1) : '—'}</span>
                {counts.avg > 0 && <StarRating value={counts.avg} />}
              </span>
            ),
            meta: isVi ? 'Trên thang điểm 5.0' : 'Out of 5.0 stars',
            tone: 'emerald',
          },
          {
            key: 'low',
            label: isVi ? 'Điểm thấp (≤ 2★)' : 'Low ratings (≤ 2★)',
            value: counts.low,
            meta: isVi ? 'Ưu tiên rà soát vi phạm' : 'Prioritize policy review',
            tone: counts.low > 0 ? 'amber' : 'neutral',
            active: ratingFilter === 'LOW',
            onClick: () => {
              setRatingFilter((prev) => (prev === 'LOW' ? 'ALL' : 'LOW'));
              pagination.resetPage();
            },
          },
          {
            key: 'hidden',
            label: isVi ? 'Đang ẩn' : 'Hidden reviews',
            value: counts.hidden,
            meta: isVi ? 'Đã ẩn kèm lý do kiểm duyệt' : 'Hidden with moderation note',
            tone: counts.hidden > 0 ? 'rose' : 'neutral',
            active: status === 'HIDDEN',
            onClick: () => {
              setStatus((prev) => (prev === 'HIDDEN' ? 'ALL' : 'HIDDEN'));
              pagination.resetPage();
            },
          },
        ]}
      />

      {error && <ErrorBox message={error} onRetry={load} />}

      {/* Unified Data Panel: Attached Filter Toolbar + Hairline-Divided Moderation Feed + Pagination */}
      <div className={`${adminSurfaceCls} overflow-hidden`}>
        <div className="p-3.5 border-b border-slate-200/80 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div className="md:col-span-5 relative">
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
                  ? 'Tìm theo công ty, tiêu đề, tác giả, ưu / nhược điểm...'
                  : 'Search by company, title, author, pros or cons...'
              }
              className={`${adminInputCls} pl-9 pr-8`}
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
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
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
                {isVi ? `Mọi trạng thái (${counts.total})` : `All statuses (${counts.total})`}
              </option>
              <option value="PUBLISHED">
                {isVi ? `Đang hiển thị (${counts.published})` : `Published (${counts.published})`}
              </option>
              <option value="HIDDEN">
                {isVi ? `Đang ẩn (${counts.hidden})` : `Hidden (${counts.hidden})`}
              </option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={ratingFilter}
              onChange={(e) => {
                setRatingFilter(e.target.value as RatingFilter);
                pagination.resetPage();
              }}
              className={adminSelectCls}
              aria-label={isVi ? 'Lọc theo số sao' : 'Filter by rating'}
            >
              <option value="ALL">{isVi ? 'Mọi mức sao' : 'All ratings'}</option>
              <option value="LOW">
                {isVi ? `Điểm thấp ≤ 2★ (${counts.low})` : `Low ≤ 2★ (${counts.low})`}
              </option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={String(n)}>
                  {n}★
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex items-center justify-end">
            {hasFilters ? (
              <button type="button" onClick={resetFilters} className={`${adminBtnSecondary} w-full`}>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isVi ? 'Đặt lại' : 'Reset'}</span>
              </button>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap px-1">
                {isVi ? `${visible.length} đánh giá` : `${visible.length} reviews`}
              </span>
            )}
          </div>
        </div>

        {loading && !loadedOnce ? (
          <PageLoader />
        ) : visible.length === 0 ? (
          <EmptyState
            flat
            title={isVi ? 'Không có đánh giá phù hợp' : 'No matching reviews'}
            description={
              isVi
                ? 'Thử thay đổi từ khóa tìm kiếm, trạng thái hoặc mức đánh giá.'
                : 'Try adjusting your search query, status, or rating filter.'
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
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {pagination.pageItems.map((r) => (
                <article
                  key={r.id}
                  data-testid="admin-review-row"
                  className={`px-5 py-4 transition-colors ${
                    r.status === 'HIDDEN'
                      ? 'bg-rose-50/30 dark:bg-rose-950/15'
                      : 'hover:bg-[#FAF9F5]/80 dark:hover:bg-[#23221F]/60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <StarRating value={r.rating} />
                          <span className="text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                            {r.rating}.0
                          </span>
                        </span>
                        <h3 className="text-[14px] font-semibold text-slate-900 dark:text-[#F2EFE9] leading-snug">
                          {r.title}
                        </h3>
                        <AdminStatusBadge tone={r.status === 'HIDDEN' ? 'rose' : 'emerald'}>
                          {r.status === 'HIDDEN' ? (isVi ? 'Đang ẩn' : 'Hidden') : isVi ? 'Đang hiển thị' : 'Published'}
                        </AdminStatusBadge>
                        {r.anonymous && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                            title={
                              isVi
                                ? 'Ẩn danh với công chúng — chỉ Admin thấy danh tính thực'
                                : 'Anonymous publicly — identity visible to admins only'
                            }
                          >
                            <UserX className="w-3 h-3" />
                            {isVi ? 'Ẩn danh' : 'Anonymous'}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <Link
                          to={`/companies/${r.companyId}#reviews`}
                          className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                        >
                          {r.companyName || `#${r.companyId}`}
                        </Link>
                        <span>·</span>
                        <span className="text-slate-700 dark:text-slate-300 font-medium">
                          {r.authorName || (isVi ? 'Ứng viên' : 'Candidate')}
                        </span>
                        {r.authorEmail && <span className="font-mono text-[11px] text-slate-400">{r.authorEmail}</span>}
                        <span>·</span>
                        <span>{formatExpLevel(r.experienceLevel)}</span>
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
                        <span className="tabular-nums font-mono text-[11px] text-slate-400">
                          {formatAdminDateTime(r.createdAt, isVi)}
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
                          className={adminRowBtnDanger}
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
                          className={adminRowBtnSolid}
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

                  {/* Clean flat two-column Pros / Cons layout (zero nested tinted boxes) */}
                  {(r.pros || r.cons) && (
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
                      {r.pros && (
                        <div>
                          <span className="text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400 block mb-0.5">
                            {isVi ? 'Điểm cộng' : 'Pros'}
                          </span>
                          <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                            {r.pros}
                          </p>
                        </div>
                      )}
                      {r.cons && (
                        <div>
                          <span className="text-[11.5px] font-medium text-rose-700 dark:text-rose-400 block mb-0.5">
                            {isVi ? 'Điểm cần cải thiện' : 'Cons'}
                          </span>
                          <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                            {r.cons}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {r.status === 'HIDDEN' && r.moderationNote && (
                    <div className="mt-3 pt-2.5 border-t border-rose-200/70 dark:border-rose-900/50 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold">{isVi ? 'Lý do ẩn: ' : 'Hidden reason: '}</span>
                        <span>{r.moderationNote}</span>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>

            <AdminPaginationBar
              page={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onChange={pagination.setPage}
              itemLabelVi="đánh giá"
              itemLabelEn="reviews"
            />
          </>
        )}
      </div>

      {/* Hide Review Modal */}
      {hiding && (
        <AdminModal
          title={isVi ? 'Ẩn đánh giá vi phạm' : 'Hide policy-violating review'}
          subtitle={`${hiding.companyName || `#${hiding.companyId}`} · ${hiding.rating}.0 / 5`}
          icon={
            <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <EyeOff className="w-4 h-4" />
            </div>
          }
          onClose={() => setHiding(null)}
          maxWidth="lg"
          footer={
            <>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {note.length}/500 {isVi ? 'ký tự' : 'chars'}
              </span>
              <div className="flex items-center gap-2">
                <button type="button" className={adminBtnSecondary} onClick={() => setHiding(null)}>
                  {isVi ? 'Hủy' : 'Cancel'}
                </button>
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  disabled={!note.trim() || busyId === hiding.id}
                  onClick={() => moderate(hiding, 'HIDDEN', note.trim())}
                  data-testid="admin-review-confirm-hide"
                >
                  {busyId === hiding.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isVi ? 'Xác nhận ẩn' : 'Confirm hide'}</span>
                </button>
              </div>
            </>
          }
        >
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-200/80 dark:border-slate-800">
              <div className="text-[13.5px] font-medium text-slate-900 dark:text-[#F2EFE9]">“{hiding.title}”</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {hiding.authorName} {hiding.authorEmail ? `· ${hiding.authorEmail}` : ''}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                {isVi ? 'Chọn nhanh lý do phổ biến' : 'Quick preset reasons'}
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {(isVi ? HIDE_REASON_PRESETS.vi : HIDE_REASON_PRESETS.en).map((preset) => {
                  const selected = note === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNote(preset)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer flex items-center gap-2 ${
                        selected
                          ? 'bg-rose-50/80 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300'
                          : 'bg-white dark:bg-[#151513] border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-rose-300 dark:hover:border-rose-800 hover:bg-rose-50/30 dark:hover:bg-rose-950/20'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          selected ? 'bg-rose-600 dark:bg-rose-400' : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      />
                      <span>{preset}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {isVi ? 'Lý do kiểm duyệt (hiển thị cho tác giả) *' : 'Moderation reason (shown to author) *'}
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                maxLength={500}
                className={`${adminTextareaCls} mt-1.5`}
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
