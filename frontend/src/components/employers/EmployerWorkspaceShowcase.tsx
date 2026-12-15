import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  Crown,
  Minus,
  Send,
  ShieldCheck,
  Users,
  Video,
} from 'lucide-react';

export type WorkspaceTabId = 'talent-pool' | 'analytics' | 'interviews' | 'team';

interface ModuleDef {
  id: WorkspaceTabId;
  icon: React.ElementType;
  path: string;
  to: string;
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  ctaVi: string;
  ctaEn: string;
}

const MODULES: ModuleDef[] = [
  {
    id: 'talent-pool',
    icon: Users,
    path: 'talentbridge.vn/employer/talent-pool',
    to: '/employer/talent-pool',
    titleVi: 'Tìm nhân tài chủ động (Talent Pool)',
    titleEn: 'Proactive Talent Pool sourcing',
    descVi:
      'Lọc ứng viên đang sẵn sàng nhận việc theo đa kỹ năng, xem giải trình điểm khớp CV–JD từng tiêu chí và gửi lời mời ứng tuyển trực tiếp.',
    descEn:
      'Filter Open-to-Work candidates across multiple skills, inspect explainable CV–JD match scores, and send direct invitations.',
    ctaVi: 'Khám phá Talent Pool',
    ctaEn: 'Explore Talent Pool',
  },
  {
    id: 'analytics',
    icon: BarChart3,
    path: 'talentbridge.vn/employer/analytics',
    to: '/employer/analytics',
    titleVi: 'Phân tích phễu tuyển dụng & chất lượng ATS',
    titleEn: 'Recruitment funnel & ATS analytics',
    descVi:
      'Theo dõi tỷ lệ chuyển đổi qua 5 chặng tuyển dụng, thời gian tuyển trung bình và phân bổ điểm khớp hồ sơ theo từng vị trí.',
    descEn:
      'Monitor 5-stage funnel conversion, median time-to-hire, and match score distribution for every active role.',
    ctaVi: 'Xem báo cáo Analytics',
    ctaEn: 'View analytics suite',
  },
  {
    id: 'interviews',
    icon: Calendar,
    path: 'talentbridge.vn/employer/interviews',
    to: '/employer/interviews',
    titleVi: 'Lịch phỏng vấn & phiếu đánh giá hội đồng',
    titleEn: 'Interview scheduling & scorecards',
    descVi:
      'Đặt lịch phỏng vấn trực tuyến hoặc tại văn phòng kèm tệp lịch .ics, phân công hội đồng và tổng hợp phiếu chấm điểm minh bạch.',
    descEn:
      'Schedule online or onsite interviews with .ics invites, assign panelists, and gather structured multi-criteria scorecards.',
    ctaVi: 'Quản lý lịch phỏng vấn',
    ctaEn: 'Manage interviews',
  },
  {
    id: 'team',
    icon: ShieldCheck,
    path: 'talentbridge.vn/employer/team',
    to: '/employer/team',
    titleVi: 'Phân quyền đội ngũ tuyển dụng',
    titleEn: 'Role-based hiring team access',
    descVi:
      'Mời đồng nghiệp tham gia theo vai trò Company Admin, Recruiter hoặc Interviewer với phạm vi thao tác rõ ràng, bảo mật.',
    descEn:
      'Invite colleagues as Company Admin, Recruiter, or Interviewer with clear, least-privilege workspace controls.',
    ctaVi: 'Cấu hình đội ngũ HR',
    ctaEn: 'Manage hiring team',
  },
];

interface SampleCandidate {
  id: string;
  name: string;
  initials: string;
  roleVi: string;
  roleEn: string;
  cityVi: string;
  cityEn: string;
  years: number;
  score: number;
  skills: string[];
  vip?: boolean;
  coreFit: number;
  expFit: number;
}

const SAMPLE_CANDIDATES: SampleCandidate[] = [
  {
    id: 'cand-1',
    name: 'Trần Minh Đức',
    initials: 'MĐ',
    roleVi: 'Senior Java Backend Engineer',
    roleEn: 'Senior Java Backend Engineer',
    cityVi: 'TP. Hồ Chí Minh',
    cityEn: 'Ho Chi Minh City',
    years: 6,
    score: 94,
    skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker'],
    vip: true,
    coreFit: 96,
    expFit: 92,
  },
  {
    id: 'cand-2',
    name: 'Nguyễn Bảo Ngọc',
    initials: 'BN',
    roleVi: 'Backend Software Engineer',
    roleEn: 'Backend Software Engineer',
    cityVi: 'Hà Nội',
    cityEn: 'Hanoi',
    years: 4,
    score: 89,
    skills: ['Java', 'Spring Boot', 'Redis', 'Kafka'],
    coreFit: 91,
    expFit: 86,
  },
  {
    id: 'cand-3',
    name: 'Lê Hoàng Phúc',
    initials: 'HP',
    roleVi: 'Full-stack TypeScript Engineer',
    roleEn: 'Full-stack TypeScript Engineer',
    cityVi: 'Đà Nẵng',
    cityEn: 'Da Nang',
    years: 5,
    score: 84,
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    coreFit: 85,
    expFit: 82,
  },
];

