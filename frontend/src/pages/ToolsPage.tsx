import React, { Suspense, lazy } from 'react';
import { NavLink, Navigate, useNavigate, useParams } from 'react-router-dom';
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
  { slug: 'salary', label: lang === 'vi' ? 'Tính lương Gross / Net' : 'Gross / Net salary', description: lang === 'vi' ? 'Quy đổi lương Gross sang Net theo bảo hiểm và thuế TNCN hiện hành.' : 'Convert Gross to Net salary based on current insurance and personal income tax.' },
  { slug: 'offer', label: lang === 'vi' ? 'So sánh offer' : 'Offer comparison', description: lang === 'vi' ? 'Đặt các offer cạnh nhau để so sánh tổng thu nhập và phúc lợi.' : 'Compare compensation packages and benefits side-by-side.' },
  { slug: 'cv-builder', label: lang === 'vi' ? 'Tạo CV' : 'CV builder', description: lang === 'vi' ? 'Soạn CV theo mẫu và xuất ra file.' : 'Create structured resumes and export to file.' },
  { slug: 'coding', label: lang === 'vi' ? 'Luyện code' : 'Code practice', description: lang === 'vi' ? 'Bài tập thuật toán để ôn phỏng vấn kỹ thuật.' : 'Practice coding challenges for technical interviews.' },
  { slug: 'roadmap', label: lang === 'vi' ? 'Lộ trình kỹ năng' : 'Skill roadmaps', description: lang === 'vi' ? 'Lộ trình học tham khảo cho các vị trí phổ biến.' : 'Skill roadmaps and career progression for popular roles.' },
] as const;

export const ToolsPage: React.FC = () => {
  const { tool } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const tools = getTools(language);
  const current = tools.find((t) => t.slug === tool);
  usePageTitle(current ? current.label : (isVi ? 'Công cụ' : 'Tools'));

  if (!current) return <Navigate to="/tools/salary" replace />;
  if (current.slug === 'cv-builder') return <Navigate to="/cv-builder" replace />;

  const goJobs = () => navigate('/jobs');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-slate-900 dark:text-slate-50">
        {isVi ? 'Công cụ nghề nghiệp' : 'Career tools'}
      </h1>
      <nav
        className="mt-5 flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800"
        aria-label={isVi ? 'Công cụ nghề nghiệp' : 'Career tools'}
      >
        {tools.map((t) => (
          <NavLink
            key={t.slug}
            to={`/tools/${t.slug}`}
            className={({ isActive }) =>
              `px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors duration-150 ${
                isActive
                  ? 'border-emerald-600 dark:border-emerald-400 text-slate-900 dark:text-slate-50'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{current.description}</p>
      <div className="mt-5">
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
