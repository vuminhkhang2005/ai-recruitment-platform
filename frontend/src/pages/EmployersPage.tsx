import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Crown, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { companyApi, jobApi, subscriptionApi } from '../lib/api';
import type { Company, SubscriptionPlan } from '../lib/types';
import { CompanyAvatar, btnPrimary, btnSecondary } from '../components/ui/primitives';
import { formatVnd } from '../components/ui/TierBadge';
import { EmployerWorkspaceShowcase } from '../components/employers/EmployerWorkspaceShowcase';

const STEPS_VI = [
  {
    index: '01',
    title: 'Tạo tài khoản & Xác minh doanh nghiệp',
    text: 'Đăng ký bằng email công việc và liên kết Mã số thuế doanh nghiệp để nhận huy hiệu Doanh nghiệp đã xác minh hiển thị trên mọi tin tuyển dụng.',
    outcome: 'Huy hiệu Xác minh doanh nghiệp',
  },
  {
    index: '02',
    title: 'Đăng tin & Chuẩn hóa trọng số kỹ năng',
    text: 'Thiết lập mô tả công việc, bộ kỹ năng cốt lõi, số năm kinh nghiệm tối thiểu và dải lương minh bạch để hệ thống ATS chấm điểm chuẩn xác.',
    outcome: 'Bộ lọc đa kỹ năng & dải lương rõ ràng',
  },
  {
    index: '03',
    title: 'Sàng lọc ATS & Phỏng vấn hội đồng',
    text: 'Xếp hạng ứng viên theo điểm khớp CV–JD giải thích được, chủ động mời ứng viên từ Kho ứng viên và tổng hợp phiếu chấm điểm phỏng vấn đa vòng.',
    outcome: 'Quy trình 5 vòng kèm lịch .ics',
  },
];

const STEPS_EN = [
  {
    index: '01',
    title: 'Create account & verify company',
    text: 'Sign up with your corporate email and link your company tax profile to earn the Verified Enterprise badge across every job posting.',
    outcome: 'Verified Enterprise Badge',
  },
  {
    index: '02',
    title: 'Post roles & standardize skill weights',
    text: 'Define job descriptions, required core skills, minimum years of experience, and transparent salary bands for accurate ATS ranking.',
    outcome: 'Structured Skills & Salary Bands',
  },
  {
    index: '03',
    title: 'Explainable ATS & panel interviews',
    text: 'Rank applicants by transparent CV–JD fit, invite Open-to-Work candidates from the Talent Pool, and collect structured multi-round scorecards.',
    outcome: '5-Stage Pipeline & .ics Invites',
  },
];

const VIP_BENEFITS_VI = [
  'Ưu tiên xếp đầu mục Doanh nghiệp đang tuyển ngay trên Trang chủ',
  'Gắn huy hiệu VIP Partner vàng kim và bật/tắt tối đa 10 tin tuyển dụng nổi bật',
  'Đẩy vị trí xuất hiện đầu kết quả tìm kiếm đa kỹ năng & xuất hóa đơn VAT điện tử',
];

const VIP_BENEFITS_EN = [
  'Priority placement in the Featured Employers section directly on the Homepage',
  'Burnished gold VIP Partner badge with flexible toggling for up to 10 spotlight jobs',
  'Top-of-search visibility across multi-skill queries plus corporate e-VAT invoicing',
];