const FUNNEL_SCENARIOS = {
  backend: {
    labelVi: 'Senior Backend Engineer',
    labelEn: 'Senior Backend Engineer',
    medianDays: 18,
    avgMatch: 84,
    stages: [
      { key: 'applied', vi: 'Ứng tuyển', en: 'Applied', count: 148, pct: 100 },
      { key: 'screening', vi: 'Sàng lọc ATS', en: 'ATS Screening', count: 64, pct: 43 },
      { key: 'interview', vi: 'Phỏng vấn', en: 'Interviews', count: 22, pct: 15 },
      { key: 'offer', vi: 'Đề nghị (Offer)', en: 'Offer', count: 7, pct: 5 },
      { key: 'hired', vi: 'Tuyển dụng', en: 'Hired', count: 5, pct: 3 },
    ],
  },
  product: {
    labelVi: 'Senior Product Designer',
    labelEn: 'Senior Product Designer',
    medianDays: 14,
    avgMatch: 88,
    stages: [
      { key: 'applied', vi: 'Ứng tuyển', en: 'Applied', count: 96, pct: 100 },
      { key: 'screening', vi: 'Sàng lọc ATS', en: 'ATS Screening', count: 44, pct: 46 },
      { key: 'interview', vi: 'Phỏng vấn', en: 'Interviews', count: 16, pct: 17 },
      { key: 'offer', vi: 'Đề nghị (Offer)', en: 'Offer', count: 5, pct: 5 },
      { key: 'hired', vi: 'Tuyển dụng', en: 'Hired', count: 4, pct: 4 },
    ],
  },
};

const PANELISTS = [
  {
    id: 'tech',
    name: 'Phạm Quốc Huy',
    roleVi: 'Tech Lead',
    roleEn: 'Tech Lead',
    verdictVi: 'Khuyến nghị tuyển',
    verdictEn: 'Strong Hire',
    scores: [
      { labelVi: 'Kiến trúc hệ thống & SQL', labelEn: 'System Design & SQL', val: 4.8 },
      { labelVi: 'Giải quyết bài toán thực tế', labelEn: 'Applied Problem Solving', val: 4.5 },
      { labelVi: 'Chất lượng mã & kiểm thử', labelEn: 'Code Quality & Testing', val: 4.7 },
    ],
    noteVi: 'Tư duy tách biên dịch vụ rõ ràng, giải thích trade-off về chỉ mục PostgreSQL sắc bén.',
    noteEn: 'Clean service boundaries and sharp trade-off analysis around PostgreSQL indexing.',
  },
  {
    id: 'em',
    name: 'Đỗ Thanh Mai',
    roleVi: 'Engineering Manager',
    roleEn: 'Engineering Manager',
    verdictVi: 'Khuyến nghị tuyển',
    verdictEn: 'Hire',
    scores: [
      { labelVi: 'Phối hợp liên phòng ban', labelEn: 'Cross-functional Collaboration', val: 4.6 },
      { labelVi: 'Chủ động sở hữu sản phẩm', labelEn: 'Product Ownership', val: 4.4 },
      { labelVi: 'Phù hợp văn hóa kỹ thuật', labelEn: 'Engineering Culture Fit', val: 4.7 },
    ],
    noteVi: 'Giao tiếp mạch lạc, phản biện có cơ sở và có kinh nghiệm dẫn dắt kỹ sư mới.',
    noteEn: 'Structured communicator with evidence-based reasoning and solid mentoring experience.',
  },
];

