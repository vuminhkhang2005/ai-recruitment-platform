import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { NavLink, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Calculator, Code2, Compass, FileText, Scale } from 'lucide-react';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { PageLoader } from '../components/ui/primitives';

const SalaryCalculatorSection = lazy(() =>
  import('../components/career/SalaryCalculatorSection').then((m) => ({ default: m.SalaryCalculatorSection }))
);
const OfferNegotiationStudio = lazy(() =>
  import('../components/career/OfferNegotiationStudio').then((m) => ({ default: m.OfferNegotiationStudio }))
);
const TechAssessmentSandbox = lazy(() =>
  import('../components/career/TechAssessmentSandbox').then((m) => ({ default: m.TechAssessmentSandbox }))
);
const CareerRoadmapPreview = lazy(() =>
  import('../components/home/CareerRoadmapPreview').then((m) => ({ default: m.CareerRoadmapPreview }))
);

const getTools = (lang: string) => [
  {
    slug: 'salary',
    icon: Calculator,
    label: lang === 'vi' ? 'Tính lương Gross / Net' : 'Gross / Net salary',
    description:
      lang === 'vi'
        ? 'Quy đổi lương Gross sang Net theo mức lương cơ sở, trần đóng bảo hiểm và biểu thuế TNCN hiện hành.'
        : 'Convert Gross to Net salary accurately under current Vietnam social insurance caps and progressive income tax.',
  },
  {
    slug: 'offer',
    icon: Scale,
    label: lang === 'vi' ? 'So sánh offer' : 'Offer comparison',
    description:
      lang === 'vi'
        ? 'Đặt các gói đãi ngộ cạnh nhau để so sánh tổng thu nhập năm, thưởng KPI, cổ phần và tạo thư thương lượng.'
        : 'Compare total compensation packages side-by-side — base, KPI bonus, equity, benefits — and draft counter-offers.',
  },
  {
    slug: 'cv-builder',
    icon: FileText,
    label: lang === 'vi' ? 'Tạo CV' : 'CV builder',
    description:
      lang === 'vi'
        ? 'Soạn CV A4 song ngữ Việt – Anh trực tiếp trên giấy và xuất PDF chuẩn ATS.'
        : 'Craft bilingual A4 resumes directly on canvas and export crisp ATS-ready PDFs.',
  },
  {
    slug: 'coding',
    icon: Code2,
    label: lang === 'vi' ? 'Luyện code' : 'Code practice',
    description:
      lang === 'vi'
        ? 'Thực hành bài tập thuật toán và kiểm tra test case ngay trên trình duyệt để ôn phỏng vấn kỹ thuật.'
        : 'Practice algorithmic coding challenges with instant test-case feedback for technical interviews.',
  },
  {
    slug: 'roadmap',
    icon: Compass,
    label: lang === 'vi' ? 'Lộ trình kỹ năng' : 'Skill roadmaps',
    description:
      lang === 'vi'
        ? 'Đối chiếu kỹ năng hiện tại với yêu cầu tuyển dụng thực tế theo từng cột mốc thăng tiến.'
        : 'Benchmark current skills against real hiring expectations across structured career tracks.',
  },
] as const;

export const ToolsPage: React.FC = () => {
  const { tool } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const tools = getTools(language);
  const current = tools.find((t) => t.slug === tool);
  const navRef = useRef<HTMLElement>(null);
  const activeLinkRef = useRef<HTMLAnchorElement>(null);
  usePageTitle(current ? current.label : isVi ? 'Công cụ' : 'Tools');

  useEffect(() => {
    const nav = navRef.current;
    const active = activeLinkRef.current;
    if (!nav || !active) return;
    if (nav.scrollWidth <= nav.clientWidth) return;
    const targetLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
    nav.scrollTo({ left: Math.max(0, targetLeft), behavior: 'auto' });
  }, [current?.slug]);

  if (!current) return <Navigate to="/tools/salary" replace />;
  if (current.slug === 'cv-builder') return <Navigate to="/cv-builder" replace />;

  const goJobs = () => navigate('/jobs');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
      {/* Architectural Editorial Career Studio Header */}
      <header className="rounded-2xl overflow-hidden bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 shadow-soft-sm dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12]">
              {isVi ? 'Công cụ nghề nghiệp' : 'Career studio'}
            </h1>
            <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              {current.description}
            </p>
          </div>

          <nav
            ref={navRef}
            className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto flex-nowrap sm:flex-wrap pb-0.5 sm:pb-0 -mx-1 px-1 sm:mx-0 sm:px-0 relative"
            aria-label={isVi ? 'Công cụ nghề nghiệp' : 'Career tools'}
          >
            {tools.map((t) => {
              const Icon = t.icon;
              const isCurrent = t.slug === current.slug;
              return (
                <NavLink
                  key={t.slug}
                  ref={isCurrent ? activeLinkRef : undefined}
                  to={`/tools/${t.slug}`}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 border transition-colors duration-150 ${
                      isActive
                        ? 'bg-emerald-600 dark:bg-[#F2EFE9] border-emerald-600 dark:border-[#F2EFE9] text-white dark:text-[#151513] shadow-soft-xs'
                        : 'bg-[#FAF9F5] dark:bg-[#23221F] border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-900 dark:hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5 stroke-[1.6] shrink-0" />
                  <span>{t.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Right Architectural Desk Visual (Day/Night Adaptive, Cached from Hero) */}
        <div className="hidden lg:block lg:col-span-4 relative bg-[#EFECE5] dark:bg-[#171614] overflow-hidden min-h-[210px]">
          <img
            src="/images/hero-immersive-light.webp"
            alt=""
            aria-hidden="true"
            width={1344}
            height={756}
            className="block dark:hidden w-full h-full object-cover object-right"
          />
          <img
            src="/images/hero-immersive-dark.webp"
            alt=""
            aria-hidden="true"
            width={1344}
            height={756}
            className="hidden dark:block w-full h-full object-cover object-right"
          />
          <div
            className="block dark:hidden absolute inset-y-0 left-0 w-16 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%)',
            }}
            aria-hidden="true"
          />
          <div
            className="hidden dark:block absolute inset-y-0 left-0 w-16 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, rgba(28,27,25,1) 0%, rgba(28,27,25,0) 100%)',
            }}
            aria-hidden="true"
          />
        </div>
      </header>

      <div className="mt-7">
        <Suspense fallback={<PageLoader />}>
          {current.slug === 'salary' && <SalaryCalculatorSection onFindMatchingJobs={goJobs} />}
          {current.slug === 'offer' && <OfferNegotiationStudio onFindMatchingJobs={goJobs} />}
          {current.slug === 'coding' && <TechAssessmentSandbox />}
          {current.slug === 'roadmap' && <CareerRoadmapPreview />}
        </Suspense>
      </div>
    </div>
  );
};
