import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  BellRing,
  Briefcase,
  Building2,
  Calculator,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  FileText,
  GraduationCap,
  HeartPulse,
  Landmark,
  MapPin,
  Megaphone,
  MousePointerClick,
  PenTool,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  TrendingUp,
  Truck,
  UploadCloud,
  UserPlus,
  Users,
  Workflow,
} from 'lucide-react';
import { aiApi, candidateApi, companyApi, jobApi } from '../lib/api';
import { getCityLabel } from '../lib/format';
import type { Company, CvItem, Job, RecommendedJob, SkillMatchMode } from '../lib/types';
import { SearchBar } from '../components/jobs/SearchBar';
import { JobCard } from '../components/jobs/JobCard';
import { CompanyAvatar, EmptyState, ErrorBox, Spinner, resolveCompanyBanner } from '../components/ui/primitives';
import { TierBadge } from '../components/ui/TierBadge';
import { MultiSkillSelector } from '../components/ui/MultiSkillSelector';
import { useMatchScores } from '../lib/useMatchScores';
import { useMyApplications } from '../context/MyApplicationsContext';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';

const POPULAR_KEYWORDS_VI = ['Kinh doanh', 'Marketing', 'Tài chính', 'Logistics', 'Java', 'Thiết kế'];
const POPULAR_KEYWORDS_EN = ['Sales', 'Marketing', 'Finance', 'Logistics', 'Java', 'Design'];

/** Disciplines shown in the interactive editorial directory (strictly monochrome + emerald accent). */
const getSpecialties = (lang: string) => [
  {
    keyword: 'Developer',
    matchTerms: ['developer', 'software engineer', 'backend', 'frontend', 'fullstack', 'full-stack', 'java', 'react', 'devops', 'flutter', 'kotlin', 'golang', 'cloud architect'],
    label: lang === 'vi' ? 'Công nghệ thông tin' : 'Information Technology',
    roles: lang === 'vi' ? 'Backend · Cloud · React' : 'Backend · Cloud · React',
    icon: Code2,
  },
  {
    keyword: 'Kinh doanh',
    matchTerms: ['kinh doanh', 'bán hàng', 'sales', 'b2b', 'account manager', 'account executive', 'business development', 'leasing', 'property consultant', 'showroom', 'partnership'],
    label: lang === 'vi' ? 'Kinh doanh & Bán lẻ' : 'Sales & Retail',
    roles: lang === 'vi' ? 'B2B · Account · Bán lẻ' : 'B2B · Account · Retail',
    icon: TrendingUp,
  },
  {
    keyword: 'Marketing',
    matchTerms: ['marketing', 'seo', 'sem', 'content', 'brand manager', 'livestream', 'trade marketing', 'e-commerce', 'crm', 'truyền thông'],
    label: lang === 'vi' ? 'Marketing & TMĐT' : 'Marketing & E-commerce',
    roles: lang === 'vi' ? 'Brand · SEO · TMĐT' : 'Brand · SEO · Growth',
    icon: Megaphone,
  },
  {
    keyword: 'Tài chính',
    matchTerms: ['tài chính', 'ngân hàng', 'kế toán', 'kiểm toán', 'accounting', 'accountant', 'auditing', 'financial audit', 'assurance', 'corporate tax', 'transfer pricing', 'fp&a', 'wealth management', 'credit appraisal', 'credit risk', 'due diligence', 'relationship manager'],
    label: lang === 'vi' ? 'Tài chính – Kiểm toán' : 'Finance, Tax & Audit',
    roles: lang === 'vi' ? 'FP&A · Kiểm toán · Thuế' : 'FP&A · Audit · Tax',
    icon: Landmark,
  },
  {
    keyword: 'Logistics',
    matchTerms: ['logistics', 'supply chain', 'import-export', 'customs', 'warehouse', 'freight', 'fulfillment', 'procurement', 'dispatch', 'chuỗi cung ứng', 'xuất nhập khẩu'],
    label: lang === 'vi' ? 'Logistics & Cung ứng' : 'Supply Chain & Logistics',
    roles: lang === 'vi' ? 'Xuất nhập khẩu · Kho vận' : 'Freight · Warehouse · Ops',
    icon: Truck,
  },
  {
    keyword: 'Sản xuất',
    matchTerms: ['manufacturing', 'industrial', 'automation', 'plc', 'qa/qc', 'biomedical', 'culinary quality', 'sản xuất', 'cơ khí', 'tự động hóa'],
    label: lang === 'vi' ? 'Sản xuất & Kỹ thuật' : 'Manufacturing & Engineering',
    roles: lang === 'vi' ? 'Tự động hóa · QA/QC · PLC' : 'Automation · QA/QC · PLC',
    icon: Cpu,
  },
  {
    keyword: 'Y tế',
    matchTerms: ['pharmacist', 'hospital', 'medical', 'clinical', 'patient', 'healthcare', 'y tế', 'dược', 'bệnh viện'],
    label: lang === 'vi' ? 'Y tế & Dược phẩm' : 'Healthcare & Pharma',
    roles: lang === 'vi' ? 'Lâm sàng · Dược · Bệnh viện' : 'Clinical · Pharma · Care',
    icon: HeartPulse,
  },
  {
    keyword: 'Giáo dục',
    matchTerms: ['ielts', 'instructor', 'academic', 'curriculum', 'admissions', 'education', 'campus', 'giáo dục', 'giảng viên', 'đào tạo'],
    label: lang === 'vi' ? 'Giáo dục & Đào tạo' : 'Education & Training',
    roles: lang === 'vi' ? 'IELTS · Học thuật · Đào tạo' : 'IELTS · Academic · L&D',
    icon: GraduationCap,
  },
  {
    keyword: 'Thiết kế',
    matchTerms: ['thiết kế', 'đồ họa', 'designer', 'architectural', 'jewelry', 'ui/ux', 'figma', '3d product', 'kiến trúc'],
    label: lang === 'vi' ? 'Thiết kế & Kiến trúc' : 'Design & Architecture',
    roles: lang === 'vi' ? 'UI/UX · 3D · Kiến trúc' : 'UI/UX · 3D · Architecture',
    icon: PenTool,
  },
  {
    keyword: 'Nhân sự',
    matchTerms: ['nhân sự', 'tuyển dụng', 'hành chính', 'talent acquisition', 'hrbp', 'human resources', 'c&b', 'payroll', 'restaurant', 'hospitality', 'customer experience'],
    label: lang === 'vi' ? 'Nhân sự & Dịch vụ' : 'HR & Hospitality',
    roles: lang === 'vi' ? 'HRBP · C&B · Dịch vụ' : 'HRBP · C&B · Hospitality',
    icon: Users,
  },
];

type TabKey = 'all' | 'salary' | 'urgent' | 'remote';
const getTabs = (lang: string): { key: TabKey; label: string; to: string }[] => [
  { key: 'all', label: lang === 'vi' ? 'Tất cả việc làm' : 'All jobs', to: '/jobs' },
  { key: 'salary', label: lang === 'vi' ? 'Lương từ 30 triệu' : '30M+ salary', to: '/jobs?sort=salary' },
  { key: 'urgent', label: lang === 'vi' ? 'Tuyển gấp' : 'Urgent', to: '/jobs' },
  { key: 'remote', label: lang === 'vi' ? 'Remote / Hybrid' : 'Remote / Hybrid', to: '/jobs?type=REMOTE' },
];

const filterJobs = (jobs: Job[], tab: TabKey) => {
  switch (tab) {
    case 'salary':
      return jobs
        .filter((j) => (j.maxSalary ?? j.minSalary ?? 0) >= 30_000_000)
        .sort((a, b) => (b.maxSalary ?? 0) - (a.maxSalary ?? 0));
    case 'urgent':
      return jobs.filter((j) => j.urgent);
    case 'remote':
      return jobs.filter((j) => j.jobType === 'REMOTE' || j.jobType === 'HYBRID');
    default:
      return jobs;
  }
};

const SectionHeading: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => (
  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
    <div className="max-w-2xl">
      <h2 className="font-editorial text-2xl sm:text-[34px] text-slate-900 dark:text-slate-50 leading-[1.15]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
    {action}
  </div>
);

