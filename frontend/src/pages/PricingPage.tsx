import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  Landmark,
  QrCode,
  Receipt,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { subscriptionApi } from '../lib/api';
import type {
  BillingCycle,
  CheckoutResponse,
  MySubscriptionStatus,
  PaymentMethod,
  SubscriptionPlan,
} from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useToast } from '../context/ToastContext';
import { usePageTitle } from '../lib/usePageTitle';
import { ErrorBox, PageLoader, Spinner, btnPrimary, btnSecondary } from '../components/ui/primitives';
import { TierBadge, formatVnd } from '../components/ui/TierBadge';
import { formatDate } from '../lib/format';

type RoleTab = 'RECRUITER' | 'CANDIDATE';

const BILLING_CYCLES: {
  key: BillingCycle;
  labelVi: string;
  labelEn: string;
  saveVi?: string;
  saveEn?: string;
  months: number;
}[] = [
  { key: 'MONTHLY', labelVi: 'Theo tháng', labelEn: 'Monthly', months: 1 },
  { key: 'QUARTERLY', labelVi: 'Theo quý', labelEn: 'Quarterly', saveVi: '-10%', saveEn: '-10%', months: 3 },
  { key: 'YEARLY', labelVi: 'Theo năm', labelEn: 'Yearly', saveVi: '-20%', saveEn: '-20%', months: 12 },
];

const PAYMENT_METHODS: {
  key: PaymentMethod;
  labelVi: string;
  labelEn: string;
  descVi: string;
  descEn: string;
  icon: React.ElementType;
}[] = [
  {
    key: 'VNPAY_QR',
    labelVi: 'VNPay QR',
    labelEn: 'VNPay QR',
    descVi: 'Quét mã QR ngân hàng, kích hoạt tức thì',
    descEn: 'Instant activation via bank QR scan',
    icon: QrCode,
  },
  {
    key: 'MOMO',
    labelVi: 'Ví MoMo',
    labelEn: 'MoMo Wallet',
    descVi: 'Thanh toán nhanh 1 chạm qua ví MoMo',
    descEn: '1-tap payment with MoMo e-wallet',
    icon: Smartphone,
  },
  {
    key: 'CARD',
    labelVi: 'Thẻ Visa / Mastercard',
    labelEn: 'Visa / Mastercard',
    descVi: 'Thẻ tín dụng & ghi nợ quốc tế',
    descEn: 'International credit & debit cards',
    icon: CreditCard,
  },
  {
    key: 'BANK_TRANSFER',
    labelVi: 'Chuyển khoản doanh nghiệp',
    labelEn: 'Bank Transfer (VAT)',
    descVi: 'Hỗ trợ xuất hóa đơn VAT điện tử',
    descEn: 'Supports e-VAT corporate invoice',
    icon: Landmark,
  },
];

function priceForCycle(plan: SubscriptionPlan, cycle: BillingCycle): number {
  if (cycle === 'QUARTERLY') return Number(plan.priceQuarterly ?? 0);
  if (cycle === 'YEARLY') return Number(plan.priceYearly ?? 0);
  return Number(plan.priceMonthly ?? 0);
}

function monthlyEquivalent(plan: SubscriptionPlan, cycle: BillingCycle): number {
  const total = priceForCycle(plan, cycle);
  if (cycle === 'QUARTERLY') return total / 3;
  if (cycle === 'YEARLY') return total / 12;
  return total;
}

