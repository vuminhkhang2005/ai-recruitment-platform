import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  TrendingUp,
  CheckCircle2,
  Clock,
  ArrowRight,
  Layers,
  GraduationCap,
  Target,
  Download,
  X,
  Award,
  Loader2,
  Compass,
  Code2,
  Cpu,
  Users,
  Cloud,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { CAREER_ROADMAPS } from '../../data/careerRoadmaps';

const ROADMAP_TEXT = {
  vi: {
    badge: 'Định hướng nghề nghiệp',
    headline: 'Lộ trình nâng cấp kỹ năng theo mục tiêu',
    subtitle: 'Đối chiếu kỹ năng hiện tại với yêu cầu tuyển dụng thực tế để xác định các cột mốc cần hoàn thiện cho vị trí mục tiêu.',
    track1Title: 'Junior Frontend → Senior Fullstack',
    track1Duration: '6 tháng',
    track2Title: 'Backend Dev → AI/ML Engineer',
    track2Duration: '9 tháng',
    track3Title: 'Software Engineer → Solutions Architect',
    track3Duration: '12 tháng',
    targetTitle: 'Mục tiêu chuyển đổi nghề nghiệp',
    readinessLabel: 'Độ sẵn sàng hiện tại',
    skillsGoalLabel: 'Kỹ năng mục tiêu',
    disclaimer: 'Lộ trình được cập nhật định kỳ theo dữ liệu tuyển dụng tại Việt Nam và Đông Nam Á.',
    btnCreateRoadmap: 'Thiết lập lộ trình riêng',
  },
  en: {
    badge: 'Career navigation',
    headline: 'Skill gap blueprint & roadmap',
    subtitle: 'Compare your current profile against live hiring requirements and map the exact milestones to reach your target role.',
    track1Title: 'Junior Frontend → Senior Fullstack',
    track1Duration: '6 months',
    track2Title: 'Backend Dev → AI/ML Engineer',
    track2Duration: '9 months',
    track3Title: 'Software Engineer → Solutions Architect',
    track3Duration: '12 months',
    targetTitle: 'Career transition goal',
    readinessLabel: 'Current readiness',
    skillsGoalLabel: 'Target skills',
    disclaimer: 'Curriculum refreshed periodically based on market demand across Vietnam and Southeast Asia.',
    btnCreateRoadmap: 'Build custom roadmap',
  },
};