const TEXT = {
  vi: {
    pageTitle: 'Dành cho nhà tuyển dụng',
    headline: 'Tuyển đúng người, minh bạch từ hồ sơ đến offer',
    subtitle:
      'Không gian tuyển dụng gọn gàng dành cho doanh nghiệp — kết hợp đối chiếu CV–JD giải thích được, tìm nguồn chủ động trong Kho ứng viên và vận hành hội đồng phỏng vấn 5 vòng.',
    dashboard: 'Vào bảng điều khiển HR',
    register: 'Tạo tài khoản nhà tuyển dụng',
    login: 'Đăng nhập nhà tuyển dụng',
    vipLink: 'Xem gói Doanh nghiệp VIP',
    heroCaption: 'Phòng tuyển dụng chuẩn hóa · Đối chiếu CV–JD giải thích được · Quy trình 5 vòng',
    heroAlt: 'Không gian phòng họp tuyển dụng kiến trúc sáng tự nhiên với bàn gỗ sồi và cửa kính khung thép',
    statCompanies: 'Doanh nghiệp xác minh',
    statJobs: 'Vị trí đang tuyển',
    statStages: 'Vòng tuyển minh bạch',
    partnersHeading: 'Các doanh nghiệp đang tuyển dụng trên TalentBridge',
    partnersAll: 'Xem tất cả doanh nghiệp',
    jobsOpen: 'vị trí',
    onboardingHeading: 'Khởi tạo quy trình tuyển dụng chuẩn trong một buổi chiều',
    onboardingSub:
      'Ba bước rõ ràng giúp đội ngũ HR chuẩn hóa tin tuyển dụng, sàng lọc theo năng lực thực chất và giữ trải nghiệm ứng viên chuyên nghiệp.',
    loungeAlt: 'Không gian phòng phỏng vấn kiến trúc yên tĩnh với hai ghế gỗ sồi bọc vải lanh và bàn đá travertine',
    loungeCaption: 'Xác minh pháp lý minh bạch · Giao tiếp hai chiều với ứng viên xuyên suốt 5 vòng',
    vipHeading: 'Đưa thương hiệu tuyển dụng lên vị trí đầu tiên',
    vipSub:
      'Gói Doanh nghiệp VIP Partner giúp công ty xuất hiện nổi bật trên Trang chủ và ưu tiên hiển thị tin tuyển dụng trước nhóm ứng viên phù hợp nhất.',
    vipCtaPrimary: 'Xem bảng giá Doanh nghiệp VIP',
    vipCtaSecondary: 'Bắt đầu miễn phí trước',
    vipAtelierAlt: 'Không gian làm việc điều hành buổi tối ấm áp với đèn đồng thau và bàn gỗ óc chó',
    perMonth: '/ tháng',
    featuredQuota: 'tin nổi bật linh hoạt',
  },
  en: {
    pageTitle: 'For employers',
    headline: 'Hire the right people, clearly from resume to offer',
    subtitle:
      'A calm enterprise ATS built for hiring teams — pairing explainable CV–JD matching, proactive Talent Pool sourcing, and structured 5-stage panel interviews.',
    dashboard: 'Go to Employer Dashboard',
    register: 'Create employer account',
    login: 'Employer sign in',
    vipLink: 'Explore VIP Partner plan',
    heroCaption: 'Structured hiring desk · Explainable CV–JD matching · 5-stage pipeline',
    heroAlt: 'Sunlit contemporary architectural conference room with natural white-oak table and matte-black steel windows',
    statCompanies: 'Verified companies',
    statJobs: 'Active openings',
    statStages: 'Transparent stages',
    partnersHeading: 'Verified employers actively hiring on TalentBridge',
    partnersAll: 'Browse all companies',
    jobsOpen: 'open roles',
    onboardingHeading: 'Launch a structured hiring workflow in a single afternoon',
    onboardingSub:
      'Three deliberate steps to verify your employer brand, standardize skill requirements, and run respectful panel interviews.',
    loungeAlt: 'Quiet sunlit architectural interview lounge with two oak-and-linen armchairs and a travertine table',
    loungeCaption: 'Tax-verified enterprise profiles · Clear two-way candidate updates across every stage',
    vipHeading: 'Put your hiring brand first on TalentBridge',
    vipSub:
      'Upgrade to Employer VIP Partner for Homepage spotlight placement, gold partner verification, and priority job ranking where top talent searches.',
    vipCtaPrimary: 'View Employer VIP plans',
    vipCtaSecondary: 'Start free first',
    vipAtelierAlt: 'Warm evening executive studio with dark walnut desk and brushed-brass pendant light',
    perMonth: '/ month',
    featuredQuota: 'flexible spotlight jobs',
  },
};