const SeeAll: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link
    to={to}
    className="shrink-0 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors duration-150"
  >
    {children}
    <ArrowRight className="w-4 h-4 stroke-[1.5]" />
  </Link>
);

const getPipelineStages = (lang: string) => [
  {
    step: 1,
    name: lang === 'vi' ? 'Ứng tuyển' : 'Applied',
    short: lang === 'vi' ? 'Ứng tuyển' : 'Applied',
    icon: Send,
    badge: lang === 'vi' ? 'Tiếp nhận hồ sơ' : 'Profile intake',
    sla: lang === 'vi' ? '< 15 phút' : '< 15 mins',
    title: lang === 'vi' ? 'Tiếp nhận hồ sơ và đồng bộ dữ liệu ứng viên' : 'Candidate intake and profile synchronization',
    desc: lang === 'vi'
      ? 'Tự động tiếp nhận CV từ mọi kênh tuyển dụng, trích xuất thông tin liên hệ và gửi email xác nhận cho ứng viên.'
      : 'Capture CVs across postings, extract contact details, and send confirmation emails automatically.',
    highlight: lang === 'vi' ? 'Tự động gửi email xác nhận ứng tuyển' : 'Automated application confirmation email',
  },
  {
    step: 2,
    name: lang === 'vi' ? 'Sàng lọc' : 'Screening',
    short: lang === 'vi' ? 'Sàng lọc' : 'Screening',
    icon: Search,
    badge: lang === 'vi' ? 'Đánh giá năng lực' : 'Skill assessment',
    sla: lang === 'vi' ? '< 24 giờ' : '< 24 hours',
    title: lang === 'vi' ? 'Sàng lọc hồ sơ và so khớp kỹ năng công việc' : 'Resume screening and skill matching',
    desc: lang === 'vi'
      ? 'Phân tích độ tương thích giữa kinh nghiệm thực tế và kỹ năng chuyên môn của ứng viên với yêu cầu mô tả công việc.'
      : 'Compare candidate experience and domain skills directly against job description requirements.',
    highlight: lang === 'vi' ? 'Chấm điểm độ khớp kỹ năng giải thích rõ ràng' : 'Explainable skill match breakdown',
  },
  {
    step: 3,
    name: lang === 'vi' ? 'Phỏng vấn' : 'Interview',
    short: lang === 'vi' ? 'Phỏng vấn' : 'Interview',
    icon: Calendar,
    badge: lang === 'vi' ? 'Lên lịch & Đánh giá' : 'Schedule & evaluate',
    sla: lang === 'vi' ? '2 – 3 ngày' : '2 – 3 days',
    title: lang === 'vi' ? 'Xếp lịch phỏng vấn và chấm điểm hội đồng' : 'Interview scheduling and panel evaluation',
    desc: lang === 'vi'
      ? 'Gửi thư mời kèm tệp lịch .ics đồng bộ Google/Outlook và phiếu đánh giá năng lực chuẩn hóa theo 4 tiêu chí.'
      : 'Send calendar invites with .ics files for Google/Outlook and standardized 4-criteria scorecards.',
    highlight: lang === 'vi' ? 'Đính kèm lịch .ics và phiếu Scorecard 4 tiêu chí' : 'Calendar .ics invites and 4-criteria scorecards',
  },
  {
    step: 4,
    name: lang === 'vi' ? 'Offer' : 'Offer',
    short: lang === 'vi' ? 'Gửi Offer' : 'Send offer',
    icon: Award,
    badge: lang === 'vi' ? 'Thỏa thuận đãi ngộ' : 'Offer terms',
    sla: lang === 'vi' ? '1 – 2 ngày' : '1 – 2 days',
    title: lang === 'vi' ? 'Đề xuất đãi ngộ và phát hành thư mời nhận việc' : 'Compensation proposal and offer issuance',
    desc: lang === 'vi'
      ? 'Cấu hình rõ mức lương, phụ cấp, phúc lợi và theo dõi phản hồi trực tuyến của ứng viên trên cùng một luồng.'
      : 'Configure base salary, allowances, benefits, and track candidate responses in one place.',
    highlight: lang === 'vi' ? 'Xác nhận và trao đổi điều khoản trực tuyến' : 'Online offer review and confirmation',
  },
  {
    step: 5,
    name: lang === 'vi' ? 'Đã tuyển' : 'Hired',
    short: lang === 'vi' ? 'Đã tuyển' : 'Hired',
    icon: CheckCircle2,
    badge: lang === 'vi' ? 'Tuyển thành công' : 'Placement complete',
    sla: lang === 'vi' ? 'Hoàn tất' : 'Completed',
    title: lang === 'vi' ? 'Chốt tuyển dụng và lưu lịch sử phễu chuyển đổi' : 'Placement close and funnel analytics sync',
    desc: lang === 'vi'
      ? 'Cập nhật tỷ lệ chuyển đổi thực tế của từng vòng và lưu toàn bộ nhật ký xử lý hồ sơ phục vụ báo cáo tuyển dụng.'
      : 'Update real stage conversion metrics and archive the hiring trail for recruitment reporting.',
    highlight: lang === 'vi' ? 'Cập nhật tự động vào báo cáo phễu tuyển dụng' : 'Synced automatically to hiring funnel reports',
  },
];