export const PricingPage: React.FC = () => {
  const { isAuthenticated, isRecruiter, isCandidate, isAdmin } = useAuth();
  const { language } = useLanguage();
  const lang: 'vi' | 'en' = language === 'en' ? 'en' : 'vi';
  const isVi = lang === 'vi';
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  usePageTitle(isVi ? 'Bảng giá Gói VIP' : 'VIP Plans');

  const [roleTab, setRoleTab] = useState<RoleTab>(isCandidate && !isRecruiter ? 'CANDIDATE' : 'RECRUITER');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('MONTHLY');
  const [plans, setPlans] = useState<SubscriptionPlan[] | null>(null);
  const [myStatus, setMyStatus] = useState<MySubscriptionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);

  // Checkout Modal State
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('VNPAY_QR');
  const [autoRenew, setAutoRenew] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<CheckoutResponse | null>(null);
  const [cancelling, setCancelling] = useState(false);

  // Align initial tab with logged-in role
  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      setRoleTab(isRecruiter ? 'RECRUITER' : 'CANDIDATE');
    }
  }, [isAuthenticated, isRecruiter, isAdmin]);

  const loadData = () => {
    setError(null);
    subscriptionApi
      .listPlans()
      .then(setPlans)
      .catch((e: Error) => setError(e.message));

    if (isAuthenticated && !isAdmin) {
      setLoadingStatus(true);
      subscriptionApi
        .getMyStatus()
        .then(setMyStatus)
        .catch(() => setMyStatus(null))
        .finally(() => setLoadingStatus(false));
    } else {
      setMyStatus(null);
    }
  };

  useEffect(loadData, [isAuthenticated, isAdmin]);

  const visiblePlans = useMemo(() => {
    if (!plans) return [];
    return plans.filter((p) => p.targetRole === roleTab);
  }, [plans, roleTab]);

  const userRoleCode: RoleTab | null = isRecruiter ? 'RECRUITER' : isCandidate ? 'CANDIDATE' : null;
  const isViewingOwnRole = !isAuthenticated || isAdmin || userRoleCode === roleTab;

  const openCheckout = (plan: SubscriptionPlan) => {
    if (!isAuthenticated) {
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }
    if (isAdmin) {
      toast(isVi ? 'Tài khoản Quản trị viên không sử dụng gói thuê bao.' : 'Admin accounts do not use plans.', 'info');
      return;
    }
    if (userRoleCode !== plan.targetRole) {
      toast(
        isVi
          ? plan.targetRole === 'RECRUITER'
            ? 'Gói này chỉ dành cho tài khoản Doanh nghiệp / Nhà tuyển dụng.'
            : 'Gói này chỉ dành cho tài khoản Ứng viên.'
          : plan.targetRole === 'RECRUITER'
            ? 'This plan is only available for Employer accounts.'
            : 'This plan is only available for Candidate accounts.',
        'error'
      );
      return;
    }
    setReceipt(null);
    setCheckoutPlan(plan);
  };

  const handleCheckoutConfirm = async () => {
    if (!checkoutPlan) return;
    setSubmitting(true);
    try {
      const res = await subscriptionApi.checkout({
        planCode: checkoutPlan.code,
        billingCycle,
        paymentMethod,
        autoRenew,
      });
      setReceipt(res);
      setMyStatus(res.status);
      toast(res.message || (isVi ? 'Kích hoạt gói thành công!' : 'Plan activated successfully!'));
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelPlan = async () => {
    if (
      !window.confirm(
        isVi
          ? 'Bạn có chắc muốn hủy gói trả phí hiện tại và quay về gói Miễn phí? Quyền ưu tiên hiển thị nổi bật sẽ được tắt ngay.'
          : 'Cancel your active paid plan and revert to Free? Priority spotlight placement will be disabled immediately.'
      )
    ) {
      return;
    }
    setCancelling(true);
    try {
      const updated = await subscriptionApi.cancel();
      setMyStatus(updated);
      toast(isVi ? 'Đã hủy gói trả phí và trở về gói Miễn phí.' : 'Paid plan cancelled. Reverted to Free tier.', 'info');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <ErrorBox message={error} onRetry={loadData} />
      </div>
    );
  }
  if (!plans) return <PageLoader />;

  const activeTier = (myStatus?.activeTier ?? 'FREE').toUpperCase();

  return (
    <div className="bg-hero-atmosphere min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-9" data-testid="pricing-page">
      {/* ============ HEADER ============ */}
      <div className="text-center max-w-4xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-300/80 dark:border-amber-500/35 bg-white/90 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 text-[11px] font-bold uppercase tracking-[0.06em] shadow-soft-xs">
          <Crown className="w-3.5 h-3.5 text-amber-500" />
          {isVi ? 'Nâng tầm hiển thị · Gói VIP' : 'Priority Visibility · VIP Plan'}
        </span>
        <h1 className="mt-4 text-2xl sm:text-4xl font-extrabold tracking-[-0.022em] text-slate-900 dark:text-white leading-[1.18]">
          {roleTab === 'RECRUITER'
            ? isVi
              ? 'Đưa thương hiệu & tin tuyển dụng lên TOP Trang chủ'
              : 'Showcase Your Company & Jobs at the Top of Homepage'
            : isVi
              ? 'Làm nổi bật hồ sơ ứng viên trước mọi nhà tuyển dụng'
              : 'Make Your Candidate Profile Stand Out to Every Recruiter'}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed">
          {roleTab === 'RECRUITER'
            ? isVi
              ? 'Ưu tiên hiển thị công ty tại Top công ty đang tuyển, gắn huy hiệu VIP Partner vàng kim và đẩy tối đa 10 tin Spotlight lên đầu Trang chủ.'
              : 'Prioritize your company in Top Hiring Companies, display a golden VIP Partner badge, and boost up to 10 Spotlight jobs to the top.'
            : isVi
              ? 'Gắn huy hiệu Ứng viên VIP vàng kim và ưu tiên hiển thị hàng đầu trong kho Săn nhân tài (Talent Pool) & danh sách duyệt CV của HR.'
              : 'Earn a golden VIP Talent badge and rise to the top of Recruiter Talent Pool searches and applicant queues.'}
        </p>

        {/* Role & Billing Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {/* Role Switcher */}
          <div
            className="inline-flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            role="tablist"
            aria-label={isVi ? 'Chọn đối tượng gói' : 'Choose plan audience'}
          >
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'RECRUITER'}
              data-testid="pricing-tab-recruiter"
              onClick={() => setRoleTab('RECRUITER')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                roleTab === 'RECRUITER'
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-soft-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4 shrink-0" />
              {isVi ? 'Doanh nghiệp' : 'Employers'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'CANDIDATE'}
              data-testid="pricing-tab-candidate"
              onClick={() => setRoleTab('CANDIDATE')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                roleTab === 'CANDIDATE'
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-soft-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4 shrink-0" />
              {isVi ? 'Ứng viên' : 'Candidates'}
            </button>
          </div>

          {/* Billing Cycle Toggle */}
          <div className="inline-flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {BILLING_CYCLES.map((c) => {
              const active = billingCycle === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  data-testid={`billing-cycle-${c.key.toLowerCase()}`}
                  onClick={() => setBillingCycle(c.key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-soft-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{isVi ? c.labelVi : c.labelEn}</span>
                  {(c.saveVi || c.saveEn) && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-black ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {isVi ? c.saveVi : c.saveEn}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ============ ACTIVE SUBSCRIPTION STATUS BANNER ============ */}
      {isAuthenticated && !isAdmin && myStatus && (
        <div
          data-testid="active-subscription-banner"
          className={`rounded-3xl border p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
            activeTier === 'VIP'
              ? 'bg-gradient-to-r from-amber-50/90 via-white to-amber-50/40 dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900 border-amber-300/90 dark:border-amber-700/70'
              : activeTier === 'PRO'
                ? 'bg-gradient-to-r from-emerald-50/80 via-white to-teal-50/40 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 border-emerald-300/80 dark:border-emerald-800/70'
                : 'bg-white dark:bg-slate-900/95 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-start gap-4 min-w-0">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                activeTier === 'VIP'
                  ? 'bg-gradient-to-br from-amber-500 to-yellow-500 text-slate-950 shadow-soft-sm'
                  : activeTier === 'PRO'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              }`}
            >
              {activeTier === 'VIP' ? <Crown className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {isVi ? 'Gói hiện tại của bạn' : 'Your Current Plan'}
                  {myStatus.companyName ? ` · ${myStatus.companyName}` : ''}
                </p>
                <TierBadge
                  tier={activeTier}
                  kind={myStatus.targetRole === 'RECRUITER' ? 'company' : 'candidate'}
                  size="sm"
                />
              </div>
              <h2 className="mt-1 text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                {isVi ? myStatus.activePlanNameVi : myStatus.activePlanNameEn}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {myStatus.isActivePaidPlan && myStatus.featuredUntil ? (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    {isVi
                      ? `Hiệu lực đến ${formatDate(myStatus.featuredUntil, lang)} (còn ${myStatus.daysRemaining} ngày)`
                      : `Active until ${formatDate(myStatus.featuredUntil, lang)} (${myStatus.daysRemaining}d left)`}
                  </span>
                ) : (
                  <span>
                    {isVi
                      ? 'Nâng cấp lên gói VIP để kích hoạt ưu tiên hiển thị TOP đầu ngay lập tức.'
                      : 'Upgrade to VIP to activate top-priority spotlight visibility immediately.'}
                  </span>
                )}
                {myStatus.targetRole === 'RECRUITER' && myStatus.maxFeaturedJobs > 0 && (
                  <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    {isVi
                      ? `Tin Spotlight: ${myStatus.featuredJobsUsed} / ${myStatus.maxFeaturedJobs} đang bật`
                      : `Spotlight Jobs: ${myStatus.featuredJobsUsed} / ${myStatus.maxFeaturedJobs} active`}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {myStatus.targetRole === 'RECRUITER' ? (
              <Link to="/employer" className={`${btnSecondary} text-xs py-2 px-3.5`}>
                {isVi ? 'Quản lý tin Spotlight →' : 'Manage Spotlight Jobs →'}
              </Link>
            ) : (
              <Link to="/profile" className={`${btnSecondary} text-xs py-2 px-3.5`}>
                {isVi ? 'Xem hồ sơ của tôi →' : 'View My Profile →'}
              </Link>
            )}
            {myStatus.isActivePaidPlan && (
              <button
                type="button"
                data-testid="btn-cancel-subscription"
                disabled={cancelling}
                onClick={handleCancelPlan}
                className="px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                {cancelling
                  ? isVi
                    ? 'Đang hủy...'
                    : 'Cancelling...'
                  : isVi
                    ? 'Hủy gói trả phí'
                    : 'Cancel Plan'}
              </button>
            )}
          </div>
        </div>
      )}

      {loadingStatus && (
        <div className="flex justify-center py-2">
          <Spinner />
        </div>
      )}

      {/* ============ 2-TIER PRICING GRID (FREE vs VIP) ============ */}
      <div
        className={`grid grid-cols-1 gap-6 items-stretch ${
          visiblePlans.length === 2 ? 'md:grid-cols-2 max-w-4xl mx-auto' : 'lg:grid-cols-3'
        }`}
        data-testid="pricing-cards-grid"
      >
        {visiblePlans.map((plan) => {
          const tier = plan.tier.toUpperCase();
          const isVip = tier === 'VIP';
          const isPro = tier === 'PRO';
          const isFree = tier === 'FREE';
          const isCurrent =
            isAuthenticated &&
            !isAdmin &&
            myStatus?.targetRole === plan.targetRole &&
            myStatus?.activePlanCode === plan.code;
          const totalPrice = priceForCycle(plan, billingCycle);
          const perMonth = monthlyEquivalent(plan, billingCycle);
          const features = isVi ? plan.featuresVi : plan.featuresEn;

          return (
            <div
              key={plan.code}
              data-testid={`plan-card-${plan.code}`}
              className={`relative overflow-hidden rounded-2xl p-6 sm:p-7 flex flex-col transition-all duration-200 ${
                isVip
                  ? 'bg-white dark:bg-slate-900/95 border border-amber-300/90 dark:border-amber-500/45 shadow-vip-glow'
                  : isPro
                    ? 'bg-white dark:bg-slate-900/95 border border-emerald-400/80 dark:border-emerald-600/60 shadow-soft-md'
                    : 'bg-white dark:bg-slate-900/90 border border-slate-200/85 dark:border-slate-800 shadow-soft-sm'
              }`}
            >
              {isVip && (
                <div className="absolute inset-x-0 top-0 h-[3.5px] bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500" />
              )}
              {/* Top pill indicator */}
              <div className="flex items-center justify-between gap-2 min-h-[26px]">
                {isVip ? (
                  <TierBadge tier="VIP" kind={roleTab === 'RECRUITER' ? 'company' : 'candidate'} size="sm" />
                ) : isPro ? (
                  <TierBadge tier="PRO" kind={roleTab === 'RECRUITER' ? 'company' : 'candidate'} size="sm" />
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold">
                    {isVi ? 'Tiêu chuẩn' : 'Standard'}
                  </span>
                )}
                {isVip && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/60 text-[10px] font-extrabold uppercase tracking-wider">
                    <Zap className="w-3 h-3" />
                    {isVi ? 'Ưu tiên TOP #1' : 'Top #1 Priority'}
                  </span>
                )}
              </div>

              <h3 className="mt-4 text-xl font-black text-slate-900 dark:text-white">
                {isVi ? plan.nameVi : plan.nameEn}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed min-h-[40px]">
                {isVi ? plan.taglineVi : plan.taglineEn}
              </p>

              {/* Pricing display */}
              <div className="mt-5 pb-5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span
                    className={`text-3xl sm:text-4xl font-black tracking-tight ${
                      isVip
                        ? 'text-amber-600 dark:text-amber-400'
                        : isPro
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {isFree ? (isVi ? '0 đ' : '0 VND') : formatVnd(perMonth, lang)}
                  </span>
                  {!isFree && (
                    <span className="text-xs font-semibold text-slate-400">
                      / {isVi ? 'tháng' : 'month'}
                    </span>
                  )}
                </div>
                {!isFree && billingCycle !== 'MONTHLY' ? (
                  <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {isVi
                      ? `Thanh toán ${formatVnd(totalPrice, lang)} / ${billingCycle === 'QUARTERLY' ? '3 tháng' : '12 tháng'}`
                      : `Billed ${formatVnd(totalPrice, lang)} every ${billingCycle === 'QUARTERLY' ? '3 months' : '12 months'}`}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-slate-400">
                    {isFree
                      ? isVi
                        ? 'Miễn phí trọn đời, không cần thẻ thanh toán'
                        : 'Free forever, no credit card required'
                      : isVi
                        ? 'Gia hạn linh hoạt, hủy bất kỳ lúc nào'
                        : 'Flexible renewal, cancel anytime'}
                  </p>
                )}
              </div>

              {/* Feature Highlights */}
              <ul className="mt-5 space-y-3 flex-1">
                {features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                        isVip
                          ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400'
                          : isPro
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                    <span className="leading-snug">{feat}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <div className="mt-7 pt-2">
                {isCurrent ? (
                  <div
                    data-testid={`plan-current-${plan.code}`}
                    className="w-full py-3 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-extrabold text-center flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    {isVi ? 'Đang sử dụng gói này' : 'Your Current Plan'}
                  </div>
                ) : isFree ? (
                  <Link
                    to={isAuthenticated ? (isRecruiter ? '/employer' : '/jobs') : '/register'}
                    className="w-full py-3 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 text-sm font-bold text-center flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {isAuthenticated
                      ? isVi
                        ? 'Tiếp tục dùng miễn phí'
                        : 'Continue with Free'
                      : isVi
                        ? 'Bắt đầu miễn phí'
                        : 'Get Started Free'}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    data-testid={`btn-select-plan-${plan.code}`}
                    onClick={() => openCheckout(plan)}
                    className={`w-full py-3 px-4 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] ${
                      !isViewingOwnRole
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        : isVip
                          ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-600 hover:to-yellow-500 text-slate-950 shadow-[0_10px_25px_-8px_rgba(245,158,11,0.6)]'
                          : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-[0_10px_25px_-8px_rgba(16,185,129,0.5)]'
                    }`}
                  >
                    {isVip ? <Crown className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    {!isAuthenticated
                      ? isVi
                        ? `Đăng nhập để nâng cấp ${tier}`
                        : `Sign in to Upgrade ${tier}`
                      : isVi
                        ? `Nâng cấp lên ${tier}`
                        : `Upgrade to ${tier}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ============ HOW PRIORITY WORKS (CLEAR VALUE TRANSPARENCY) ============ */}
      <div className="rounded-3xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="w-4 h-4" />
          {isVi ? 'Cơ chế ưu tiên minh bạch' : 'Transparent Priority Mechanics'}
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: Crown,
              tone: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
              title: isVi ? 'Ưu tiên TOP Trang chủ cho Doanh nghiệp' : 'Homepage TOP Showcase for Employers',
              desc: isVi
                ? 'Công ty gói VIP Partner được xếp trên cùng mục Top công ty đang tuyển, đồng thời tin Spotlight xuất hiện đầu danh sách Việc làm nổi bật.'
                : 'VIP Partner companies appear first in Top Hiring Companies, and Spotlight jobs lead Featured Jobs & search results.',
            },
            {
              icon: UserCheck,
              tone: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
              title: isVi ? 'Hồ sơ Ứng viên VIP nổi bật trước HR' : 'Standout VIP Candidate Profiles for Recruiters',
              desc: isVi
                ? 'Ứng viên VIP được ưu tiên xếp trước trong kho Săn nhân tài (Talent Pool) & danh sách ứng tuyển, giữ nguyên điểm AI Match trung thực.'
                : 'VIP candidates rank ahead in Talent Pool & Applicant queues while keeping honest, transparent AI match percentages.',
            },
            {
              icon: Zap,
              tone: 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400',
              title: isVi ? 'Kích hoạt tức thì · Chủ động kiểm soát' : 'Instant Activation · Full Control',
              desc: isVi
                ? 'Hiệu lực ngay sau khi xác nhận thanh toán. Doanh nghiệp có thể bật/tắt Spotlight từng tin ngay trên Bảng điều khiển bất cứ lúc nào.'
                : 'Benefits activate immediately upon checkout. Employers can toggle Spotlight per job anytime from the Employer Dashboard.',
            },
          ].map((item) => (
            <div key={item.title} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5">
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.tone}`}>
                <item.icon className="w-5 h-5" />
              </span>
              <h3 className="mt-3.5 text-sm font-black text-slate-900 dark:text-white">{item.title}</h3>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ============ BILLING HISTORY ============ */}
      {isAuthenticated && !isAdmin && myStatus && myStatus.history.length > 0 && (
        <section
          data-testid="billing-history-section"
          className="bg-white dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 shadow-soft-xs"
        >
          <div className="flex items-center gap-2 mb-4">
            <Receipt className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              {isVi ? 'Lịch sử giao dịch & gói dịch vụ' : 'Billing & Subscription History'}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-left text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-3.5 py-2.5 font-bold whitespace-nowrap">{isVi ? 'Mã giao dịch' : 'Reference'}</th>
                  <th className="px-3.5 py-2.5 font-bold whitespace-nowrap">{isVi ? 'Gói dịch vụ' : 'Plan'}</th>
                  <th className="px-3.5 py-2.5 font-bold whitespace-nowrap">{isVi ? 'Chu kỳ' : 'Cycle'}</th>
                  <th className="px-3.5 py-2.5 font-bold whitespace-nowrap">{isVi ? 'Thanh toán' : 'Amount'}</th>
                  <th className="px-3.5 py-2.5 font-bold whitespace-nowrap">{isVi ? 'Thời hạn' : 'Period'}</th>
                  <th className="px-3.5 py-2.5 font-bold text-right whitespace-nowrap">{isVi ? 'Trạng thái' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {myStatus.history.map((rec) => (
                  <tr key={rec.id} data-testid="billing-history-row">
                    <td className="px-3.5 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {rec.transactionRef}
                    </td>
                    <td className="px-3.5 py-3 font-bold text-slate-900 dark:text-white">
                      {isVi ? rec.planNameVi : rec.planNameEn}
                    </td>
                    <td className="px-3.5 py-3 text-slate-600 dark:text-slate-300">{rec.billingCycle}</td>
                    <td className="px-3.5 py-3 font-extrabold text-emerald-700 dark:text-emerald-400">
                      {formatVnd(rec.amountPaid, lang)}
                    </td>
                    <td className="px-3.5 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDate(rec.startsAt, lang)} → {formatDate(rec.endsAt, lang)}
                    </td>
                    <td className="px-3.5 py-3 text-right">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          rec.status === 'ACTIVE'
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {rec.status === 'ACTIVE'
                          ? isVi
                            ? 'Đang hiệu lực'
                            : 'Active'
                          : rec.status === 'CANCELLED'
                            ? isVi
                              ? 'Đã hủy'
                              : 'Cancelled'
                            : rec.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ============ CHECKOUT MODAL ============ */}
      {checkoutPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          data-testid="checkout-modal"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <TierBadge
                    tier={checkoutPlan.tier}
                    kind={checkoutPlan.targetRole === 'RECRUITER' ? 'company' : 'candidate'}
                    size="sm"
                  />
                  <span className="text-xs font-bold text-slate-400">
                    {billingCycle === 'MONTHLY'
                      ? isVi
                        ? '1 tháng'
                        : '1 Month'
                      : billingCycle === 'QUARTERLY'
                        ? isVi
                          ? '3 tháng (-10%)'
                          : '3 Months (-10%)'
                        : isVi
                          ? '12 tháng (-20%)'
                          : '12 Months (-20%)'}
                  </span>
                </div>
                <h3 className="mt-2 text-xl font-black text-slate-900 dark:text-white">
                  {receipt
                    ? isVi
                      ? 'Kích hoạt gói thành công!'
                      : 'Plan Activated!'
                    : isVi
                      ? `Thanh toán ${checkoutPlan.nameVi}`
                      : `Checkout ${checkoutPlan.nameEn}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                aria-label={isVi ? 'Đóng' : 'Close'}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {receipt ? (
              <div className="mt-5 space-y-4" data-testid="checkout-receipt">
                <div className="p-4 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-sm text-emerald-900 dark:text-emerald-200">
                    <p className="font-bold">{receipt.message}</p>
                    <p className="mt-1 text-xs opacity-80">
                      {isVi ? 'Mã giao dịch:' : 'Transaction Ref:'}{' '}
                      <strong className="font-mono">{receipt.transactionRef}</strong>
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">{isVi ? 'Gói kích hoạt' : 'Activated Plan'}</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {isVi ? receipt.status.activePlanNameVi : receipt.status.activePlanNameEn}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{isVi ? 'Tổng thanh toán' : 'Total Paid'}</span>
                    <span className="font-black text-emerald-600 dark:text-emerald-400">
                      {formatVnd(receipt.amountPaid, lang)}
                    </span>
                  </div>
                  {receipt.status.featuredUntil && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">{isVi ? 'Hiệu lực đến' : 'Valid Until'}</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {formatDate(receipt.status.featuredUntil, lang)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutPlan(null)}
                    className={`${btnSecondary} text-xs py-2.5 px-4`}
                  >
                    {isVi ? 'Ở lại trang này' : 'Stay Here'}
                  </button>
                  <button
                    type="button"
                    data-testid="checkout-done-cta"
                    onClick={() => {
                      setCheckoutPlan(null);
                      navigate(checkoutPlan.targetRole === 'RECRUITER' ? '/employer' : '/profile');
                    }}
                    className={`${btnPrimary} text-xs py-2.5 px-5`}
                  >
                    {checkoutPlan.targetRole === 'RECRUITER'
                      ? isVi
                        ? 'Đi tới Bảng điều khiển HR →'
                        : 'Go to Employer Dashboard →'
                      : isVi
                        ? 'Xem Hồ sơ nổi bật của tôi →'
                        : 'View My Boosted Profile →'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {/* Payment Method Selector */}
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isVi ? 'Phương thức thanh toán' : 'Payment Method'}
                  </label>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PAYMENT_METHODS.map((pm) => {
                      const active = paymentMethod === pm.key;
                      const Icon = pm.icon;
                      return (
                        <button
                          key={pm.key}
                          type="button"
                          data-testid={`payment-method-${pm.key}`}
                          onClick={() => setPaymentMethod(pm.key)}
                          className={`text-left p-3 rounded-2xl border transition-all flex items-start gap-2.5 cursor-pointer ${
                            active
                              ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35 ring-1 ring-emerald-500/40'
                              : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {isVi ? pm.labelVi : pm.labelEn}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                              {isVi ? pm.descVi : pm.descEn}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Order Summary Box */}
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{isVi ? 'Gói lựa chọn' : 'Selected Plan'}</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {isVi ? checkoutPlan.nameVi : checkoutPlan.nameEn}
                    </span>
                  </div>
                  {checkoutPlan.maxFeaturedJobs > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">
                        {isVi ? 'Hạn mức tin Spotlight' : 'Spotlight Job Quota'}
                      </span>
                      <span className="font-bold text-amber-700 dark:text-amber-300">
                        {checkoutPlan.maxFeaturedJobs} {isVi ? 'tin nổi bật' : 'featured jobs'}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-slate-200/80 dark:border-slate-700">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {isVi ? 'Tổng thanh toán' : 'Total Due'}
                    </span>
                    <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {formatVnd(priceForCycle(checkoutPlan, billingCycle), lang)}
                    </span>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoRenew}
                    onChange={(e) => setAutoRenew(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  {isVi
                    ? 'Tự động gia hạn khi hết chu kỳ (có thể hủy bất cứ lúc nào)'
                    : 'Auto-renew at end of billing cycle (cancel anytime)'}
                </label>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {isVi
                    ? 'Môi trường thanh toán mô phỏng an toàn trên TalentBridge: đơn hàng được ghi nhận lịch sử giao dịch và kích hoạt quyền VIP ngay lập tức.'
                    : 'Safe sandbox checkout on TalentBridge: payment is recorded in billing history and VIP visibility activates immediately.'}
                </p>

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckoutPlan(null)}
                    className={`${btnSecondary} text-xs py-2.5 px-4`}
                  >
                    {isVi ? 'Hủy' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    data-testid="btn-confirm-checkout"
                    disabled={submitting}
                    onClick={handleCheckoutConfirm}
                    className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer disabled:opacity-50 ${
                      checkoutPlan.tier === 'VIP'
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-500 text-slate-950 shadow-soft-sm'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-soft-sm'
                    }`}
                  >
                    {submitting ? (
                      <>
                        <Spinner />
                        {isVi ? 'Đang xử lý...' : 'Processing...'}
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        {isVi ? 'Xác nhận & Kích hoạt ngay' : 'Confirm & Activate Now'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