export const EmployersPage: React.FC = () => {
  const { language } = useLanguage();
  const en = language === 'en';
  const t = TEXT[en ? 'en' : 'vi'];
  const steps = en ? STEPS_EN : STEPS_VI;
  const vipBenefits = en ? VIP_BENEFITS_EN : VIP_BENEFITS_VI;

  usePageTitle(t.pageTitle);
  const { isRecruiter } = useAuth();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [totalOpenJobs, setTotalOpenJobs] = useState<number | null>(null);
  const [vipPlan, setVipPlan] = useState<SubscriptionPlan | null>(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      companyApi.list(),
      jobApi.filterOptions(),
      subscriptionApi.listPlans(),
    ]).then(([compRes, filterRes, plansRes]) => {
      if (!active) return;
      if (compRes.status === 'fulfilled' && Array.isArray(compRes.value)) {
        setCompanies(compRes.value);
      }
      if (filterRes.status === 'fulfilled' && filterRes.value) {
        setTotalOpenJobs(filterRes.value.totalOpenJobs);
      }
      if (plansRes.status === 'fulfilled' && Array.isArray(plansRes.value)) {
        const employerVip = plansRes.value.find(
          (p) => p.targetRole === 'RECRUITER' && (p.tier === 'VIP' || p.code.includes('VIP'))
        );
        if (employerVip) setVipPlan(employerVip);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const verifiedCount = companies.length > 0 ? companies.length : 22;
  const openJobsDisplay = totalOpenJobs != null && totalOpenJobs > 0 ? totalOpenJobs : 88;
  const partnerShowcase = [...companies]
    .sort((a, b) => {
      const aVip = a.planTier === 'VIP' || a.featured ? 1 : 0;
      const bVip = b.planTier === 'VIP' || b.featured ? 1 : 0;
      if (aVip !== bVip) return bVip - aVip;
      return (b.openJobsCount ?? 0) - (a.openJobsCount ?? 0);
    })
    .slice(0, 8);

  const vipMonthly = vipPlan ? Number(vipPlan.priceMonthly ?? 4990000) : 4990000;
  const vipQuota = vipPlan?.maxFeaturedJobs ?? 10;

  return (
    <div className="pb-20">
      {/* BAND 1: Asymmetric Architectural Editorial Hero */}
      <section className="border-b border-slate-200/90 dark:border-slate-800/90 bg-[#F6F5F0] dark:bg-[#151513]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Narrative */}
            <div className="lg:col-span-6">
              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.3rem] font-normal tracking-tight text-slate-900 dark:text-slate-50 leading-[1.08]">
                {t.headline}
              </h1>
              <p className="mt-5 text-slate-600 dark:text-slate-400 text-base sm:text-lg leading-relaxed max-w-xl">
                {t.subtitle}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                {isRecruiter ? (
                  <Link
                    to="/employer"
                    data-testid="employer-hero-dashboard-cta"
                    className={`${btnPrimary} w-full sm:w-auto justify-center px-6 py-3`}
                  >
                    <span>{t.dashboard}</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.75]" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register?role=recruiter"
                      data-testid="employer-hero-register-cta"
                      className={`${btnPrimary} w-full sm:w-auto justify-center px-6 py-3`}
                    >
                      <span>{t.register}</span>
                      <ArrowRight className="w-4 h-4 stroke-[1.75]" />
                    </Link>
                    <Link
                      to="/login?next=/employer"
                      data-testid="employer-hero-login-cta"
                      className={`${btnSecondary} w-full sm:w-auto justify-center px-5 py-3`}
                    >
                      {t.login}
                    </Link>
                  </>
                )}
              </div>

              <div className="mt-4">
                <Link
                  to="/pricing?role=employer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 stroke-[1.75]" />
                  <span>{t.vipLink}</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
                </Link>
              </div>

              {/* Quiet Live Platform Pulse */}
              <div className="mt-10 pt-6 border-t border-slate-200/90 dark:border-slate-800 grid grid-cols-3 gap-5 max-w-lg">
                <div>
                  <p className="font-mono text-2xl font-medium tabular-nums text-slate-900 dark:text-slate-50">
                    {verifiedCount}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.statCompanies}</p>
                </div>
                <div className="border-l border-slate-200/90 dark:border-slate-800 pl-5">
                  <p className="font-mono text-2xl font-medium tabular-nums text-slate-900 dark:text-slate-50">
                    {openJobsDisplay}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.statJobs}</p>
                </div>
                <div className="border-l border-slate-200/90 dark:border-slate-800 pl-5">
                  <p className="font-mono text-2xl font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                    5
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.statStages}</p>
                </div>
              </div>
            </div>

            {/* Right Framed Architectural Photography */}
            <div className="lg:col-span-6">
              <figure className="relative rounded-2xl overflow-hidden border border-slate-200/90 dark:border-slate-800 bg-slate-100 dark:bg-[#1C1B19] shadow-soft-lg">
                <img
                  src="/images/employer-hero-boardroom.webp"
                  alt={t.heroAlt}
                  width={1344}
                  height={756}
                  className="w-full aspect-[16/10] object-cover object-center dark:brightness-[0.86] dark:contrast-[1.04]"
                />
                <figcaption className="px-4 sm:px-5 py-3 bg-white/95 dark:bg-[#1C1B19]/95 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                    {t.heroCaption}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 dark:text-emerald-400 shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 stroke-[1.75]" />
                    <span>ATS</span>
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: Real Verified Employers Strip */}
      {partnerShowcase.length > 0 && (
        <section
          className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#191816]"
          aria-label={t.partnersHeading}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-sm font-medium text-slate-600 dark:text-slate-400">
                {t.partnersHeading}
              </h2>
              <Link
                to="/companies"
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                <span>{t.partnersAll}</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {partnerShowcase.map((company) => {
                const isVip = company.planTier === 'VIP' || company.featured;
                return (
                  <Link
                    key={company.id}
                    to={`/companies/${company.id}`}
                    className="group flex items-center gap-3 px-3.5 py-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-[#FAF9F5] dark:bg-[#1E1D1B] hover:border-emerald-600/50 dark:hover:border-emerald-400/50 transition-colors duration-150 min-w-0"
                  >
                    <CompanyAvatar name={company.name} logoUrl={company.logoUrl} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors duration-150">
                          {company.name}
                        </span>
                        {isVip && (
                          <Crown
                            className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 stroke-[1.75]"
                            aria-label="VIP Partner"
                          />
                        )}
                      </div>
                      <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                        {company.openJobsCount} {t.jobsOpen}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* BAND 3: Interactive Workspace Showcase */}
      <EmployerWorkspaceShowcase en={en} isRecruiter={isRecruiter} />

      {/* BAND 4: 3-Step Verified Onboarding Story + Interview Lounge Photograph */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24"
        aria-labelledby="employer-onboarding-heading"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left 5 cols: Architectural Interview Lounge Photograph */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <figure className="rounded-2xl overflow-hidden border border-slate-200/90 dark:border-slate-800 bg-slate-100 dark:bg-[#1C1B19] shadow-soft-md">
              <img
                src="/images/employer-interview-lounge.webp"
                alt={t.loungeAlt}
                width={1344}
                height={756}
                className="w-full aspect-[4/3] object-cover object-center dark:brightness-[0.86] dark:contrast-[1.04]"
              />
              <figcaption className="px-4 sm:px-5 py-3.5 bg-white dark:bg-[#1C1B19] border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.loungeCaption}
              </figcaption>
            </figure>
          </div>

          {/* Right 7 cols: Editorial Hairline 3-Step Timeline */}
          <div className="lg:col-span-7">
            <h2
              id="employer-onboarding-heading"
              className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-slate-50 leading-[1.14]"
            >
              {t.onboardingHeading}
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.onboardingSub}
            </p>

            <ol className="mt-8 divide-y divide-slate-200/90 dark:divide-slate-800 border-y border-slate-200/90 dark:border-slate-800">
              {steps.map((step) => (
                <li key={step.index} className="py-6 flex items-start gap-5 sm:gap-7">
                  <span className="font-mono text-2xl sm:text-3xl font-normal tabular-nums text-emerald-700 dark:text-emerald-400 leading-none pt-0.5 shrink-0">
                    {step.index}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {step.text}
                    </p>
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <Check className="w-3.5 h-3.5 stroke-[2]" />
                      <span>{step.outcome}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* BAND 5: Employer VIP Partner Twilight Feature Band */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24"
        aria-labelledby="employer-vip-heading"
      >
        <div className="rounded-2xl overflow-hidden bg-[#171614] text-[#F2EFE9] border border-slate-800/90 shadow-soft-lg grid grid-cols-1 lg:grid-cols-12">
          {/* Left 6 cols: Twilight Architectural Atelier Photograph */}
          <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] lg:min-h-full">
            <img
              src="/images/employer-vip-atelier.webp"
              alt={t.vipAtelierAlt}
              width={1344}
              height={756}
              className="w-full h-full object-cover object-center"
            />
            <div
              className="hidden lg:block absolute inset-y-0 right-0 w-24 pointer-events-none"
              style={{
                background: 'linear-gradient(90deg, rgba(23,22,20,0) 0%, rgba(23,22,20,1) 100%)',
              }}
              aria-hidden="true"
            />
          </div>

          {/* Right 6 cols: VIP Partner Offer & CTAs */}
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-950/80 text-amber-300 border border-amber-500/40 whitespace-nowrap shrink-0">
                <Crown className="w-3.5 h-3.5 text-amber-400 stroke-[1.75] shrink-0" />
                <span>VIP Partner</span>
              </span>
              <span className="font-mono text-xs text-[#C8C2B8] tabular-nums">
                {formatVnd(vipMonthly, en ? 'en' : 'vi')} {t.perMonth} · {vipQuota} {t.featuredQuota}
              </span>
            </div>

            <h2
              id="employer-vip-heading"
              className="mt-4 font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[#F6F3EC] leading-[1.12]"
            >
              {t.vipHeading}
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-[#BEB8AE] leading-relaxed">
              {t.vipSub}
            </p>

            <ul className="mt-6 space-y-3">
              {vipBenefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-sm text-[#E7E2D8]">
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-emerald-900/70 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[2.2]" />
                  </span>
                  <span className="leading-snug">{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/pricing?role=employer"
                data-testid="employer-vip-pricing-cta"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F2EFE9] hover:bg-white text-[#151513] px-5 py-3 text-sm font-medium active:scale-[0.98] transition-[background-color,transform] duration-150"
              >
                <span>{t.vipCtaPrimary}</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" />
              </Link>
              <Link
                to={isRecruiter ? '/employer' : '/register?role=recruiter'}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 hover:border-white/40 hover:bg-white/5 text-[#F2EFE9] px-5 py-3 text-sm font-medium transition-colors duration-150"
              >
                <span>{isRecruiter ? t.dashboard : t.vipCtaSecondary}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