const RBAC_MATRIX = [
  {
    capVi: 'Đăng tin & gắn nổi bật VIP',
    capEn: 'Post roles & toggle VIP spotlight',
    admin: true,
    recruiter: true,
    interviewer: false,
  },
  {
    capVi: 'Tìm Talent Pool & mời ứng tuyển',
    capEn: 'Search Talent Pool & invite',
    admin: true,
    recruiter: true,
    interviewer: false,
  },
  {
    capVi: 'Đặt lịch & chấm phiếu hội đồng',
    capEn: 'Schedule & submit scorecards',
    admin: true,
    recruiter: true,
    interviewer: true,
  },
  {
    capVi: 'Quản lý thành viên & gói VIP',
    capEn: 'Manage members & VIP billing',
    admin: true,
    recruiter: false,
    interviewer: false,
  },
];

interface EmployerWorkspaceShowcaseProps {
  en: boolean;
  isRecruiter: boolean;
}

export const EmployerWorkspaceShowcase: React.FC<EmployerWorkspaceShowcaseProps> = ({ en, isRecruiter }) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>('talent-pool');
  const [skillFilter, setSkillFilter] = useState<'all' | 'java'>('all');
  const [invitedIds, setInvitedIds] = useState<Record<string, boolean>>({ 'cand-1': false });
  const [funnelKey, setFunnelKey] = useState<'backend' | 'product'>('backend');
  const [panelistIdx, setPanelistIdx] = useState(0);

  const activeModule = MODULES.find((m) => m.id === activeTab) ?? MODULES[0];
  const visibleCandidates =
    skillFilter === 'java'
      ? SAMPLE_CANDIDATES.filter((c) => c.skills.includes('Java'))
      : SAMPLE_CANDIDATES;

  const toggleInvite = (id: string) => {
    setInvitedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scenario = FUNNEL_SCENARIOS[funnelKey];
  const activePanelist = PANELISTS[panelistIdx] ?? PANELISTS[0];

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20"
      aria-labelledby="employer-suite-heading"
    >
      <div className="max-w-2xl">
        <h2
          id="employer-suite-heading"
          className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-slate-900 dark:text-slate-50 leading-[1.14]"
        >
          {en
            ? 'One calm workspace for your entire hiring cycle'
            : 'Một không gian làm việc gọn gàng cho trọn chu kỳ tuyển dụng'}
        </h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400 text-base leading-relaxed">
          {en
            ? 'Select each module below to preview how your team sources, evaluates, and closes candidates on TalentBridge.'
            : 'Chọn từng phân hệ bên dưới để xem trước cách đội ngũ HR tìm nguồn, đánh giá và chốt ứng viên trên TalentBridge.'}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left 5 cols: Editorial hairline module selector */}
        <div
          role="tablist"
          aria-label={en ? 'Employer workspace modules' : 'Các phân hệ tuyển dụng doanh nghiệp'}
          className="lg:col-span-5 divide-y divide-slate-200/90 dark:divide-slate-800 border-y border-slate-200/90 dark:border-slate-800"
        >
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const selected = mod.id === activeTab;
            const href = isRecruiter ? mod.to : `/login?next=${encodeURIComponent(mod.to)}`;
            return (
              <div
                key={mod.id}
                className={`py-5 pl-4 pr-2 border-l-2 transition-colors duration-150 ${
                  selected
                    ? 'border-emerald-600 dark:border-emerald-400 bg-white/75 dark:bg-slate-900/70'
                    : 'border-transparent hover:bg-slate-100/60 dark:hover:bg-slate-900/40'
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`workspace-panel-${mod.id}`}
                  data-testid={`employer-tab-${mod.id}`}
                  onClick={() => setActiveTab(mod.id)}
                  className="w-full text-left flex items-start gap-3.5 cursor-pointer"
                >
                  <span
                    className={`mt-0.5 shrink-0 transition-colors duration-150 ${
                      selected
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-5 h-5 stroke-[1.6]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-base font-semibold leading-snug transition-colors duration-150 ${
                        selected
                          ? 'text-slate-900 dark:text-slate-50'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {en ? mod.titleEn : mod.titleVi}
                    </div>
                    <p
                      className={`mt-1.5 text-sm leading-relaxed ${
                        selected
                          ? 'text-slate-600 dark:text-slate-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {en ? mod.descEn : mod.descVi}
                    </p>
                  </div>
                </button>
                {selected && (
                  <div className="mt-3.5 pl-8">
                    <Link
                      to={href}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <span>{en ? mod.ctaEn : mod.ctaVi}</span>
                      <ArrowRight className="w-4 h-4 stroke-[1.6]" />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right 7 cols: Live Interactive Architectural Product Stage */}
        <div
          id={`workspace-panel-${activeModule.id}`}
          role="tabpanel"
          data-testid="employer-workspace-stage"
          className="lg:col-span-7 bg-white dark:bg-[#1C1B19] border border-slate-200/95 dark:border-slate-800 rounded-2xl shadow-soft-md dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.05)] overflow-hidden"
        >
          {/* Restrained architectural browser header */}
          <div className="px-5 py-3 bg-slate-100/80 dark:bg-[#22211E] border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
              </span>
              <span className="ml-2 font-mono text-xs text-slate-600 dark:text-slate-400 truncate">
                {activeModule.path}
              </span>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              {en ? 'Interactive preview' : 'Mô phỏng tương tác'}
            </span>
          </div>

          <div className="p-5 sm:p-7 lg:min-h-[395px] flex flex-col justify-between">
            {/* PANEL 1: TALENT POOL & EXPLAINABLE ATS */}
            {activeTab === 'talent-pool' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                      {en ? 'Open-to-Work Candidate Shortlist' : 'Danh sách ứng viên sẵn sàng nhận việc'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {en
                        ? 'Ranked by explainable CV–JD skill fit · Click Invite to test workflow'
                        : 'Xếp hạng theo điểm khớp kỹ năng CV–JD · Thử bấm Mời ứng tuyển'}
                    </p>
                  </div>
                  <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
                    <button
                      type="button"
                      onClick={() => setSkillFilter('all')}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        skillFilter === 'all'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-soft-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {en ? 'All skills (3)' : 'Tất cả (3)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSkillFilter('java')}
                      data-testid="preview-filter-java"
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        skillFilter === 'java'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-soft-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      Java + Spring (2)
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {visibleCandidates.map((cand) => {
                    const invited = Boolean(invitedIds[cand.id]);
                    return (
                      <div key={cand.id} className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/90 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 font-semibold text-xs flex items-center justify-center shrink-0">
                            {cand.initials}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                                {cand.name}
                              </span>
                              {cand.vip && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-medium bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-700/50">
                                  <Crown className="w-3 h-3 stroke-[1.6]" />
                                  {en ? 'VIP Talent' : 'Ứng viên VIP'}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                              {en ? cand.roleEn : cand.roleVi} · {en ? cand.cityEn : cand.cityVi} ·{' '}
                              {cand.years} {en ? 'yrs' : 'năm'}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {cand.skills.map((sk) => (
                                <span
                                  key={sk}
                                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300"
                                >
                                  {sk}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center sm:flex-col sm:items-end justify-between gap-2.5 shrink-0 pl-14 sm:pl-0">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-mono text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                              {cand.score}%
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {en ? 'fit' : 'khớp'}
                            </span>
                          </div>
                          <button
                            type="button"
                            data-testid={`preview-invite-${cand.id}`}
                            onClick={() => toggleInvite(cand.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer ${
                              invited
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/60'
                                : 'bg-slate-900 dark:bg-[#F2EFE9] text-white dark:text-[#151513] hover:bg-emerald-700 dark:hover:bg-white'
                            }`}
                          >
                            {invited ? (
                              <>
                                <Check className="w-3.5 h-3.5 stroke-[2]" />
                                <span>{en ? 'Invited' : 'Đã gửi lời mời'}</span>
                              </>
                            ) : (
                              <>
                                <Send className="w-3.5 h-3.5 stroke-[1.6]" />
                                <span>{en ? 'Invite to apply' : 'Mời ứng tuyển'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Explainable breakdown footer */}
                <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
                  <span>
                    {en
                      ? 'Match formula: 55% Core Skills · 25% Experience · 20% Salary & City Alignment'
                      : 'Công thức minh bạch: 55% Kỹ năng cốt lõi · 25% Kinh nghiệm · 20% Lương & Địa điểm'}
                  </span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400">ATS v2.4</span>
                </div>
              </div>
            )}

            {/* PANEL 2: FUNNEL ANALYTICS */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                      {en ? '5-Stage Recruitment Funnel' : 'Phễu chuyển đổi tuyển dụng 5 vòng'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {en
                        ? 'Switch roles to compare stage conversion & ATS quality'
                        : 'Chuyển đổi vị trí để so sánh hiệu suất phễu & chất lượng ATS'}
                    </p>
                  </div>
                  <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
                    {(['backend', 'product'] as const).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFunnelKey(key)}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          funnelKey === key
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-soft-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {en ? FUNNEL_SCENARIOS[key].labelEn : FUNNEL_SCENARIOS[key].labelVi}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3.5">
                  {scenario.stages.map((st, idx) => (
                    <div key={st.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          <span className="font-mono text-slate-400 mr-2">0{idx + 1}</span>
                          {en ? st.en : st.vi}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          <strong className="text-slate-900 dark:text-slate-50 font-semibold">{st.count}</strong>
                          <span className="text-slate-400 ml-1.5">({st.pct}%)</span>
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400 transition-[width] duration-300"
                          style={{ width: `${Math.max(st.pct, 6)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {en ? 'Median time-to-hire' : 'Thời gian tuyển TB'}
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                      {scenario.medianDays} {en ? 'days' : 'ngày'}
                    </p>
                  </div>
                  <div className="border-l border-slate-200/80 dark:border-slate-800 pl-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {en ? 'Avg shortlist match' : 'Điểm khớp vòng PV'}
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {scenario.avgMatch}%
                    </p>
                  </div>
                  <div className="border-l border-slate-200/80 dark:border-slate-800 pl-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {en ? 'Offer acceptance' : 'Tỷ lệ nhận Offer'}
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                      {Math.round((scenario.stages[4].count / scenario.stages[3].count) * 100)}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* PANEL 3: INTERVIEWS & SCORECARDS */}
            {activeTab === 'interviews' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                      {en ? 'Round 2 · Technical System Design' : 'Vòng 2 · Phỏng vấn Kiến trúc Hệ thống'}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                      <Video className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        {en
                          ? 'Thu, 14:00 – 15:00 · Google Meet · .ics calendar invite sent'
                          : 'Thứ Năm, 14:00 – 15:00 · Google Meet · Đã gửi lịch .ics tự động'}
                      </span>
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                    {en ? activePanelist.verdictEn : activePanelist.verdictVi}
                  </span>
                </div>

                {/* Panelist Switcher */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
                    {en ? 'Panelist scorecard:' : 'Phiếu chấm hội đồng:'}
                  </span>
                  {PANELISTS.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPanelistIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        panelistIdx === idx
                          ? 'bg-slate-900 dark:bg-[#F2EFE9] text-white dark:text-[#151513]'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                      }`}
                    >
                      {p.name} · {en ? p.roleEn : p.roleVi}
                    </button>
                  ))}
                </div>

                <div className="space-y-3.5">
                  {activePanelist.scores.map((sc) => (
                    <div key={sc.labelEn} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {en ? sc.labelEn : sc.labelVi}
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                          {sc.val.toFixed(1)} / 5.0
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400 transition-[width] duration-300"
                          style={{ width: `${(sc.val / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <blockquote className="pt-4 border-t border-slate-200/80 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">
                  “{en ? activePanelist.noteEn : activePanelist.noteVi}”
                </blockquote>
              </div>
            )}

            {/* PANEL 4: TEAM RBAC MATRIX */}
            {activeTab === 'team' && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-200/80 dark:border-slate-800">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    {en ? 'Hiring Team Permissions Matrix' : 'Ma trận phân quyền đội ngũ tuyển dụng'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {en
                      ? 'Invite teammates via corporate email with instant role-scoped access'
                      : 'Mời đồng nghiệp qua email công việc với phân quyền tức thì theo vai trò'}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200/90 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 pr-4 font-medium">
                          {en ? 'Workspace capability' : 'Quyền thao tác'}
                        </th>
                        <th className="py-2.5 px-3 font-medium text-center">Company Admin</th>
                        <th className="py-2.5 px-3 font-medium text-center">Recruiter</th>
                        <th className="py-2.5 pl-3 font-medium text-center">Interviewer</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                      {RBAC_MATRIX.map((row) => (
                        <tr key={row.capEn}>
                          <td className="py-3.5 pr-4 text-slate-800 dark:text-slate-200 font-medium text-xs sm:text-sm">
                            {en ? row.capEn : row.capVi}
                          </td>
                          {[row.admin, row.recruiter, row.interviewer].map((allowed, i) => (
                            <td key={i} className="py-3.5 px-3 text-center">
                              {allowed ? (
                                <span
                                  className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400"
                                  aria-label={en ? 'Allowed' : 'Được phép'}
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[2]" />
                                </span>
                              ) : (
                                <span
                                  className="inline-flex items-center justify-center w-6 h-6 text-slate-300 dark:text-slate-600"
                                  aria-label={en ? 'Restricted' : 'Không áp dụng'}
                                >
                                  <Minus className="w-3.5 h-3.5 stroke-[1.75]" />
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {en
                      ? 'Every invitation expires in 7 days and is recorded in the company audit trail.'
                      : 'Mọi lời mời có hiệu lực 7 ngày và có thể thu hồi bất kỳ lúc nào.'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