const RecruitmentProgressTracker: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const pipelineStages = getPipelineStages(language);
  const [activeStageIndex, setActiveStageIndex] = useState(1);
  const activeStage = pipelineStages[activeStageIndex];

  return (
    <div
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F6F5F0] dark:bg-[#151513] p-5 sm:p-6"
      data-testid="recruitment-progress-tracker"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
          {isVi ? 'Quy trình tuyển dụng 5 vòng' : '5-stage recruitment workflow'}
        </p>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {isVi ? `Giai đoạn ${activeStage.step}/5` : `Stage ${activeStage.step}/5`}
        </span>
      </div>

      {/* Quiet architectural stepper */}
      <div className="mt-6">
        <div className="relative">
          <div className="absolute top-4 left-4 right-4 h-px bg-slate-300 dark:bg-slate-700" />
          <div
            className="absolute top-4 left-4 h-0.5 bg-emerald-600 dark:bg-emerald-400 transition-[width] duration-300 ease-unslop"
            style={{ width: `calc((100% - 2rem) * ${activeStageIndex / (pipelineStages.length - 1)})` }}
          />

          <div className="relative flex justify-between items-start">
            {pipelineStages.map((s, idx) => {
              const isCompleted = idx < activeStageIndex;
              const isCurrent = idx === activeStageIndex;
              const Icon = s.icon;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setActiveStageIndex(idx)}
                  className="flex flex-col items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg cursor-pointer"
                  aria-label={isVi ? `Bước ${s.step}: ${s.name}` : `Step ${s.step}: ${s.name}`}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150 relative z-10 border ${
                      isCompleted
                        ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-500 text-white'
                        : isCurrent
                          ? 'bg-slate-900 dark:bg-[#F2EFE9] border-slate-900 dark:border-[#F2EFE9] text-white dark:text-[#151513]'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 group-hover:border-slate-500'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[2]" />
                    ) : (
                      <Icon className="w-3.5 h-3.5 stroke-[1.5]" />
                    )}
                  </div>
                  <p
                    className={`mt-2 text-xs transition-colors duration-150 text-center ${
                      isCurrent
                        ? 'text-slate-900 dark:text-slate-50 font-medium'
                        : isCompleted
                          ? 'text-slate-700 dark:text-slate-300 font-normal'
                          : 'text-slate-500 dark:text-slate-400 font-normal'
                    }`}
                  >
                    {s.step}. {s.short}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage Detail Panel (hairline-separated, zero nested card) */}
        <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/60 dark:border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-medium px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 tabular-nums">
                0{activeStage.step}
              </span>
              <div>
                <h3 className="text-sm font-medium text-slate-900 dark:text-slate-50">
                  {activeStage.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeStage.badge}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <Clock className="w-3.5 h-3.5 stroke-[1.5] text-slate-400" />
              SLA {activeStage.sla}
            </span>
          </div>

          <div className="mt-3.5">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {activeStage.title}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeStage.desc}
            </p>
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-200/60 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
              {activeStage.highlight}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveStageIndex((prev) => Math.max(0, prev - 1))}
                disabled={activeStageIndex === 0}
                className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 disabled:opacity-35 disabled:cursor-not-allowed hover:border-slate-300 dark:hover:border-slate-600 transition-colors duration-150 cursor-pointer"
                aria-label={isVi ? 'Giai đoạn trước' : 'Previous stage'}
              >
                {isVi ? '← Trước' : '← Previous'}
              </button>
              <button
                type="button"
                onClick={() => setActiveStageIndex((prev) => Math.min(pipelineStages.length - 1, prev + 1))}
                disabled={activeStageIndex === pipelineStages.length - 1}
                className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 disabled:opacity-35 disabled:cursor-not-allowed hover:border-slate-300 dark:hover:border-slate-600 transition-colors duration-150 cursor-pointer"
                aria-label={isVi ? 'Giai đoạn kế tiếp' : 'Next stage'}
              >
                {isVi ? 'Sau →' : 'Next →'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet link strip (1-col on mobile so labels never crush to 35px) */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
        {[
          { icon: Briefcase, label: isVi ? 'Tin tuyển dụng' : 'Job openings', to: '/employers' },
          { icon: Users, label: isVi ? 'Quản lý ứng viên' : 'Candidates', to: '/employers' },
          { icon: BellRing, label: isVi ? 'Lịch phỏng vấn' : 'Interviews', to: '/employers' },
        ].map((t) => (
          <Link
            key={t.label}
            to={t.to}
            className="px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition-colors duration-150 flex items-center justify-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            <t.icon className="w-3.5 h-3.5 stroke-[1.5] text-slate-500 dark:text-slate-400 shrink-0" />
            <span className="truncate">{t.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const HomePage: React.FC = () => {
  usePageTitle();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const specialties = useMemo(() => getSpecialties(language), [language]);
  const tabs = useMemo(() => getTabs(language), [language]);
  const { user, isAuthenticated, isRecruiter } = useAuth();
  const [allJobs, setAllJobs] = useState<Job[] | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [allCompanies, setAllCompanies] = useState<Company[] | null>(null);
  const [specialtyCounts, setSpecialtyCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabKey>('all');
  const { appliedJobIds } = useMyApplications();
  const [homeRecs, setHomeRecs] = useState<RecommendedJob[]>([]);
  const [loadingHomeRecs, setLoadingHomeRecs] = useState(false);
  const [candidateCvs, setCandidateCvs] = useState<CvItem[]>([]);
  const [selectedHomeCvId, setSelectedHomeCvId] = useState<number | null>(null);

  useEffect(() => {
    if (isAuthenticated && !isRecruiter) {
      candidateApi
        .listCvs()
        .then((cvs) => {
          setCandidateCvs(cvs);
          const def = cvs.find((c) => c.isDefault) ?? cvs[0];
          if (def && !selectedHomeCvId) {
            setSelectedHomeCvId(def.id);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, isRecruiter]);

  useEffect(() => {
    if (isAuthenticated && !isRecruiter) {
      setLoadingHomeRecs(true);
      aiApi
        .getRecommendedJobs(6, selectedHomeCvId, 50)
        .then((recs) => setHomeRecs(recs))
        .catch(() => {})
        .finally(() => setLoadingHomeRecs(false));
    } else {
      setHomeRecs([]);
    }
  }, [isAuthenticated, isRecruiter, selectedHomeCvId]);

  const load = () => {
    setError(null);
    jobApi
      .search({ page: 0, size: 150, sortBy: 'newest' })
      .then((p) => {
        setAllJobs(p.items);
        setTotal(p.totalElements);
        const counts: Record<string, number> = {};
        for (const s of specialties) {
          const terms = s.matchTerms?.map((t) => t.toLowerCase()) ?? [s.keyword.toLowerCase()];
          counts[s.keyword] = p.items.filter((j) => {
            const haystack = `${j.title ?? ''} ${j.description ?? ''} ${(j.skills ?? []).join(' ')}`.toLowerCase();
            return terms.some((term) => haystack.includes(term));
          }).length;
        }
        setSpecialtyCounts(counts);
      })
      .catch((e: Error) => setError(e.message));
    companyApi
      .list()
      .then((list) => setAllCompanies(list))
      .catch(() => setAllCompanies([]));
  };

  useEffect(load, [specialties]);

  const visibleJobs = useMemo(() => (allJobs ? filterJobs(allJobs, tab).slice(0, 6) : null), [allJobs, tab]);
  const scores = useMatchScores(visibleJobs?.map((j) => j.id) ?? []);

  const [activeDisciplineKey, setActiveDisciplineKey] = useState<string>('Developer');

  // Derive live hiring roles, top salary ceiling, urgent roles, and unique employer count per discipline from real jobs
  const specialtyInsights = useMemo(() => {
    const map: Record<
      string,
      {
        count: number;
        urgentCount: number;
        totalCompanies: number;
        topSalaryLabel: string | null;
        topJobs: Job[];
      }
    > = {};
    if (!allJobs) return map;

    for (const s of specialties) {
      const terms = s.matchTerms?.map((t) => t.toLowerCase()) ?? [s.keyword.toLowerCase()];
      const matched = allJobs.filter((j) => {
        const haystack = `${j.title ?? ''} ${j.description ?? ''} ${(j.skills ?? []).join(' ')}`.toLowerCase();
        return terms.some((term) => haystack.includes(term));
      });

      const companyIds = new Set<number>();
      let maxVndSalary = 0;
      for (const j of matched) {
        if (j.companyId) companyIds.add(j.companyId);
        const cur = (j.currency || 'VND').toUpperCase();
        if (cur === 'VND') {
          const ceiling = j.maxSalary ?? j.minSalary ?? 0;
          if (ceiling > maxVndSalary) maxVndSalary = ceiling;
        }
      }

      // Rank roles: direct title match first so preview jobs are 100% authentic to the discipline, then VIP priority & salary
      const titleMatches = (j: Job) => {
        const lowerTitle = (j.title ?? '').toLowerCase();
        return terms.some((term) => lowerTitle.includes(term));
      };
      const sorted = [...matched].sort(
        (a, b) =>
          Number(titleMatches(b)) - Number(titleMatches(a)) ||
          (b.priorityWeight ?? 0) - (a.priorityWeight ?? 0) ||
          (b.maxSalary ?? b.minSalary ?? 0) - (a.maxSalary ?? a.minSalary ?? 0)
      );
      const topJobs: Job[] = [];
      const usedCompanies = new Set<number>();
      for (const j of sorted) {
        if (topJobs.length >= 3) break;
        if (!j.companyId || !usedCompanies.has(j.companyId)) {
          topJobs.push(j);
          if (j.companyId) usedCompanies.add(j.companyId);
        }
      }
      if (topJobs.length < 3) {
        for (const j of sorted) {
          if (topJobs.length >= 3) break;
          if (!topJobs.some((x) => x.id === j.id)) topJobs.push(j);
        }
      }

      const maxM = maxVndSalary >= 1_000_000 ? Math.round(maxVndSalary / 1_000_000) : 0;
      const topSalaryLabel =
        maxM > 0 ? (isVi ? `Lương tới ${maxM} triệu` : `Up to ${maxM}M VND`) : null;

      map[s.keyword] = {
        count: matched.length,
        urgentCount: matched.filter((j) => j.urgent).length,
        totalCompanies: companyIds.size,
        topSalaryLabel,
        topJobs,
      };
    }
    return map;
  }, [allJobs, specialties, isVi]);

  const activeSpecialty =
    specialties.find((s) => s.keyword === activeDisciplineKey) ?? specialties[0];
  const activeInsight = specialtyInsights[activeSpecialty.keyword];

  const [homeSkills, setHomeSkills] = useState<string[]>([]);
  const [homeSkillMode, setHomeSkillMode] = useState<SkillMatchMode>('ALL');
  const [showHomeSkillPicker, setShowHomeSkillPicker] = useState(false);

  const search = (keyword: string, city: string) => {
    const qs = new URLSearchParams();
    if (keyword) qs.set('q', keyword);
    if (city) qs.set('city', city);
    if (homeSkills.length > 0) {
      qs.set('skills', homeSkills.join(','));
      qs.set('skillMode', homeSkillMode);
    }
    navigate(`/jobs${qs.toString() ? `?${qs}` : ''}`);
  };

  const ranked = allCompanies
    ? [...allCompanies].sort(
        (a, b) =>
          (b.priorityWeight ?? 0) - (a.priorityWeight ?? 0) ||
          b.openJobsCount - a.openJobsCount
      )
    : null;
  const hiring = ranked?.filter((c) => c.openJobsCount > 0) ?? null;
  const topCompanies = ranked?.slice(0, 6) ?? null;
  const cities = allCompanies ? new Set(allCompanies.map((c) => c.city).filter(Boolean)).size : null;

  const activeTab = tabs.find((t) => t.key === tab) || tabs[0];
  const popularKeywords = isVi ? POPULAR_KEYWORDS_VI : POPULAR_KEYWORDS_EN;

  return (
    <>
      {/* ============ IMMERSIVE FULL-SCREEN ARCHITECTURAL HERO (100svh · Day ↔ Night Dynamic Wave) ============ */}
      <section className="relative -mt-16 pt-16 min-h-[100svh] flex flex-col justify-between bg-[#F6F5F0] dark:bg-[#151513] overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-700 ease-in-out motion-reduce:transition-none">
        {/* Top-layer View Transition golden sunset/sunrise window beam (single instance across desktop & mobile for unique view-transition-name) */}
        <div className="hero-atmosphere-beam absolute inset-0 z-20 pointer-events-none select-none" aria-hidden="true" />

        {/* Desktop & Tablet: Pixel-Locked Day -> Night Crossfade Studio Photography */}
        <div className="hidden md:block pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {/* Base Morning Daylight Layer (always opaque underneath for artifact-free linear blend) */}
          <img
            src="/images/hero-immersive-light.webp"
            alt=""
            width={1344}
            height={756}
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-[76%_center] lg:object-[70%_center] xl:object-right"
          />
          {/* Pixel-Locked Twilight Evening Layer */}
          <img
            src="/images/hero-immersive-dark.webp"
            alt=""
            width={1344}
            height={756}
            fetchPriority="high"
            className="hero-night-layer absolute inset-0 w-full h-full object-cover object-[76%_center] lg:object-[70%_center] xl:object-right opacity-0 dark:opacity-100 will-change-[opacity]"
          />
          {/* Fallback golden-hour light washes for browsers without View Transitions API */}
          <div className="hero-sunset-wash absolute inset-0" />
          <div className="hero-sunrise-wash absolute inset-0" />
          {/* Whisper-soft directional veil over the left architectural plaster wall (crossfades Day <-> Night) */}
          <div
            className="hero-scrim-layer absolute inset-0 opacity-100 dark:opacity-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(246,245,240,0.90) 0%, rgba(246,245,240,0.78) 36%, rgba(246,245,240,0.26) 53%, rgba(246,245,240,0) 68%)',
            }}
          />
          <div
            className="hero-scrim-layer absolute inset-0 opacity-0 dark:opacity-100"
            style={{
              background:
                'linear-gradient(90deg, rgba(21,21,19,0.84) 0%, rgba(21,21,19,0.58) 36%, rgba(21,21,19,0.14) 54%, rgba(21,21,19,0) 68%)',
            }}
          />
          {/* Subtle bottom grounding mist (crossfades Day <-> Night) */}
          <div
            className="hero-scrim-layer absolute inset-x-0 bottom-0 h-36 opacity-100 dark:opacity-0"
            style={{
              background:
                'linear-gradient(0deg, rgba(246,245,240,0.92) 0%, rgba(246,245,240,0.56) 45%, rgba(246,245,240,0) 100%)',
            }}
          />
          <div
            className="hero-scrim-layer absolute inset-x-0 bottom-0 h-36 opacity-0 dark:opacity-100"
            style={{
              background:
                'linear-gradient(0deg, rgba(21,21,19,0.94) 0%, rgba(21,21,19,0.58) 45%, rgba(21,21,19,0) 100%)',
            }}
          />
        </div>

        {/* Mobile (<768px): Pixel-Locked Day -> Night Top Studio Plate */}
        <div className="md:hidden relative -mt-16 h-[225px] sm:h-[280px] w-full overflow-hidden pointer-events-none select-none shrink-0" aria-hidden="true">
          <img
            src="/images/hero-immersive-light.webp"
            alt=""
            width={1344}
            height={756}
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-[84%_54%]"
          />
          <img
            src="/images/hero-immersive-dark.webp"
            alt=""
            width={1344}
            height={756}
            fetchPriority="high"
            className="hero-night-layer absolute inset-0 w-full h-full object-cover object-[84%_54%] opacity-0 dark:opacity-100 will-change-[opacity]"
          />
          <div className="hero-sunset-wash absolute inset-0" />
          <div className="hero-sunrise-wash absolute inset-0" />
          <div className="hero-scrim-layer absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#F6F5F0]/75 to-transparent opacity-100 dark:opacity-0" />
          <div className="hero-scrim-layer absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#151513]/80 to-transparent opacity-0 dark:opacity-100" />
          <div className="hero-scrim-layer absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#F6F5F0] via-[#F6F5F0]/75 to-transparent opacity-100 dark:opacity-0" />
          <div className="hero-scrim-layer absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#151513] via-[#151513]/75 to-transparent opacity-0 dark:opacity-100" />
        </div>

        {/* Center Editorial Stage — Aligned cleanly inside the left architectural negative space across all breakpoints */}
        <div className="relative z-10 flex-1 flex items-center">
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-1 pb-5 md:py-12 lg:py-14">
            <div className="max-w-[500px] lg:max-w-[550px] xl:max-w-[625px] animate-fade-rise">
              <h1 className="font-editorial text-[2.1rem] sm:text-5xl lg:text-[56px] xl:text-[64px] text-slate-900 dark:text-[#F2EFE9] leading-[1.05] tracking-[-0.028em] transition-colors duration-700 ease-in-out">
                {isVi ? (
                  <>
                    Tìm đúng vị trí,
                    <br />
                    chuẩn bị đúng hồ sơ
                  </>
                ) : (
                  <>
                    Find the right role,
                    <br />
                    bring the right CV
                  </>
                )}
              </h1>

              <p className="mt-3.5 md:mt-5 text-[14.5px] sm:text-[16px] xl:text-[17px] text-slate-700 dark:text-[#CFC9BE] max-w-[30rem] leading-[1.58] font-normal transition-colors duration-700 ease-in-out">
                {isVi
                  ? 'Khám phá việc làm đa ngành theo đúng kỹ năng, soạn CV song ngữ trực tiếp trên trang A4 và đối chiếu độ khớp trước khi ứng tuyển.'
                  : 'Filter multi-industry openings by exact skills, author bilingual resumes directly on A4, and verify role fit before you apply.'}
              </p>

              {/* Primary Search Console */}
              <div className="mt-5 md:mt-8 space-y-2.5 md:space-y-3">
                <SearchBar onSearch={search} />

                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 pt-0.5 text-xs">
                  <span className="text-slate-600 dark:text-[#A8A29E] mr-0.5">
                    {isVi ? 'Phổ biến:' : 'Popular:'}
                  </span>
                  {popularKeywords.slice(0, 3).map((k, idx) => (
                    <Link
                      key={k}
                      to={`/jobs?q=${encodeURIComponent(k)}`}
                      className={`${idx === 2 ? 'hidden xl:inline-flex' : 'inline-flex'} px-2.5 py-1 rounded-lg bg-white/85 dark:bg-[#1C1B19]/90 backdrop-blur-sm border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 shadow-soft-xs hover:border-slate-400 dark:hover:border-slate-500 hover:text-slate-950 dark:hover:text-white transition-colors duration-150 whitespace-nowrap`}
                    >
                      {k}
                    </Link>
                  ))}
                  <span className="text-slate-300 dark:text-slate-700 mx-0.5 hidden sm:inline">·</span>
                  <button
                    type="button"
                    data-testid="home-toggle-multi-skill"
                    onClick={() => setShowHomeSkillPicker((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      showHomeSkillPicker || homeSkills.length > 0
                        ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513]'
                        : 'text-emerald-800 dark:text-emerald-400 hover:bg-emerald-50/85 dark:hover:bg-emerald-950/60'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.5]" />
                    <span>
                      {isVi
                        ? homeSkills.length > 0
                          ? `${homeSkills.length} kỹ năng`
                          : 'Lọc nhiều kỹ năng'
                        : homeSkills.length > 0
                          ? `${homeSkills.length} skills`
                          : 'Multi-skill'}
                    </span>
                  </button>
                  <Link
                    to="/jobs?filters=open"
                    data-testid="home-open-advanced-filters"
                    className="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors duration-150 whitespace-nowrap"
                  >
                    {isVi ? 'Bộ lọc nâng cao →' : 'More filters →'}
                  </Link>
                </div>

                {showHomeSkillPicker && (
                  <div className="p-4 rounded-xl bg-white/95 dark:bg-[#1C1B19]/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-soft-lg space-y-3 animate-dialog-in">
                    <MultiSkillSelector
                      selectedSkills={homeSkills}
                      matchMode={homeSkillMode}
                      onChangeSkills={setHomeSkills}
                      onChangeMatchMode={setHomeSkillMode}
                      tone="emerald"
                      showQuickPicks
                      alwaysShowModeToggle
                      compact
                      testIdPrefix="home-skill-filter"
                    />
                    {homeSkills.length > 0 && (
                      <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          data-testid="home-multi-skill-go"
                          onClick={() => search('', '')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium transition-colors duration-150 cursor-pointer"
                        >
                          <span>
                            {isVi ? `Xem việc làm khớp ${homeSkills.length} kỹ năng` : `View jobs matching ${homeSkills.length} skills`}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Quiet Direct Editorial Paths */}
              {!isRecruiter && (
                <div className="mt-5 md:mt-7 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13.5px] sm:text-sm" data-testid="home-quick-start">
                  <Link
                    to="/cv-builder"
                    className="group inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-[#F2EFE9] hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150 whitespace-nowrap"
                  >
                    <FileText className="w-4 h-4 stroke-[1.5] text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>{isVi ? 'Tạo CV chuẩn ATS' : 'Build ATS resume'}</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.5] text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-transform duration-150 group-hover:translate-x-0.5 shrink-0" />
                  </Link>
                  <Link
                    to="/companies"
                    className="group inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-[#CFC9BE] hover:text-slate-950 dark:hover:text-white transition-colors duration-150 whitespace-nowrap"
                  >
                    <Building2 className="w-4 h-4 stroke-[1.5] text-slate-500 dark:text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors duration-150 shrink-0" />
                    <span>{isVi ? 'Danh bạ doanh nghiệp' : 'Company directory'}</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Anchored Bottom Architectural Ledger Bar — Completes the 100svh First Viewport */}
        <div className="relative z-10 w-full">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 sm:py-5 border-t border-slate-900/10 dark:border-[#F2EFE9]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs sm:text-[13px] text-slate-700 dark:text-[#CFC9BE] tabular-nums">
              <span className="inline-flex items-center gap-2 font-medium text-slate-900 dark:text-[#F2EFE9]">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                <span data-testid="home-job-count">
                  {total !== null
                    ? (isVi ? `${total} việc làm đang tuyển` : `${total} open jobs`)
                    : (isVi ? 'Việc làm đang tuyển' : 'Open jobs')}
                </span>
              </span>
              {hiring && hiring.length > 0 && (
                <span className="sm:border-l sm:border-slate-900/15 dark:sm:border-[#F2EFE9]/15 sm:pl-5">
                  {isVi ? `${hiring.length} doanh nghiệp xác thực` : `${hiring.length} verified employers`}
                </span>
              )}
              {cities !== null && cities > 0 && (
                <span className="hidden md:inline sm:border-l sm:border-slate-900/15 dark:sm:border-[#F2EFE9]/15 sm:pl-5">
                  {isVi ? `${cities} thành phố lớn` : `${cities} major cities`}
                </span>
              )}
              <span className="hidden lg:inline sm:border-l sm:border-slate-900/15 dark:sm:border-[#F2EFE9]/15 sm:pl-5">
                {isVi ? '100% miễn phí ứng viên' : '100% free for seekers'}
              </span>
            </div>

            <a
              href="#home-disciplines"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-[#CFC9BE] hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150 shrink-0"
            >
              <span>{isVi ? 'Khám phá ngành nghề' : 'Explore disciplines'}</span>
              <ArrowDown className="w-3.5 h-3.5 stroke-[1.5]" />
            </a>
          </div>
        </div>
      </section>

      {/* ============ TOP CATEGORIES (Interactive Editorial Directory + Live Job Spotlight) ============ */}
      <section id="home-disciplines" className="scroll-mt-16 bg-white dark:bg-[#1C1B19] py-16 sm:py-20 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeading
            title={isVi ? 'Ngành nghề đang tuyển' : 'Hiring across disciplines'}
            subtitle={
              isVi
                ? 'Di chuột hoặc chọn một lĩnh vực để xem ngay vị trí tiêu biểu, mức lương và doanh nghiệp đang tuyển'
                : 'Hover or select a discipline to preview live roles, salary ceilings, and hiring teams'
            }
            action={<SeeAll to="/jobs">{isVi ? 'Xem tất cả việc làm' : 'View all jobs'}</SeeAll>}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left (7 cols): Interactive 2-Column Editorial Hairline Directory */}
            <div
              className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 border-t border-slate-200/85 dark:border-slate-800"
              data-testid="home-disciplines-index"
            >
              {specialties.map((s) => {
                const count = specialtyInsights[s.keyword]?.count ?? specialtyCounts[s.keyword];
                const isActive = activeSpecialty.keyword === s.keyword;
                const Icon = s.icon;
                return (
                  <Link
                    key={s.keyword}
                    to={`/jobs?q=${encodeURIComponent(s.keyword)}`}
                    onMouseEnter={() => setActiveDisciplineKey(s.keyword)}
                    onFocus={() => setActiveDisciplineKey(s.keyword)}
                    onClick={(e) => {
                      // On touch/smaller screens, first tap selects into live preview below; second tap navigates
                      if (window.innerWidth < 1024 && !isActive) {
                        e.preventDefault();
                        setActiveDisciplineKey(s.keyword);
                      }
                    }}
                    data-testid={`discipline-row-${s.keyword}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`group border-b border-slate-200/80 dark:border-slate-800/90 py-3.5 px-3 rounded-lg transition-[background-color,color] duration-200 flex items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-[#F6F5F0] dark:bg-[#252421]'
                        : 'hover:bg-[#F6F5F0]/60 dark:hover:bg-[#22211E]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 stroke-[1.6] shrink-0 transition-colors duration-200 ${
                          isActive
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300'
                        }`}
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-[14.5px] leading-snug truncate transition-[color,transform] duration-200 ${
                            isActive
                              ? 'font-semibold text-slate-950 dark:text-[#F2EFE9] translate-x-0.5'
                              : 'font-medium text-slate-700 dark:text-slate-300 group-hover:text-slate-950 dark:group-hover:text-white'
                          }`}
                        >
                          {s.label}
                        </p>
                        <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {s.roles}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-mono text-xs tabular-nums px-2 py-0.5 rounded-md transition-colors duration-200 ${
                          isActive
                            ? 'bg-emerald-600/10 dark:bg-emerald-400/15 text-emerald-800 dark:text-emerald-300 font-medium'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {count === undefined ? '—' : count}
                      </span>
                      <ArrowRight
                        className={`w-3.5 h-3.5 stroke-[1.75] transition-[opacity,transform,color] duration-200 ${
                          isActive
                            ? 'opacity-100 translate-x-0 text-emerald-700 dark:text-emerald-400'
                            : 'opacity-0 -translate-x-1 text-slate-400 group-hover:opacity-70 group-hover:translate-x-0'
                        }`}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Right (5 cols): Live Interactive Discipline Spotlight Panel */}
            <div
              className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[#F6F5F0]/75 dark:bg-[#151513] overflow-hidden shadow-soft-sm dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]"
              data-testid="home-discipline-spotlight"
            >
              <div key={activeSpecialty.keyword} className="animate-fade-rise">
                {/* Spotlight Header */}
                <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-200/80 dark:border-slate-800/90">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 truncate">
                      <activeSpecialty.icon className="w-3.5 h-3.5 stroke-[1.6] text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span className="truncate">{activeSpecialty.roles}</span>
                    </span>
                    <span className="font-mono font-medium text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                      {activeInsight?.count ?? specialtyCounts[activeSpecialty.keyword] ?? '—'}{' '}
                      {isVi ? 'vị trí' : 'openings'}
                    </span>
                  </div>

                  <h3 className="mt-2 font-editorial text-2xl sm:text-[26px] text-slate-900 dark:text-[#F2EFE9] leading-[1.15]">
                    {activeSpecialty.label}
                  </h3>

                  {activeInsight && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-[#F2EFE9]">
                          {activeInsight.totalCompanies}
                        </strong>{' '}
                        {isVi ? 'doanh nghiệp đang tuyển' : 'companies hiring'}
                      </span>
                      {activeInsight.topSalaryLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-emerald-700 dark:text-emerald-400">
                            {activeInsight.topSalaryLabel}
                          </span>
                        </>
                      )}
                      {activeInsight.urgentCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {activeInsight.urgentCount} {isVi ? 'tuyển gấp' : 'urgent'}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Live Top 3 Open Positions in Selected Discipline */}
                <div className="divide-y divide-slate-200/75 dark:divide-slate-800/85">
                  {activeInsight && activeInsight.topJobs.length > 0 ? (
                    activeInsight.topJobs.map((job) => (
                      <Link
                        key={job.id}
                        to={`/jobs/${job.id}`}
                        className="group/job px-5 sm:px-6 py-3.5 hover:bg-white dark:hover:bg-[#1C1B19] transition-colors duration-150 flex items-center justify-between gap-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <CompanyAvatar name={job.companyName} logoUrl={job.companyLogo} size="sm" />
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-medium text-slate-900 dark:text-[#F2EFE9] group-hover/job:text-emerald-700 dark:group-hover/job:text-emerald-400 truncate transition-colors">
                              {job.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                              {job.companyName}
                              {job.locationCity ? ` · ${getCityLabel(job.locationCity, language)}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                            {job.salaryFormatted || (isVi ? 'Thỏa thuận' : 'Negotiable')}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover/job:text-emerald-700 dark:group-hover/job:text-emerald-400 group-hover/job:translate-x-0.5 group-hover/job:-translate-y-0.5 transition-transform duration-150 shrink-0" />
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="px-6 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                      {isVi ? 'Đang tải các vị trí tiêu biểu...' : 'Loading featured openings...'}
                    </div>
                  )}
                </div>

                {/* Spotlight Footer CTA */}
                <div className="px-5 sm:px-6 py-3.5 bg-white/80 dark:bg-[#191816] border-t border-slate-200/80 dark:border-slate-800/90 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {isVi ? 'Dữ liệu thực tế từ sàn việc làm' : 'Live active platform openings'}
                  </span>
                  <Link
                    to={`/jobs?q=${encodeURIComponent(activeSpecialty.keyword)}`}
                    className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium transition-colors duration-150 shrink-0 whitespace-nowrap"
                  >
                    <span>
                      {isVi
                        ? `Xem tất cả ${activeInsight?.count ?? ''} vị trí`
                        : `Explore all ${activeInsight?.count ?? ''} roles`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ AI PERSONALIZED RECOMMENDED JOBS (CANDIDATE) ============ */}
      {isAuthenticated && !isRecruiter && (loadingHomeRecs || homeRecs.length > 0) && (
        <section
          className="bg-[#F6F5F0] dark:bg-[#151513] border-t border-slate-200 dark:border-slate-800 py-16 transition-colors duration-200"
          data-testid="home-recommended-jobs"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <SectionHeading
              title={isVi ? 'Việc làm phù hợp với CV của bạn' : 'Matched to your active CV'}
              subtitle={
                isVi
                  ? 'Đối chiếu nội dung CV, kỹ năng chuyên môn, cấp bậc và địa điểm để đề xuất những vị trí sát nhất'
                  : 'Ranked from your uploaded CV, verified skills, seniority level, and preferred location'
              }
              action={
                <div className="flex flex-wrap items-center gap-3">
                  {candidateCvs.length > 0 && (
                    <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 h-9">
                      <FileText className="w-4 h-4 stroke-[1.5] text-slate-500 dark:text-slate-400 shrink-0" />
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {isVi ? 'CV đối chiếu:' : 'Active CV:'}
                      </span>
                      <select
                        aria-label={isVi ? 'Chọn CV gợi ý trang chủ' : 'Select CV for home recommendations'}
                        value={selectedHomeCvId ?? ''}
                        onChange={(e) => setSelectedHomeCvId(e.target.value ? Number(e.target.value) : null)}
                        className="text-xs font-medium text-slate-900 dark:text-slate-100 bg-transparent focus:outline-none cursor-pointer"
                      >
                        {candidateCvs.map((cv) => (
                          <option key={cv.id} value={cv.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                            {cv.title || cv.fileName} {cv.isDefault ? (isVi ? '(Mặc định)' : '(Default)') : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <SeeAll to="/jobs?recommended=1">
                    {isVi ? 'Xem tất cả gợi ý' : 'View all matches'}
                  </SeeAll>
                </div>
              }
            />

            {loadingHomeRecs ? (
              <div className="py-12 flex justify-center">
                <Spinner />
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {homeRecs.map((rec) => {
                  const j = rec.job;
                  return (
                    <div key={j.id} className="flex flex-col gap-2">
                      <JobCard
                        job={j}
                        match={{
                          jobId: j.id,
                          score: rec.matchScore,
                          matchedSkills: rec.matchedSkills,
                          missingSkills: rec.missingSkills,
                        }}
                        applied={appliedJobIds.has(j.id) || Boolean(rec.alreadyApplied)}
                      />
                      <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-600 dark:text-slate-400 truncate">
                          {rec.recommendationReason}
                        </span>
                        <span className="shrink-0 font-mono font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {rec.matchScore}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ============ FEATURED JOBS ============ */}
      <section className="bg-[#F6F5F0] dark:bg-[#151513] border-y border-slate-200 dark:border-slate-800/80 py-16 sm:py-20 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeading
            title={isVi ? 'Việc làm nổi bật' : 'Featured openings'}
            subtitle={isVi ? 'Tin tuyển dụng mới nhất từ các doanh nghiệp xác thực, lọc nhanh theo lương, độ gấp và hình thức làm việc' : 'Recent verified openings — switch by salary tier, urgency, or work arrangement'}
            action={
              <div
                className="inline-flex flex-wrap sm:flex-nowrap items-center gap-0.5 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0"
                role="tablist"
                aria-label={isVi ? 'Lọc việc làm nổi bật' : 'Filter featured jobs'}
              >
                {tabs.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.key}
                    onClick={() => setTab(t.key)}
                    className={`px-3 py-1.5 rounded-md text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                      tab === t.key
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-soft-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            }
          />
          {error ? (
            <ErrorBox message={error} onRetry={load} />
          ) : !visibleJobs ? (
            <div className="py-12 flex justify-center">
              <Spinner />
            </div>
          ) : visibleJobs.length === 0 ? (
            <EmptyState
              title={isVi ? 'Chưa có việc làm phù hợp' : 'No matching jobs'}
              description={isVi ? 'Hiện chưa có tin tuyển dụng nào thuộc nhóm này. Hãy thử bộ lọc khác.' : 'No openings found in this filter. Try another tab.'}
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleJobs.map((j) => (
                <JobCard key={j.id} job={j} match={scores[j.id]} applied={appliedJobIds.has(j.id)} />
              ))}
            </div>
          )}
          <div className="mt-10 flex justify-center">
            <Link
              to={activeTab.to}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium text-sm hover:border-slate-500 dark:hover:border-slate-500 transition-colors duration-150"
            >
              {tab === 'all'
                ? (isVi ? `Xem tất cả ${total ?? ''} việc làm` : `View all ${total ?? ''} jobs`)
                : (isVi ? 'Xem thêm việc làm' : 'View more jobs')}
              <ArrowRight className="w-4 h-4 stroke-[1.5]" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ TOP COMPANIES (Real Office Photography Moment) ============ */}
      {topCompanies && topCompanies.length > 0 && (
        <section className="bg-white dark:bg-[#1C1B19] py-16 sm:py-20 transition-colors duration-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <SectionHeading
              title={isVi ? 'Doanh nghiệp đang tuyển' : 'Hiring companies'}
              subtitle={isVi ? 'Khám phá môi trường làm việc, quy mô đội ngũ và đánh giá thực tế từ ứng viên' : 'Explore company profiles, team sizes, and verified candidate reviews'}
              action={<SeeAll to="/companies">{isVi ? `Xem tất cả ${allCompanies?.length ?? ''} công ty` : `View all ${allCompanies?.length ?? ''} companies`}</SeeAll>}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="home-top-companies">
              {topCompanies.map((c) => {
                const cTier = (c.planTier ?? 'FREE').toUpperCase();
                const isVipCompany = cTier === 'VIP';
                const isProCompany = cTier === 'PRO';
                return (
                  <Link
                    key={c.id}
                    to={`/companies/${c.id}`}
                    data-testid="home-company-card"
                    data-company-tier={cTier}
                    className={`group relative bg-white dark:bg-[#1C1B19] rounded-xl overflow-hidden border shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] transition-[border-color,box-shadow] duration-150 flex flex-col ${
                      isVipCompany
                        ? 'border-amber-300/85 dark:border-amber-700/60 hover:border-amber-500 dark:hover:border-amber-500/80 hover:shadow-card-hover'
                        : 'border-slate-200/90 dark:border-slate-800 hover:border-slate-400/80 dark:hover:border-slate-600 hover:shadow-card-hover'
                    }`}
                  >
                    <div className="relative">
                      <div className="h-36 relative overflow-hidden bg-slate-800">
                        {resolveCompanyBanner(c.name, c.bannerUrl) ? (
                          <img
                            src={resolveCompanyBanner(c.name, c.bannerUrl)}
                            alt={`${c.name} office`}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-200 dark:bg-slate-800" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                        {(isVipCompany || isProCompany) && (
                          <div className="absolute top-3 left-3">
                            <TierBadge tier={c.planTier} kind="company" size="sm" />
                          </div>
                        )}
                        {c.industry && (
                          <span className="absolute top-3 right-3 px-2.5 py-0.5 bg-[#151513]/80 backdrop-blur-sm text-[#F2EFE9] text-[11px] font-medium rounded-md border border-white/10">
                            {c.industry}
                          </span>
                        )}
                      </div>
                      <div className="absolute -bottom-6 left-4 rounded-xl ring-4 ring-white dark:ring-[#1C1B19] shadow-soft-xs">
                        <CompanyAvatar name={c.name} logoUrl={c.logoUrl} size="md" />
                      </div>
                    </div>

                    <div className="px-4 pt-9 pb-4 flex flex-col flex-1">
                      <p className="flex items-center gap-1.5 font-medium text-base text-slate-900 dark:text-slate-50 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors duration-150">
                        <span className="truncate">{c.name}</span>
                        {c.verificationStatus === 'VERIFIED' && (
                          <BadgeCheck className="w-4 h-4 stroke-[1.5] text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                      </p>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 min-h-[2.5rem]">
                        {c.description || (isVi ? 'Doanh nghiệp đang tuyển dụng trên TalentBridge.' : 'Verified employer hiring on TalentBridge.')}
                      </p>
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        {(c.reviewCount ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 font-mono font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                            <Star className="w-3.5 h-3.5 stroke-[1.5] text-amber-600 dark:text-amber-400 fill-amber-500/80" />
                            {(c.ratingAverage ?? 0).toFixed(1)}
                            <span className="text-slate-500 dark:text-slate-400 font-normal">({c.reviewCount})</span>
                          </span>
                        )}
                        {c.city && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 stroke-[1.5]" />
                            {getCityLabel(c.city, language)}
                          </span>
                        )}
                        {c.companySize && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Users className="w-3.5 h-3.5 stroke-[1.5]" />
                            {c.companySize}
                          </span>
                        )}
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-700 dark:text-slate-300 font-mono tabular-nums">
                          {c.openJobsCount} {isVi ? 'việc làm đang mở' : 'open positions'}
                        </span>
                        <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                          {isVi ? 'Xem công ty' : 'View profile'}
                          <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============ CV STUDIO EDITORIAL SHOWCASE (Full-Bleed Drafting Table Band) ============ */}
      {!isRecruiter && (
        <section className="bg-[#EFECE5]/85 dark:bg-[#151513] bg-studio-grid border-t border-slate-200/90 dark:border-slate-800/80 py-16 sm:py-20 transition-colors duration-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7">
                <h2 className="font-editorial text-2xl sm:text-4xl text-slate-900 dark:text-slate-50 leading-[1.14] tracking-[-0.015em]">
                  {isVi
                    ? 'Soạn CV trực tiếp trên trang A4, xuất PDF chuẩn tiếng Việt'
                    : 'Author your resume directly on A4, export crisp UTF-8 PDF'}
                </h2>
                <p className="mt-3.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                  {isVi
                    ? 'Chọn 8 mẫu song ngữ Việt – Anh, kéo thả sắp xếp thứ tự mục, hoàn tác nhanh bằng bàn phím và lưu nhiều phiên bản để ứng tuyển từng vị trí.'
                    : 'Pick from 8 bilingual templates, reorder sections in place, undo freely with keyboard shortcuts, and keep tailored CV versions ready for each role.'}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 stroke-[1.5] text-emerald-700 dark:text-emerald-400" />
                    {isVi ? 'PDF, DOC, DOCX · tối đa 5MB' : 'PDF, DOC, DOCX · up to 5MB'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 stroke-[1.5] text-emerald-700 dark:text-emerald-400" />
                    {isVi ? 'Chỉ gửi CV khi bạn xác nhận ứng tuyển' : 'Shared only when you apply'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="keycap">Ctrl</span>
                    <span>+</span>
                    <span className="keycap">Z</span>
                    <span>{isVi ? 'Hoàn tác' : 'Undo'}</span>
                  </span>
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to="/cv-builder"
                    className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] font-medium text-sm shadow-[0_1px_2px_rgba(16,76,59,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] transition-[background-color,box-shadow] duration-150"
                  >
                    <FileText className="w-4 h-4 stroke-[1.5]" />
                    {isVi ? 'Mở trình tạo CV' : 'Open CV builder'}
                  </Link>
                  <Link
                    to={user ? '/profile' : '/register'}
                    className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-500 hover:shadow-soft-xs text-slate-800 dark:text-slate-200 font-medium text-sm transition-[border-color,box-shadow] duration-150"
                  >
                    <UploadCloud className="w-4 h-4 stroke-[1.5]" />
                    {user ? (isVi ? 'Quản lý hồ sơ' : 'Manage profile') : (isVi ? 'Tạo hồ sơ miễn phí' : 'Create profile')}
                  </Link>
                </div>
              </div>

              {/* Miniature crisp paper A4 dossier sheet floating directly on linen drafting grid */}
              <div className="lg:col-span-5">
                <div className="bg-[#FFFFFF] text-[#1C1917] rounded-xl border border-slate-300/80 dark:border-slate-700 shadow-soft-lg p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-200">
                    <div>
                      <p className="font-editorial text-lg font-medium text-[#1C1917] leading-tight">Nguyễn Minh Quân</p>
                      <p className="text-xs text-[#15614B] mt-1 font-medium">
                        {isVi ? 'Kỹ sư Phần mềm Fullstack' : 'Fullstack Software Engineer'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#EDF6F2] text-[#104C3B] tabular-nums">
                        ATS 96/100
                      </span>
                      <span className="font-mono text-[11px] text-[#6E6861] tabular-nums">
                        A4 · VI / EN
                      </span>
                    </div>
                  </div>
                  <div className="mt-3.5 space-y-3 text-xs text-[#57534E]">
                    <div>
                      <p className="font-semibold text-[#1C1917]">{isVi ? 'Kinh nghiệm làm việc' : 'Experience'}</p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="font-medium text-[#292524]">Senior Backend Engineer · VNG</span>
                        <span className="font-mono text-xs text-[#6E6861] tabular-nums shrink-0">2023 – Nay</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed">
                        {isVi
                          ? 'Thiết kế dịch vụ thanh toán Spring Boot, giảm độ trễ P99 từ 420ms xuống 68ms.'
                          : 'Architected Spring Boot billing services, cutting P99 latency from 420ms to 68ms.'}
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-slate-100 flex flex-wrap gap-1.5">
                      {['Java', 'Spring Boot', 'React', 'TypeScript', 'MySQL', 'Docker'].map((sk) => (
                        <span key={sk} className="px-2 py-0.5 rounded-md bg-[#F6F5F0] border border-slate-200/70 text-[#44403C] text-xs">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============ HOW IT WORKS + CAREER TOOLS ============ */}
      <section className="bg-[#F6F5F0] dark:bg-[#151513] border-y border-slate-200 dark:border-slate-800/80 py-16 sm:py-20 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeading
            title={isVi ? 'Quy trình tìm việc trên TalentBridge' : 'How job search works on TalentBridge'}
            subtitle={isVi ? 'Bốn bước rõ ràng từ lúc chuẩn bị hồ sơ đến khi nhận đề nghị công việc' : 'Four straightforward steps from preparing your resume to accepting an offer'}
          />
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2 grid gap-4 sm:grid-cols-2">
              {[
                { icon: UserPlus, title: isVi ? 'Tạo hồ sơ và tải CV' : 'Create profile and upload CV', text: isVi ? 'Điền kỹ năng chuyên môn, tải lên hoặc soạn trực tiếp các phiên bản CV.' : 'Add your domain skills and upload or author tailored resume versions.' },
                { icon: Search, title: isVi ? 'Lọc việc theo đúng kỹ năng' : 'Filter by exact skills', text: isVi ? 'Kết hợp nhiều kỹ năng, khoảng lương, cấp bậc, hình thức làm việc và lưu tin quan tâm.' : 'Combine multi-skill filters, salary range, seniority, and save roles to revisit.' },
                { icon: MousePointerClick, title: isVi ? 'Đối chiếu CV và ứng tuyển' : 'Inspect fit and apply', text: isVi ? 'Xem kỹ năng khớp, kỹ năng thiếu, chọn CV phù hợp và gửi trực tiếp đến nhà tuyển dụng.' : 'Review matched and missing skills, choose your CV, and submit directly.' },
                { icon: BellRing, title: isVi ? 'Theo dõi tiến trình từng vòng' : 'Track every stage', text: isVi ? 'Nhận lịch phỏng vấn .ics, nhắn tin trực tiếp với HR và cập nhật trạng thái hồ sơ.' : 'Receive .ics interview invites, message recruiters directly, and follow status updates.' },
              ].map((step, i) => (
                <div
                  key={step.title}
                  className="p-5 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#1C1B19] shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)] hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-soft-sm transition-[border-color,box-shadow] duration-150 flex flex-col justify-between gap-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-lg bg-[#EDF6F2] dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                      <step.icon className="w-4 h-4 stroke-[1.5]" />
                    </span>
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">0{i + 1}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-50">{step.title}</p>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              to="/tools"
              className="group p-6 sm:p-7 rounded-xl bg-[#0F3D30] dark:bg-[#16221D] bg-studio-grid-emerald border border-emerald-950/30 dark:border-emerald-900/40 shadow-soft-md hover:shadow-soft-lg text-[#F2EFE9] flex flex-col justify-between transition-[background-color,box-shadow] duration-150 hover:bg-[#124839] dark:hover:bg-[#1B2A24]"
            >
              <div>
                <h3 className="flex items-center gap-2.5 font-editorial text-2xl sm:text-[1.7rem] leading-[1.16] tracking-[-0.015em] text-[#F2EFE9]">
                  <Calculator className="w-5 h-5 stroke-[1.5] text-[#9EE2C4] shrink-0" />
                  <span>{isVi ? 'Tính lương Gross ⇄ Net' : 'Gross ⇄ Net Salary Calculator'}</span>
                </h3>
                <p className="mt-2.5 text-sm text-[#CBE3D9] leading-relaxed">
                  {isVi
                    ? 'Quy đổi lương theo quy định BHXH, BHYT, BHTN và biểu thuế TNCN hiện hành để biết rõ thu nhập thực nhận trước khi thương lượng.'
                    : 'Convert Gross to Net pay under current Vietnam social insurance and personal income tax brackets before negotiating.'}
                </p>
                <ul className="mt-5 space-y-2.5 text-xs text-[#DCF0E7]">
                  {[
                    isVi ? 'Giảm trừ gia cảnh và người phụ thuộc' : 'Personal and dependent tax deductions',
                    isVi ? 'Mức trần đóng bảo hiểm theo từng vùng' : 'Regional minimum wage insurance caps',
                    isVi ? 'So sánh Offer và lộ trình kỹ năng' : 'Offer comparison and skill roadmap',
                  ].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.5] text-[#8CE0BD] shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <span className="mt-6 pt-4 border-t border-white/15 inline-flex items-center justify-between text-sm font-medium text-[#F2EFE9]">
                <span>{isVi ? 'Mở công cụ tính lương' : 'Open salary calculator'}</span>
                <ArrowRight className="w-4 h-4 stroke-[1.5] transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ============ EMPLOYER SECTION ============ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <h2 className="font-editorial text-2xl sm:text-4xl text-slate-900 dark:text-slate-50 leading-[1.14] tracking-[-0.015em]">
                {isVi ? 'Vận hành tuyển dụng gọn gàng trên một bảng điều khiển' : 'Run structured hiring from one quiet desk'}
              </h2>
              <p className="mt-3.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                {isVi
                  ? 'Dành cho đội ngũ HR và Hiring Manager: đăng tin miễn phí, nhận hồ sơ trực tiếp, chấm điểm hội đồng phỏng vấn và theo dõi toàn bộ phễu ứng viên theo thời gian thực.'
                  : 'Built for HR teams and hiring managers: publish jobs for free, review candidates with your interview panel, and track funnel conversion in real time.'}
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  { icon: Send, text: isVi ? 'Đăng, tạm dừng hoặc đóng tin tuyển dụng bất cứ lúc nào' : 'Publish, pause, or close job postings at any time' },
                  { icon: Workflow, text: isVi ? 'Chuyển vòng ứng viên: Sàng lọc → Phỏng vấn → Offer → Tuyển' : 'Progress candidates from Screening through Interview, Offer, and Hired' },
                  { icon: FileText, text: isVi ? 'Xem CV, ghi chú nội bộ và chấm điểm Scorecard hội đồng' : 'Inspect CVs, internal notes, and interview panel scorecards' },
                  { icon: BellRing, text: isVi ? 'Gửi email mẫu hàng loạt và lịch phỏng vấn .ics tự động' : 'Send batch stage emails and .ics calendar invites automatically' },
                ].map((f) => (
                  <li key={f.text} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                    <span className="w-6 h-6 rounded-md bg-[#EDF6F2] dark:bg-emerald-950/50 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5">
                      <f.icon className="w-3.5 h-3.5 stroke-[1.5]" />
                    </span>
                    <span className="leading-relaxed">{f.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/employers"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] font-medium text-sm shadow-[0_1px_2px_rgba(16,76,59,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] transition-[background-color,box-shadow] duration-150"
              >
                {isVi ? 'Đăng tin tuyển dụng' : 'Post a job opening'}
                <ArrowRight className="w-4 h-4 stroke-[1.5]" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 font-medium text-sm hover:border-slate-500 hover:shadow-soft-xs transition-[border-color,box-shadow] duration-150"
              >
                {isVi ? 'Xem gói VIP Doanh nghiệp' : 'View employer VIP plan'}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <RecruitmentProgressTracker />
          </div>
        </div>
      </section>
    </>
  );
};