export const CareerRoadmapPreview: React.FC = () => {
  const { language } = useLanguage();
  const toast = useToast();
  const isEn = language === 'en';
  const t = { roadmap: ROADMAP_TEXT[isEn ? 'en' : 'vi'] };
  const [selectedRoadmapIdx, setSelectedRoadmapIdx] = useState(0);
  const currentRoadmap = CAREER_ROADMAPS[selectedRoadmapIdx] || CAREER_ROADMAPS[0];

  // Custom AI Roadmap Generator modal states
  const [isGeneratorModalOpen, setIsGeneratorModalOpen] = useState(false);
  const [targetCareerLevel, setTargetCareerLevel] = useState<'senior_fullstack' | 'ai_engineer' | 'tech_lead' | 'devops_cloud'>('senior_fullstack');
  const [weeklyHours, setWeeklyHours] = useState<number>(8);
  const [isSynthesizingPlan, setIsSynthesizingPlan] = useState<boolean>(false);
  const [generatedCustomPlan, setGeneratedCustomPlan] = useState<any | null>(null);

  useEffect(() => {
    if (!isGeneratorModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsGeneratorModalOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [isGeneratorModalOpen]);

  const showToast = (msg: string) => toast(msg, 'success');

  const handleGenerateCustomPlan = (silent = false) => {
    setIsSynthesizingPlan(true);
    setGeneratedCustomPlan(null);

    setTimeout(() => {
      setIsSynthesizingPlan(false);
      const isVi = language === 'vi';
      const plans = {
        senior_fullstack: {
          roleTitle: isVi ? 'Senior Fullstack Software Architect' : 'Senior Fullstack Software Architect',
          timelineWeeks: Math.round(120 / weeklyHours),
          currentIncome: isVi ? '30 – 40 triệu/tháng ($1,300 – $1,700)' : '$1,300 – $1,700 / month',
          projectedIncome: isVi ? '65 – 85 triệu/tháng ($2,800 – $3,600)' : '$2,800 – $3,600 / month',
          growthPercent: '+115%',
          phases: [
            {
              phase: 'Giai đoạn 1 (Tuần 1 - 4)',
              phaseEn: 'Phase 1 (Weeks 1 - 4)',
              focus: isVi ? 'Củng cố Core Frontend & Tối ưu hiệu năng React 19' : 'Core Frontend & React 19 Optimization',
              topics: ['React 19 Server Components', 'Fiber Reconciliation & Profiling', 'Web Vitals & Bundle Splitting']
            },
            {
              phase: 'Giai đoạn 2 (Tuần 5 - 9)',
              phaseEn: 'Phase 2 (Weeks 5 - 9)',
              focus: isVi ? 'Kiến trúc Microservices chịu tải cao (Golang/Spring Boot & Kafka)' : 'High-Throughput Microservices (Go/Spring & Kafka)',
              topics: ['Event-Driven Architecture', 'Distributed Caching với Redis Cluster', 'Database Sharding & Query Optimization']
            },
            {
              phase: 'Giai đoạn 3 (Tuần 10 - 14)',
              phaseEn: 'Phase 3 (Weeks 10 - 14)',
              focus: isVi ? 'System Design, CI/CD Cloud & Luyện phỏng vấn cấp Lead' : 'System Design, Cloud DevOps & Lead Interview Prep',
              topics: ['High Availability 99.99%', 'Docker & Kubernetes Orchestration', 'STAR Interview Leadership Simulator']
            }
          ]
        },
        ai_engineer: {
          roleTitle: isVi ? 'Senior AI / Generative AI Engineer' : 'Senior Generative AI Engineer',
          timelineWeeks: Math.round(140 / weeklyHours),
          currentIncome: isVi ? '32 – 42 triệu/tháng ($1,400 – $1,800)' : '$1,400 – $1,800 / month',
          projectedIncome: isVi ? '75 – 95 triệu/tháng ($3,200 – $4,100)' : '$3,200 – $4,100 / month',
          growthPercent: '+135%',
          phases: [
            {
              phase: 'Giai đoạn 1 (Tuần 1 - 4)',
              phaseEn: 'Phase 1 (Weeks 1 - 4)',
              focus: isVi ? 'Nền tảng Deep Learning & PyTorch nâng cao' : 'Deep Learning Fundamentals & Advanced PyTorch',
              topics: ['Transformer Architecture from Scratch', 'Tensor Optimizations', 'FastAPI Microservices for AI Serving']
            },
            {
              phase: 'Giai đoạn 2 (Tuần 5 - 10)',
              phaseEn: 'Phase 2 (Weeks 5 - 10)',
              focus: isVi ? 'RAG Nâng cao, Vector Databases & Fine-tuning LLMs' : 'Advanced RAG, Vector DBs & LLM Fine-Tuning',
              topics: ['Hybrid Vector Search (Qdrant/Milvus)', 'LoRA / QLoRA Fine-tuning', 'LangChain & LlamaIndex Production Pipelines']
            },
            {
              phase: 'Giai đoạn 3 (Tuần 11 - 16)',
              phaseEn: 'Phase 3 (Weeks 11 - 16)',
              focus: isVi ? 'Tối ưu suy luận Inference (vLLM/TensorRT) & AI Agentic Workflows' : 'Inference Optimization (vLLM) & Agentic Workflows',
              topics: ['vLLM & PagedAttention Deployment', 'Multi-Agent Orchestration', 'Cost & Latency Benchmarking']
            }
          ]
        },
        tech_lead: {
          roleTitle: isVi ? 'Engineering Manager / Technical Lead' : 'Technical Lead / Engineering Manager',
          timelineWeeks: Math.round(110 / weeklyHours),
          currentIncome: isVi ? '45 – 55 triệu/tháng ($1,900 – $2,300)' : '$1,900 – $2,300 / month',
          projectedIncome: isVi ? '80 – 110 triệu/tháng ($3,400 – $4,700)' : '$3,400 – $4,700 / month',
          growthPercent: '+85%',
          phases: [
            {
              phase: 'Giai đoạn 1 (Tuần 1 - 4)',
              phaseEn: 'Phase 1 (Weeks 1 - 4)',
              focus: isVi ? 'Chiến lược Kiến trúc Công nghệ & Quản trị Nợ Kỹ Thuật' : 'Tech Architecture Strategy & Technical Debt Governance',
              topics: ['RFC/ADR Architectural Decision Records', 'Team Code Review Culture', 'Engineering Metrics (DORA)']
            },
            {
              phase: 'Giai đoạn 2 (Tuần 5 - 9)',
              phaseEn: 'Phase 2 (Weeks 5 - 9)',
              focus: isVi ? 'Kỹ năng Quản trị Đội ngũ, 1-on-1s & Mentorship' : 'People Management, 1-on-1s & Engineering Mentorship',
              topics: ['Conflict Resolution & Alignment', 'OKR Alignment with Business KPIs', 'Hiring & Technical Interview Standards']
            },
            {
              phase: 'Giai đoạn 3 (Tuần 10 - 13)',
              phaseEn: 'Phase 3 (Weeks 10 - 13)',
              focus: isVi ? 'Lãnh đạo Chuyển đổi Số & Thuyết trình Ban Giám Đốc' : 'Digital Transformation & Executive Stakeholder Pitching',
              topics: ['Executive Communication', 'Cost Budgeting & Cloud Governance', 'Cross-functional Roadmap Delivery']
            }
          ]
        },
        devops_cloud: {
          roleTitle: isVi ? 'Staff Cloud DevOps / Platform Engineer' : 'Staff Cloud Platform & DevOps Engineer',
          timelineWeeks: Math.round(130 / weeklyHours),
          currentIncome: isVi ? '35 – 45 triệu/tháng ($1,500 – $1,900)' : '$1,500 – $1,900 / month',
          projectedIncome: isVi ? '70 – 90 triệu/tháng ($3,000 – $3,850)' : '$3,000 – $3,850 / month',
          growthPercent: '+105%',
          phases: [
            {
              phase: 'Giai đoạn 1 (Tuần 1 - 4)',
              phaseEn: 'Phase 1 (Weeks 1 - 4)',
              focus: isVi ? 'Hạ tầng Đám mây dạng Mã nguồn (Terraform & AWS)' : 'Infrastructure as Code (Terraform & AWS/GCP)',
              topics: ['Modular Terraform Architecture', 'Multi-Account AWS Strategy', 'Zero-Trust IAM Policies']
            },
            {
              phase: 'Giai đoạn 2 (Tuần 5 - 9)',
              phaseEn: 'Phase 2 (Weeks 5 - 9)',
              focus: isVi ? 'Chuyên sâu Kubernetes, Helm & GitOps (ArgoCD)' : 'Advanced Kubernetes, Helm & GitOps (ArgoCD)',
              topics: ['Multi-Cluster K8s Management', 'Canary & Blue/Green Deployments', 'Custom Resource Definitions (CRDs)']
            },
            {
              phase: 'Giai đoạn 3 (Tuần 10 - 15)',
              phaseEn: 'Phase 3 (Weeks 10 - 15)',
              focus: isVi ? 'Quan sát Hệ thống Toàn diện (Observability & Chaos Eng)' : 'Full-Stack Observability & Chaos Engineering',
              topics: ['Prometheus, Grafana & OpenTelemetry', 'Chaos Mesh & Resiliency Testing', 'FinOps Cloud Cost Optimization']
            }
          ]
        }
      };

      setGeneratedCustomPlan(plans[targetCareerLevel]);
      if (!silent) {
        showToast(isVi ? 'Đã tạo lộ trình thăng tiến cá nhân hóa.' : 'Personalized career roadmap generated.');
      }
    }, 600);
  };

  const tracks = [
    { title: t.roadmap.track1Title, duration: t.roadmap.track1Duration, match: '95%' },
    { title: t.roadmap.track2Title, duration: t.roadmap.track2Duration, match: '92%' },
    { title: t.roadmap.track3Title, duration: t.roadmap.track3Duration, match: '88%' }
  ];

  return (
    <section id="roadmap" className="scroll-mt-24 space-y-6">
      {/* Interactive Track Selector (Clean Top Bar — Zero Triple-Nested Wrappers) */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
        {tracks.map((track, i) => (
          <button
            key={track.title}
            type="button"
            onClick={() => setSelectedRoadmapIdx(i)}
            className={`w-full sm:w-auto justify-between px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors duration-150 cursor-pointer flex items-center gap-2.5 whitespace-nowrap ${
              selectedRoadmapIdx === i
                ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] border-emerald-600 dark:border-[#F2EFE9] shadow-soft-xs'
                : 'bg-white dark:bg-[#1C1B19] text-slate-700 dark:text-slate-300 border-slate-200/90 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
            }`}
          >
            <span className="truncate">{track.title}</span>
            <span
              className={`px-2 py-0.5 rounded-md text-[11px] font-medium tabular-nums shrink-0 ${
                selectedRoadmapIdx === i
                  ? 'bg-white/20 dark:bg-black/15 text-white dark:text-[#151513]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {track.duration}
            </span>
          </button>
        ))}
      </div>

      {/* Unified Architectural Roadmap Canvas (Single Surface, Hairline-Divided Milestones) */}
      <div className="bg-white dark:bg-[#1C1B19] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-soft-xs overflow-hidden">
        {/* Header Info + Readiness Ledger */}
        <div className="p-6 sm:p-8 bg-[#FAF9F5]/80 dark:bg-[#181715] border-b border-slate-200/80 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 stroke-[1.6] shrink-0" />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.roadmap.targetTitle.replace(/:+$/, '')}</span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium tabular-nums whitespace-nowrap shrink-0">
                <span className="font-mono font-semibold">+65%</span>{' '}
                {isEn ? 'income growth' : 'thu nhập'}
              </span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-normal text-slate-900 dark:text-slate-50 tracking-tight">
              {isEn && (currentRoadmap as any).targetRoleEn ? (currentRoadmap as any).targetRoleEn : currentRoadmap.targetRole}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums leading-relaxed">
              {isEn ? (
                <>
                  Expected range:{' '}
                  <span className="font-mono font-medium text-slate-800 dark:text-slate-200">$2,800 – $3,800</span>/mo · Market demand: High
                </>
              ) : (
                <>
                  Mức lương dự kiến:{' '}
                  <span className="font-mono font-medium text-slate-800 dark:text-slate-200">65 – 90</span> triệu/tháng (
                  <span className="font-mono">$2,800 – $3,800</span>) · Nhu cầu: Rất cao
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-4 lg:pl-6 lg:border-l border-slate-200/80 dark:border-slate-800 shrink-0">
            <div className="lg:text-right">
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.roadmap.readinessLabel.replace(/:+$/, '')}</div>
              <div className="text-xl font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                {currentRoadmap.matchCurrent}% → {currentRoadmap.matchTarget}%
              </div>
              <div className="w-36 bg-slate-200/80 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2 lg:ml-auto">
                <div className="bg-emerald-600 dark:bg-emerald-400 h-full rounded-full" style={{ width: `${currentRoadmap.matchTarget}%` }} />
              </div>
            </div>
            <GraduationCap className="w-6 h-6 text-emerald-700 dark:text-emerald-400 shrink-0 stroke-[1.5]" />
          </div>
        </div>

        {/* Hairline-Divided Milestone Rows (Zero Nested Cards) */}
        <ol className="divide-y divide-slate-200/80 dark:divide-slate-800 px-6 sm:px-8">
          {currentRoadmap.milestones.map((m) => (
            <li key={m.step} className="py-6 flex items-start gap-4 sm:gap-6">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center font-mono tabular-nums text-xs font-medium shrink-0 mt-0.5 ${
                  m.status === 'completed'
                    ? 'bg-emerald-600 text-white'
                    : m.status === 'in-progress'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {m.status === 'completed' ? <CheckCircle2 className="w-4 h-4 text-white stroke-[1.75]" /> : `0${m.step}`}
              </div>

              <div className="flex-1 min-w-0 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                      {isEn && (m as any).titleEn ? (m as any).titleEn : m.title}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                        m.status === 'completed'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60'
                          : m.status === 'in-progress'
                            ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/60'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {m.status === 'completed' ? (isEn ? 'Completed' : 'Đã hoàn thành') : m.status === 'in-progress' ? (isEn ? 'In progress' : 'Đang thực hiện') : (isEn ? 'Next up' : 'Mục tiêu tới')}
                    </span>
                  </div>
                  <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400 flex items-center gap-1.5 shrink-0">
                    <Clock className="w-3.5 h-3.5 text-slate-400 stroke-[1.5]" />
                    {isEn ? ((m as any).estimatedHoursEn || m.estimatedHours.replace(/Giờ/gi, 'Hours')) : m.estimatedHours}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">{t.roadmap.skillsGoalLabel.replace(/:+$/, '')}:</span>
                  {m.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-0.5 rounded-md text-xs font-medium border bg-[#FAF9F5] dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200/90 dark:border-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>

        {/* Roadmap Bottom Action */}
        <div className="px-6 sm:px-8 py-5 bg-[#FAF9F5]/80 dark:bg-[#181715] border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
            {t.roadmap.disclaimer}
          </p>
          <button
            type="button"
            data-testid="open-roadmap-generator-btn"
            onClick={() => {
              setIsGeneratorModalOpen(true);
              if (!generatedCustomPlan) {
                handleGenerateCustomPlan(true);
              }
            }}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium flex items-center gap-2 cursor-pointer shrink-0 transition-colors duration-150"
            >
            <Compass className="w-4 h-4 stroke-[1.5]" />
            <span>{t.roadmap.btnCreateRoadmap}</span>
          </button>
        </div>
      </div>

      {/* Custom Career Roadmap & Skill Gap Planner Modal (Portaled to document.body at z-[100]) */}
      {isGeneratorModalOpen && createPortal(
        <div
          data-testid="roadmap-generator-modal"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-[#151513]/65 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsGeneratorModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-4xl bg-white dark:bg-[#1C1B19] rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-soft-xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Header */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 bg-[#FAF9F5] dark:bg-[#171614]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                  <Target className="w-4 h-4 stroke-[1.5]" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-editorial text-lg sm:text-xl font-medium text-slate-900 dark:text-slate-50 leading-tight truncate">
                    {language === 'vi' ? 'Thiết kế lộ trình cá nhân hóa' : 'Personalized roadmap planner'}
                  </h3>
                  <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {language === 'vi'
                      ? 'Lập kế hoạch từng giai đoạn học tập, bù đắp lỗ hổng kỹ năng và mục tiêu thu nhập.'
                      : 'Stage-by-stage learning plan to close skill gaps and progress toward your target role.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                data-testid="close-roadmap-modal-btn"
                onClick={() => setIsGeneratorModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
                title={language === 'vi' ? 'Đóng' : 'Close'}
                aria-label={language === 'vi' ? 'Đóng' : 'Close'}
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
              {/* Flat Hairline Parameters Selector Bar */}
              <div className="pb-5 border-b border-slate-200/80 dark:border-slate-800 space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-2">
                    {language === 'vi' ? '1. Chọn mục tiêu thăng tiến & vai trò hướng tới' : '1. Select target destination role'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'senior_fullstack', icon: Code2, label: 'Senior Fullstack' },
                      { id: 'ai_engineer', icon: Cpu, label: 'Generative AI' },
                      { id: 'tech_lead', icon: Users, label: 'Technical Lead' },
                      { id: 'devops_cloud', icon: Cloud, label: 'Cloud Platform' },
                    ].map((opt) => {
                      const OptIcon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTargetCareerLevel(opt.id as any)}
                          className={`p-2.5 rounded-lg text-xs font-medium border transition-colors duration-150 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                            targetCareerLevel === opt.id
                              ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513] border-emerald-600 dark:border-[#F2EFE9]'
                              : 'bg-[#FAF9F5] dark:bg-[#161513] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                          }`}
                        >
                          <OptIcon className="w-3.5 h-3.5 stroke-[1.5] shrink-0" />
                          <span className="truncate">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {language === 'vi' ? '2. Thời gian học mỗi tuần:' : '2. Weekly dedicated time:'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[6, 8, 12, 16].map((hrs) => (
                        <button
                          key={hrs}
                          type="button"
                          onClick={() => setWeeklyHours(hrs)}
                          className={`px-2.5 py-1 rounded-md text-xs tabular-nums font-medium transition-colors duration-150 cursor-pointer ${
                            weeklyHours === hrs
                              ? 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513]'
                              : 'bg-[#FAF9F5] dark:bg-[#161513] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          {hrs}h/{language === 'vi' ? 'tuần' : 'wk'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid="generate-roadmap-btn"
                    disabled={isSynthesizingPlan}
                    onClick={() => handleGenerateCustomPlan(false)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150 disabled:opacity-60"
                  >
                    {isSynthesizingPlan ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{language === 'vi' ? 'Đang tổng hợp...' : 'Synthesizing...'}</span>
                      </>
                    ) : (
                      <>
                        <Compass className="w-3.5 h-3.5 stroke-[1.5]" />
                        <span>{language === 'vi' ? 'Tạo lộ trình' : 'Generate plan'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Generated Plan Content */}
              {generatedCustomPlan && (
                <div data-testid="generated-roadmap-plan" className="space-y-5">
                  {/* Flat Trajectory Summary Band */}
                  <div className="pb-5 border-b border-slate-200/80 dark:border-slate-800 space-y-3.5">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300">
                          {language === 'vi' ? 'Vai trò mục tiêu' : 'Target role'}
                        </span>
                        <span className="text-xs tabular-nums font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                          <span className="font-mono font-semibold">{generatedCustomPlan.growthPercent}</span>{' '}
                          {language === 'vi' ? 'tăng trưởng thu nhập' : 'income upside'}
                        </span>
                      </div>
                      <h4 className="font-editorial text-xl sm:text-2xl font-medium text-slate-900 dark:text-slate-50">
                        {generatedCustomPlan.roleTitle}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {language === 'vi'
                          ? `Thời gian hoàn thành ước tính: ${generatedCustomPlan.timelineWeeks} tuần (${weeklyHours}h/tuần).`
                          : `Estimated completion timeline: ${generatedCustomPlan.timelineWeeks} weeks (${weeklyHours}h/wk).`}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-5 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                      <div>
                        <span className="text-[11px] text-slate-500 block">{language === 'vi' ? 'Thu nhập hiện tại' : 'Current comp'}</span>
                        <strong className="text-xs tabular-nums text-slate-700 dark:text-slate-300 font-semibold">{generatedCustomPlan.currentIncome}</strong>
                      </div>
                      <ArrowRight className="hidden sm:block w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[1.5] shrink-0" />
                      <div>
                        <span className="text-[11px] text-emerald-700 dark:text-emerald-400 block">{language === 'vi' ? 'Thu nhập mục tiêu' : 'Projected comp'}</span>
                        <strong className="text-xs tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">{generatedCustomPlan.projectedIncome}</strong>
                      </div>
                    </div>
                  </div>

                  {/* 3 Step Trajectory Ledger (Hairline-divided columns, zero nested cards) */}
                  <div className="space-y-3">
                    <h5 className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[1.5]" />
                      <span>{language === 'vi' ? '3 giai đoạn hoàn thiện năng lực & dự án thực hành' : '3 execution phases & milestone projects'}</span>
                    </h5>

                    <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200/80 dark:divide-slate-800 border border-slate-200/90 dark:border-slate-800 rounded-xl overflow-hidden bg-[#FAF9F5]/60 dark:bg-[#161513]">
                      {generatedCustomPlan.phases.map((ph: any, i: number) => (
                        <div
                          key={i}
                          className="p-4 space-y-2.5 flex flex-col justify-between"
                        >
                          <div className="space-y-1.5">
                            <span className="px-2 py-0.5 rounded text-[11px] font-medium tabular-nums bg-white dark:bg-[#1C1B19] border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 inline-block">
                              {language === 'vi' ? ph.phase : ph.phaseEn}
                            </span>
                            <h6 className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                              {ph.focus}
                            </h6>
                          </div>

                          <div className="space-y-1 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                            {ph.topics.map((topic: string, j: number) => (
                              <div key={j} className="flex items-start gap-1.5 leading-relaxed">
                                <span className="text-emerald-600 dark:text-emerald-400">·</span>
                                <span>{topic}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 bg-[#FAF9F5] dark:bg-[#171614]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="save-custom-roadmap-btn"
                  onClick={() => showToast(language === 'vi' ? 'Đã lưu lộ trình vào hồ sơ cá nhân.' : 'Saved career roadmap to your profile.')}
                  className="px-4 py-2 bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] font-medium text-xs rounded-lg cursor-pointer transition-colors duration-150 flex items-center gap-1.5"
                >
                  <Award className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>{language === 'vi' ? 'Lưu vào hồ sơ' : 'Save to profile'}</span>
                </button>

                <button
                  type="button"
                  data-testid="export-roadmap-pdf-btn"
                  onClick={() => showToast(language === 'vi' ? 'Đã tải xuống kế hoạch lộ trình (PDF).' : 'Downloaded career roadmap plan (PDF).')}
                  className="px-3.5 py-2 bg-white dark:bg-[#1C1B19] border border-slate-200 dark:border-slate-700 hover:border-slate-400 text-slate-700 dark:text-slate-200 font-medium text-xs rounded-lg transition-colors duration-150 cursor-pointer flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>{language === 'vi' ? 'Xuất PDF' : 'Export PDF'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsGeneratorModalOpen(false)}
                className="px-4 py-2 bg-white dark:bg-[#1C1B19] border border-slate-200 dark:border-slate-700 hover:border-slate-400 text-slate-700 dark:text-slate-200 font-medium text-xs rounded-lg transition-colors duration-150 cursor-pointer"
              >
                {language === 'vi' ? 'Đóng' : 'Close'}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
};
