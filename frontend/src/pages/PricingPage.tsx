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
  Star,
  UserCheck,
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
import { ConfirmDialog, ErrorBox, Modal, PageLoader, Spinner, btnPrimary, btnSecondary } from '../components/ui/primitives';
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

  // Default guests to Candidate tab unless explicitly arriving from Employer flow (?role=employer) (F19)
  const initialRoleFromUrl = new URLSearchParams(location.search).get('role');
  const [roleTab, setRoleTab] = useState<RoleTab>(
    isRecruiter || initialRoleFromUrl === 'employer' || initialRoleFromUrl === 'recruiter'
      ? 'RECRUITER'
      : 'CANDIDATE'
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('MONTHLY');
  const [plans, setPlans] = useState<SubscriptionPlan[] | null>(null);
  const [myStatus, setMyStatus] = useState<MySubscriptionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);

  // Checkout & Cancel Modal State
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('VNPAY_QR');
  const [autoRenew, setAutoRenew] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<CheckoutResponse | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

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
      toast(res.message || (isVi ? 'Kích hoạt gói thành công.' : 'Plan activated successfully.'));
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmCancelPlan = async () => {
    setCancelling(true);
    try {
      const updated = await subscriptionApi.cancel();
      setMyStatus(updated);
      setConfirmCancelOpen(false);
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
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-9" data-testid="pricing-page">
        {/* ============ ARCHITECTURAL VIP HERO HEADER ============ */}
        <section className="relative rounded-2xl overflow-hidden bg-[#171614] text-[#F2EFE9] border border-slate-800/90 shadow-soft-lg">
          <img
            src={roleTab === 'RECRUITER' ? '/images/employer-vip-atelier.webp' : '/images/auth-studio-dark.webp'}
            alt=""
            aria-hidden="true"
            width={1344}
            height={756}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(21, 20, 18, 0.72) 0%, rgba(21, 20, 18, 0.80) 55%, rgba(21, 20, 18, 0.94) 100%)',
            }}
            aria-hidden="true"
          />
          <div className="relative z-10 px-6 sm:px-10 py-10 sm:py-14 text-center max-w-3xl mx-auto">
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[44px] font-normal tracking-[-0.025em] text-[#F7F4ED] leading-[1.12]">
              {roleTab === 'RECRUITER'
                ? isVi
                  ? 'Đưa thương hiệu và tin tuyển dụng lên đầu Trang chủ'
                  : 'Showcase your company and roles at the top of TalentBridge'
                : isVi
                  ? 'Làm nổi bật hồ sơ ứng viên trước nhà tuyển dụng'
                  : 'Make your candidate profile stand out to hiring teams'}
            </h1>
            <p className="mt-3.5 text-sm sm:text-base text-[#D3CEC4] leading-relaxed">
              {roleTab === 'RECRUITER'
                ? isVi
                  ? 'Hiển thị ưu tiên tại mục Công ty đang tuyển, gắn huy hiệu VIP Partner và bật tối đa 10 tin nổi bật lên đầu danh sách.'
                  : 'Appear first in Top Hiring Companies, carry the VIP Partner mark, and highlight up to 10 Spotlight job openings.'
                : isVi
                  ? 'Gắn huy hiệu Ứng viên VIP và hiển thị ở vị trí ưu tiên trong Kho ứng viên cũng như danh sách tiếp nhận hồ sơ.'
                  : 'Carry the VIP Talent badge and stand out at the top of Recruiter Talent Pool views and applicant queues.'}
            </p>

            {/* Role & Billing Controls */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {/* Role Switcher */}
              <div
                className="inline-flex p-1 rounded-xl bg-black/45 backdrop-blur-sm border border-white/15"
                role="tablist"
                aria-label={isVi ? 'Chọn đối tượng gói' : 'Choose plan audience'}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={roleTab === 'CANDIDATE'}
                  data-testid="pricing-tab-candidate"
                  onClick={() => setRoleTab('CANDIDATE')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    roleTab === 'CANDIDATE'
                      ? 'bg-[#F2EFE9] text-[#151513] shadow-soft-xs'
                      : 'text-[#D3CEC4] hover:text-white'
                  }`}
                >
                  <UserCheck className="w-4 h-4 stroke-[1.5] shrink-0" />
                  {isVi ? 'Ứng viên' : 'Candidates'}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={roleTab === 'RECRUITER'}
                  data-testid="pricing-tab-recruiter"
                  onClick={() => setRoleTab('RECRUITER')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    roleTab === 'RECRUITER'
                      ? 'bg-[#F2EFE9] text-[#151513] shadow-soft-xs'
                      : 'text-[#D3CEC4] hover:text-white'
                  }`}
                >
                  <Building2 className="w-4 h-4 stroke-[1.5] shrink-0" />
                  {isVi ? 'Doanh nghiệp' : 'Employers'}
                </button>
              </div>

              {/* Billing Cycle Toggle */}
              <div className="inline-flex flex-wrap items-center justify-center max-w-full gap-1 p-1 rounded-xl bg-black/45 backdrop-blur-sm border border-white/15">
                {BILLING_CYCLES.map((c) => {
                  const active = billingCycle === c.key;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      data-testid={`billing-cycle-${c.key.toLowerCase()}`}
                      onClick={() => setBillingCycle(c.key)}
                      className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-600 text-white'
                          : 'text-[#D3CEC4] hover:text-white'
                      }`}
                    >
                      <span>{isVi ? c.labelVi : c.labelEn}</span>
                      {(c.saveVi || c.saveEn) && (
                        <span
                          className={`px-1 sm:px-1.5 py-0.5 rounded text-[11px] sm:text-xs font-mono tabular-nums ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-amber-950/80 text-amber-300 border border-amber-500/30'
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
        </section>

        {/* ============ ACTIVE SUBSCRIPTION STATUS BANNER ============ */}
        {isAuthenticated && !isAdmin && myStatus && (
          <div
            data-testid="active-subscription-banner"
            className={`rounded-2xl border p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
              activeTier === 'VIP'
                ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300/80 dark:border-amber-700/60'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                  activeTier === 'VIP'
                    ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Crown className="w-5 h-5 stroke-[1.5]" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {isVi ? 'Gói hiện tại của bạn' : 'Your current plan'}
                    {myStatus.companyName ? ` · ${myStatus.companyName}` : ''}
                  </p>
                  <TierBadge
                    tier={activeTier}
                    kind={myStatus.targetRole === 'RECRUITER' ? 'company' : 'candidate'}
                    size="sm"
                  />
                </div>
                <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
                  {isVi ? myStatus.activePlanNameVi : myStatus.activePlanNameEn}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {myStatus.isActivePaidPlan && myStatus.featuredUntil ? (
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                      {isVi
                        ? `Hiệu lực đến ${formatDate(myStatus.featuredUntil, lang)} (còn ${myStatus.daysRemaining} ngày)`
                        : `Active until ${formatDate(myStatus.featuredUntil, lang)} (${myStatus.daysRemaining}d left)`}
                    </span>
                  ) : (
                    <span>
                      {isVi
                        ? 'Nâng cấp lên gói VIP để kích hoạt quyền ưu tiên hiển thị ngay lập tức.'
                        : 'Upgrade to VIP to activate priority spotlight visibility immediately.'}
                    </span>
                  )}
                  {myStatus.targetRole === 'RECRUITER' && myStatus.maxFeaturedJobs > 0 && (
                    <span className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300 font-medium tabular-nums">
                      <Star className="w-3.5 h-3.5 stroke-[1.5]" />
                      {isVi
                        ? `Tin nổi bật: ${myStatus.featuredJobsUsed} / ${myStatus.maxFeaturedJobs} đang bật`
                        : `Spotlight jobs: ${myStatus.featuredJobsUsed} / ${myStatus.maxFeaturedJobs} active`}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {myStatus.targetRole === 'RECRUITER' ? (
                <Link to="/employer" className={`${btnSecondary} text-xs py-2 px-3.5`}>
                  {isVi ? 'Quản lý tin nổi bật →' : 'Manage Spotlight jobs →'}
                </Link>
              ) : (
                <Link to="/profile" className={`${btnSecondary} text-xs py-2 px-3.5`}>
                  {isVi ? 'Xem hồ sơ của tôi →' : 'View my profile →'}
                </Link>
              )}
              {myStatus.isActivePaidPlan && (
                <button
                  type="button"
                  data-testid="btn-cancel-subscription"
                  disabled={cancelling}
                  onClick={() => setConfirmCancelOpen(true)}
                  className="px-3.5 py-2 rounded-lg border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 text-xs font-medium hover:bg-red-100 dark:hover:bg-red-950/60 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {cancelling
                    ? isVi
                      ? 'Đang hủy...'
                      : 'Cancelling...'
                    : isVi
                      ? 'Hủy gói trả phí'
                      : 'Cancel plan'}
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

        {/* ============ 2-TIER PRICING GRID (FREE vs VIP — VIP first on mobile) ============ */}
        <div
          className={`grid grid-cols-1 gap-6 items-stretch ${
            visiblePlans.length === 2 ? 'md:grid-cols-2 max-w-4xl mx-auto' : 'lg:grid-cols-3'
          }`}
          data-testid="pricing-cards-grid"
        >
          {visiblePlans.map((plan) => {
            const tier = plan.tier.toUpperCase();
            const isVip = tier === 'VIP';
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
                className={`relative rounded-2xl overflow-hidden flex flex-col border transition-[border-color,box-shadow] duration-150 ${
                  isVip
                    ? 'order-first md:order-none bg-white dark:bg-[#1C1B19] border-amber-400/90 dark:border-amber-600/60 shadow-soft-lg'
                    : 'bg-white dark:bg-[#1C1B19] border-slate-200/90 dark:border-slate-800 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]'
                }`}
              >
                {/* Upper Editorial Price Band */}
                <div
                  className={`p-6 sm:p-7 border-b ${
                    isVip
                      ? 'bg-[#FCF8EE] dark:bg-[#231E15] border-amber-200/80 dark:border-amber-800/50'
                      : 'bg-[#FAF9F5] dark:bg-[#161513] border-slate-200/80 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 min-h-[26px]">
                    {isVip ? (
                      <TierBadge tier="VIP" kind={roleTab === 'RECRUITER' ? 'company' : 'candidate'} size="sm" />
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium">
                        {isVi ? 'Tiêu chuẩn' : 'Standard'}
                      </span>
                    )}
                    {isVip && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100/80 dark:bg-amber-950/80 text-amber-900 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/60 text-xs font-medium">
                        {isVi ? 'Ưu tiên hiển thị' : 'Priority placement'}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 font-editorial text-2xl font-medium tracking-[-0.015em] text-slate-900 dark:text-slate-50">
                    {isVi ? plan.nameVi : plan.nameEn}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed min-h-[40px]">
                    {isVi ? plan.taglineVi : plan.taglineEn}
                  </p>

                  {/* Pricing display */}
                  <div className="mt-5">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span
                        className={`font-mono text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums ${
                          isVip
                            ? 'text-amber-800 dark:text-amber-300'
                            : 'text-slate-900 dark:text-slate-50'
                        }`}
                      >
                        {isFree ? (isVi ? '0 đ' : '0 VND') : formatVnd(perMonth, lang)}
                      </span>
                      {!isFree && (
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          / {isVi ? 'tháng' : 'month'}
                        </span>
                      )}
                    </div>
                    {!isFree && billingCycle !== 'MONTHLY' ? (
                      <p className="mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {isVi
                          ? `Thanh toán ${formatVnd(totalPrice, lang)} / ${billingCycle === 'QUARTERLY' ? '3 tháng' : '12 tháng'}`
                          : `Billed ${formatVnd(totalPrice, lang)} every ${billingCycle === 'QUARTERLY' ? '3 months' : '12 months'}`}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        {isFree
                          ? isVi
                            ? 'Miễn phí trọn đời, không cần thẻ thanh toán'
                            : 'Free forever, no payment method required'
                          : isVi
                            ? 'Gia hạn linh hoạt, hủy bất kỳ lúc nào'
                            : 'Flexible renewal, cancel anytime'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Lower Features & CTA Body */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col">
                  <ul className="space-y-3 flex-1">
                    {features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                            isVip
                              ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2]" />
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
                        className="w-full py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium text-center flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                        {isVi ? 'Đang sử dụng gói này' : 'Your current plan'}
                      </div>
                    ) : isFree ? (
                      <Link
                        to={isAuthenticated ? (isRecruiter ? '/employer' : '/jobs') : '/register'}
                        className="w-full py-3 px-4 rounded-xl border border-slate-200/90 dark:border-slate-700 shadow-soft-xs text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-950 dark:hover:text-white text-sm font-medium text-center flex items-center justify-center gap-1.5 transition-[border-color,color,box-shadow] duration-150"
                      >
                        {isAuthenticated
                          ? isVi
                            ? 'Tiếp tục dùng miễn phí'
                            : 'Continue with Free'
                          : isVi
                            ? 'Bắt đầu miễn phí'
                            : 'Get started free'}
                        <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        data-testid={`btn-select-plan-${plan.code}`}
                        onClick={() => openCheckout(plan)}
                        className={`w-full py-3 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-[background-color,box-shadow,transform] duration-150 cursor-pointer active:scale-[0.99] ${
                          !isViewingOwnRole
                            ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            : isVip
                              ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-[0_1px_2px_rgba(146,64,14,0.24),inset_0_1px_0_rgba(255,255,255,0.18)]'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_1px_2px_rgba(16,76,59,0.22),inset_0_1px_0_rgba(255,255,255,0.16)]'
                        }`}
                      >
                        <Crown className="w-4 h-4 stroke-[1.5]" />
                        {!isAuthenticated
                          ? isVi
                            ? `Đăng nhập để nâng cấp ${tier}`
                            : `Sign in to upgrade to ${tier}`
                          : isVi
                            ? `Nâng cấp lên ${tier}`
                            : `Upgrade to ${tier}`}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ============ QUICK FEATURE COMPARISON LEDGER ============ */}
        <div className="max-w-4xl mx-auto rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 shadow-soft-xs overflow-hidden">
          <div className="px-6 py-4 bg-[#FAF9F5] dark:bg-[#161513] border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              {roleTab === 'RECRUITER'
                ? isVi
                  ? 'So sánh nhanh quyền lợi Doanh nghiệp'
                  : 'Employer plan comparison at a glance'
                : isVi
                  ? 'So sánh nhanh quyền lợi Ứng viên'
                  : 'Candidate plan comparison at a glance'}
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">FREE vs VIP</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-left text-xs text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-3 font-medium">{isVi ? 'Quyền lợi' : 'Capability'}</th>
                  <th className="px-4 py-3 font-medium w-32 text-center">{isVi ? 'Tiêu chuẩn' : 'Standard'}</th>
                  <th className="px-4 py-3 font-semibold w-36 text-center text-amber-800 dark:text-amber-300">VIP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(roleTab === 'RECRUITER'
                  ? [
                      {
                        label: isVi ? 'Đăng tin tuyển dụng không giới hạn' : 'Unlimited job postings',
                        free: isVi ? 'Có' : 'Included',
                        vip: isVi ? 'Có' : 'Included',
                      },
                      {
                        label: isVi ? 'Tin Spotlight ưu tiên trên Trang chủ & Tìm kiếm' : 'Spotlight jobs prioritized on Home & Search',
                        free: '—',
                        vip: isVi ? 'Tối đa 10 tin' : 'Up to 10 roles',
                      },
                      {
                        label: isVi ? 'Huy hiệu VIP Partner trên thẻ công ty & việc làm' : 'VIP Partner badge across directory & jobs',
                        free: '—',
                        vip: isVi ? 'Hiển thị nổi bật' : 'Highlighted',
                      },
                      {
                        label: isVi ? 'Mời ứng viên chủ động từ Kho ứng viên (Talent Pool)' : 'Proactive invites from Talent Pool',
                        free: isVi ? 'Cơ bản' : 'Basic',
                        vip: isVi ? 'Ưu tiên tiếp cận' : 'Priority access',
                      },
                    ]
                  : [
                      {
                        label: isVi ? 'Trình soạn CV A4 song ngữ & xuất PDF UTF-8' : 'Bilingual A4 CV Studio & UTF-8 PDF export',
                        free: isVi ? '8 mẫu đầy đủ' : 'All 8 templates',
                        vip: isVi ? '8 mẫu đầy đủ' : 'All 8 templates',
                      },
                      {
                        label: isVi ? 'Huy hiệu Ứng viên VIP trong danh sách tiếp nhận' : 'VIP Talent badge in recruiter queues',
                        free: '—',
                        vip: isVi ? 'Hiển thị nổi bật' : 'Highlighted',
                      },
                      {
                        label: isVi ? 'Ưu tiên xuất hiện ở đầu Kho ứng viên (Talent Pool)' : 'Priority visibility in Talent Pool search',
                        free: '—',
                        vip: isVi ? 'Đẩy top hiển thị' : 'Top placement',
                      },
                      {
                        label: isVi ? 'Đối chiếu độ khớp ATS & gợi ý phỏng vấn' : 'ATS compatibility check & interview prep',
                        free: isVi ? 'Đầy đủ' : 'Included',
                        vip: isVi ? 'Đầy đủ + ưu tiên' : 'Included + priority',
                      },
                    ]
                ).map((row) => (
                  <tr key={row.label} className="hover:bg-[#FAF9F5]/70 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-3 text-slate-700 dark:text-slate-200">{row.label}</td>
                    <td className="px-4 py-3 text-center text-slate-500 dark:text-slate-400">{row.free}</td>
                    <td className="px-4 py-3 text-center font-medium text-amber-800 dark:text-amber-300">{row.vip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ============ HOW PRIORITY WORKS ============ */}
        <div className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 shadow-soft-xs p-6 sm:p-7">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
            {isVi ? 'Cơ chế ưu tiên minh bạch' : 'Transparent priority mechanics'}
          </h2>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Crown,
                title: isVi ? 'Ưu tiên hiển thị trên Trang chủ cho Doanh nghiệp' : 'Homepage top showcase for employers',
                desc: isVi
                  ? 'Doanh nghiệp gói VIP Partner được xếp đầu mục Công ty đang tuyển, đồng thời tin nổi bật xuất hiện trước trong kết quả tìm kiếm.'
                  : 'VIP Partner employers appear first in Top Hiring Companies, and Spotlight jobs lead featured and search views.',
              },
              {
                icon: UserCheck,
                title: isVi ? 'Hồ sơ Ứng viên VIP nổi bật trước nhà tuyển dụng' : 'Standout VIP candidate profiles',
                desc: isVi
                  ? 'Ứng viên VIP có huy hiệu riêng và vị trí nổi bật trong Kho ứng viên, trong khi điểm độ khớp kỹ năng vẫn được tính hoàn toàn trung thực.'
                  : 'VIP candidates stand out in Talent Pool and applicant lists while keeping completely honest skill match scores.',
              },
              {
                icon: Zap,
                title: isVi ? 'Kích hoạt tức thì và chủ động kiểm soát' : 'Instant activation and full control',
                desc: isVi
                  ? 'Hiệu lực ngay sau khi xác nhận. Doanh nghiệp có thể bật hoặc tắt nổi bật cho từng tin tuyển dụng bất kỳ lúc nào.'
                  : 'Benefits activate right away. Employers can toggle Spotlight per job anytime from their dashboard.',
              },
            ].map((item) => (
              <div key={item.title} className="space-y-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                <h3 className="flex items-start gap-2 text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                  <item.icon className="w-4 h-4 text-emerald-700 dark:text-emerald-400 stroke-[1.5] shrink-0 mt-0.5" />
                  <span>{item.title}</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ============ BILLING HISTORY ============ */}
        {isAuthenticated && !isAdmin && myStatus && myStatus.history.length > 0 && (
          <section
            data-testid="billing-history-section"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-soft-xs"
          >
            <div className="flex items-center gap-2 mb-4">
              <Receipt className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                {isVi ? 'Lịch sử giao dịch và gói dịch vụ' : 'Billing and subscription history'}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-left text-xs">
                  <tr>
                    <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">{isVi ? 'Mã giao dịch' : 'Reference'}</th>
                    <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">{isVi ? 'Gói dịch vụ' : 'Plan'}</th>
                    <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">{isVi ? 'Chu kỳ' : 'Cycle'}</th>
                    <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">{isVi ? 'Thanh toán' : 'Amount'}</th>
                    <th className="px-3.5 py-2.5 font-medium whitespace-nowrap">{isVi ? 'Thời hạn' : 'Period'}</th>
                    <th className="px-3.5 py-2.5 font-medium text-right whitespace-nowrap">{isVi ? 'Trạng thái' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {myStatus.history.map((rec) => (
                    <tr key={rec.id} data-testid="billing-history-row">
                      <td className="px-3.5 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {rec.transactionRef}
                      </td>
                      <td className="px-3.5 py-3 font-medium text-slate-900 dark:text-slate-100">
                        {isVi ? rec.planNameVi : rec.planNameEn}
                      </td>
                      <td className="px-3.5 py-3 text-slate-600 dark:text-slate-300">{rec.billingCycle}</td>
                      <td className="px-3.5 py-3 font-mono font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                        {formatVnd(rec.amountPaid, lang)}
                      </td>
                      <td className="px-3.5 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                        {formatDate(rec.startsAt, lang)} → {formatDate(rec.endsAt, lang)}
                      </td>
                      <td className="px-3.5 py-3 text-right">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${
                            rec.status === 'ACTIVE'
                              ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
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

        {/* ============ CHECKOUT MODAL (Accessible: Esc, backdrop, focus trap) ============ */}
        {checkoutPlan && (
          <Modal
            title={
              receipt
                ? isVi
                  ? 'Kích hoạt gói thành công'
                  : 'Plan activated'
                : isVi
                  ? `Thanh toán ${checkoutPlan.nameVi}`
                  : `Checkout ${checkoutPlan.nameEn}`
            }
            onClose={() => setCheckoutPlan(null)}
            testId="checkout-modal"
          >
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <TierBadge
                  tier={checkoutPlan.tier}
                  kind={checkoutPlan.targetRole === 'RECRUITER' ? 'company' : 'candidate'}
                  size="sm"
                />
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {billingCycle === 'MONTHLY'
                    ? isVi
                      ? '1 tháng'
                      : '1 month'
                    : billingCycle === 'QUARTERLY'
                      ? isVi
                        ? '3 tháng (-10%)'
                        : '3 months (-10%)'
                      : isVi
                        ? '12 tháng (-20%)'
                        : '12 months (-20%)'}
                </span>
              </div>

              {receipt ? (
                <div className="space-y-4" data-testid="checkout-receipt">
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5 stroke-[1.5]" />
                    <div className="text-sm text-emerald-900 dark:text-emerald-200">
                      <p className="font-medium">{receipt.message}</p>
                      <p className="mt-1 text-xs">
                        {isVi ? 'Mã giao dịch:' : 'Transaction Ref:'}{' '}
                        <strong className="font-mono">{receipt.transactionRef}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">{isVi ? 'Gói kích hoạt' : 'Activated plan'}</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {isVi ? receipt.status.activePlanNameVi : receipt.status.activePlanNameEn}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">{isVi ? 'Tổng thanh toán' : 'Total paid'}</span>
                      <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {formatVnd(receipt.amountPaid, lang)}
                      </span>
                    </div>
                    {receipt.status.featuredUntil && (
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">{isVi ? 'Hiệu lực đến' : 'Valid until'}</span>
                        <span className="font-medium tabular-nums text-slate-800 dark:text-slate-200">
                          {formatDate(receipt.status.featuredUntil, lang)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setCheckoutPlan(null)}
                      className={`${btnSecondary} text-xs py-2.5 px-4`}
                    >
                      {isVi ? 'Ở lại trang này' : 'Stay here'}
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
                          ? 'Đi tới Bảng điều khiển →'
                          : 'Go to Employer dashboard →'
                        : isVi
                          ? 'Xem hồ sơ nổi bật của tôi →'
                          : 'View my boosted profile →'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {isVi ? 'Phương thức thanh toán' : 'Payment method'}
                    </p>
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
                            className={`text-left p-3 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer ${
                              active
                                ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/35'
                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            <Icon
                              className={`w-4 h-4 mt-0.5 shrink-0 stroke-[1.5] ${
                                active ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'
                              }`}
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                                {isVi ? pm.labelVi : pm.labelEn}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                                {isVi ? pm.descVi : pm.descEn}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">{isVi ? 'Gói lựa chọn' : 'Selected plan'}</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {isVi ? checkoutPlan.nameVi : checkoutPlan.nameEn}
                      </span>
                    </div>
                    {checkoutPlan.maxFeaturedJobs > 0 && (
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">
                          {isVi ? 'Hạn mức tin nổi bật' : 'Spotlight quota'}
                        </span>
                        <span className="font-medium text-amber-800 dark:text-amber-300 tabular-nums">
                          {checkoutPlan.maxFeaturedJobs} {isVi ? 'tin nổi bật' : 'featured jobs'}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {isVi ? 'Tổng thanh toán' : 'Total due'}
                      </span>
                      <span className="font-mono text-base font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {formatVnd(priceForCycle(checkoutPlan, billingCycle), lang)}
                      </span>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-normal text-slate-600 dark:text-slate-300 cursor-pointer">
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

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {isVi
                      ? 'Môi trường thanh toán mô phỏng trên TalentBridge: giao dịch được lưu lịch sử và kích hoạt quyền VIP ngay sau khi xác nhận.'
                      : 'Sandbox checkout on TalentBridge: payment is recorded in billing history and VIP benefits activate immediately.'}
                  </p>

                  <div className="flex items-center justify-end gap-2 pt-1">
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
                      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                        checkoutPlan.tier === 'VIP'
                          ? 'bg-amber-600 hover:bg-amber-700 text-white'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      {submitting ? (
                        <>
                          <Spinner />
                          {isVi ? 'Đang xử lý...' : 'Processing...'}
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 stroke-[1.5]" />
                          {isVi ? 'Xác nhận & kích hoạt' : 'Confirm & activate'}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Modal>
        )}

        <ConfirmDialog
          open={confirmCancelOpen}
          title={isVi ? 'Hủy gói VIP hiện tại?' : 'Cancel current VIP plan?'}
          message={
            isVi
              ? 'Bạn sẽ quay về gói Miễn phí và quyền ưu tiên hiển thị nổi bật sẽ được tắt ngay sau khi xác nhận.'
              : 'You will revert to the Free plan and priority spotlight placement will be turned off immediately.'
          }
          confirmLabel={isVi ? 'Xác nhận hủy gói' : 'Cancel plan'}
          danger
          busy={cancelling}
          onConfirm={confirmCancelPlan}
          onCancel={() => setConfirmCancelOpen(false)}
        />
      </div>
    </div>
  );
};
