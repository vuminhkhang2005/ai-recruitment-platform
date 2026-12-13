import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Calendar, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { btnPrimary, btnSecondary } from '../components/ui/primitives';

const STEPS_VI = [
  { title: 'Tạo tài khoản & Xác minh doanh nghiệp', text: 'Đăng ký bằng email công việc, liên kết hồ sơ pháp lý công ty (Mã số thuế) để nhận huy hiệu Doanh nghiệp đã xác minh.' },
  { title: 'Đăng tin & Chuẩn hóa kỹ năng', text: 'Thiết lập mô tả công việc, trọng số kỹ năng bắt buộc, số năm kinh nghiệm tối thiểu và mức đãi ngộ minh bạch.' },
  { title: 'Sàng lọc ATS & Phỏng vấn hội đồng', text: 'Tự động xếp hạng ứng viên theo điểm khớp CV–JD, chủ động tìm từ Talent Pool và chấm điểm phỏng vấn đa vòng.' },
];

const STEPS_EN = [
  { title: 'Create account & verify company', text: 'Sign up with your corporate email and link your company tax profile to earn the verified enterprise badge.' },
  { title: 'Post jobs & configure skills', text: 'Define job descriptions, required skill weights, minimum experience years, and transparent salary bands.' },
  { title: 'ATS screening & panel interviews', text: 'Rank applicants by explainable match score, source proactively from the Talent Pool, and evaluate multi-round interviews.' },
];

const SUITE_FEATURES_VI = [
  {
    icon: Users,
    title: 'Tìm nhân tài chủ động (Talent Pool)',
    desc: 'Tìm kiếm kho ứng viên đang mở chế độ sẵn sàng nhận việc, tính điểm khớp với từng vị trí tuyển dụng và gửi lời mời ứng tuyển trực tiếp.',
    to: '/employer/talent-pool',
    cta: 'Khám phá Talent Pool',
  },
  {
    icon: BarChart3,
    title: 'Phân tích phễu tuyển dụng & chất lượng ATS',
    desc: 'Đo lường tỷ lệ chuyển đổi qua các giai đoạn (Ứng tuyển → Sàng lọc → Phỏng vấn → Offer → Tuyển dụng) và phân bổ điểm khớp hồ sơ.',
    to: '/employer/analytics',
    cta: 'Xem báo cáo Analytics',
  },
  {
    icon: Calendar,
    title: 'Lịch phỏng vấn & phiếu đánh giá hội đồng',
    desc: 'Thiết lập lịch phỏng vấn trực tuyến hoặc tại văn phòng, phân công hội đồng và tổng hợp phiếu chấm điểm đa tiêu chí.',
    to: '/employer/interviews',
    cta: 'Quản lý lịch phỏng vấn',
  },
  {
    icon: ShieldCheck,
    title: 'Phân quyền đội ngũ tuyển dụng',
    desc: 'Mời đồng nghiệp tham gia với vai trò Company Admin, Recruiter hoặc Interviewer kèm kiểm soát quyền truy cập rõ ràng.',
    to: '/employer/team',
    cta: 'Cấu hình đội ngũ HR',
  },
];

const SUITE_FEATURES_EN = [
  {
    icon: Users,
    title: 'Proactive Talent Pool sourcing',
    desc: 'Search Open-to-Work candidates, compute match scores against your open roles, and send direct job invitations.',
    to: '/employer/talent-pool',
    cta: 'Explore Talent Pool',
  },
  {
    icon: BarChart3,
    title: 'Recruitment funnel & ATS analytics',
    desc: 'Track conversion rates across all hiring stages and monitor applicant match score distributions in real time.',
    to: '/employer/analytics',
    cta: 'View analytics suite',
  },
  {
    icon: Calendar,
    title: 'Interview scheduling & scorecards',
    desc: 'Schedule online or onsite interview rounds, assign panelists, and collect structured multi-criteria evaluations.',
    to: '/employer/interviews',
    cta: 'Manage interviews',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based hiring team access',
    desc: 'Invite colleagues as Company Admin, Recruiter, or Interviewer with granular permissions.',
    to: '/employer/team',
    cta: 'Manage hiring team',
  },
];

const TEXT = {
  vi: {
    title: 'Dành cho nhà tuyển dụng',
    headline: 'Tuyển dụng nhân sự phù hợp trên TalentBridge',
    subtitle: 'Hệ thống ATS gọn gàng với đối chiếu CV–JD giải thích được, tìm kiếm chủ động trong Talent Pool và phân quyền đội ngũ tuyển dụng.',
    dashboard: 'Vào bảng điều khiển HR',
    register: 'Tạo tài khoản nhà tuyển dụng',
    login: 'Đăng nhập nhà tuyển dụng',
    suiteHeading: 'Bộ công cụ tuyển dụng doanh nghiệp',
    suiteSub: 'Vận hành toàn bộ quy trình tuyển dụng từ tìm nguồn ứng viên đến khi gửi thư mời nhận việc.',
  },
  en: {
    title: 'For employers',
    headline: 'Hire the right candidates on TalentBridge',
    subtitle: 'A calm ATS workspace with explainable CV–JD matching, proactive Talent Pool sourcing, and collaborative hiring team workflows.',
    dashboard: 'Go to Employer Dashboard',
    register: 'Create employer account',
    login: 'Employer sign in',
    suiteHeading: 'Enterprise recruitment workspace',
    suiteSub: 'Run your entire hiring lifecycle from candidate sourcing to final offer.',
  },
};

export const EmployersPage: React.FC = () => {
  const { language } = useLanguage();
  const en = language === 'en';
  const t = TEXT[en ? 'en' : 'vi'];
  const steps = en ? STEPS_EN : STEPS_VI;
  const features = en ? SUITE_FEATURES_EN : SUITE_FEATURES_VI;
  usePageTitle(t.title);
  const { isRecruiter } = useAuth();

  return (
    <div className="pb-16">
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
              {t.title}
            </p>
            <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-slate-900 dark:text-slate-50 leading-[1.1]">
              {t.headline}
            </h1>
            <p className="mt-4 text-slate-600 dark:text-slate-400 text-base sm:text-lg leading-relaxed">
              {t.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {isRecruiter ? (
                <Link to="/employer" className={`${btnPrimary} px-6 py-3`}>
                  {t.dashboard}
                </Link>
              ) : (
                <>
                  <Link to="/register?role=recruiter" className={`${btnPrimary} px-6 py-3`}>
                    {t.register}
                  </Link>
                  <Link to="/login?next=/employer" className={`${btnSecondary} px-6 py-3`}>
                    {t.login}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 grid gap-5 sm:grid-cols-3">
        {steps.map((s, i) => (
          <div
            key={s.title}
            className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-6"
          >
            <span className="inline-flex w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 font-mono tabular-nums text-sm font-medium items-center justify-center">
              0{i + 1}
            </span>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">{s.title}</h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{s.text}</p>
          </div>
        ))}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-14">
        <div className="mb-8">
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 dark:text-slate-50">
            {t.suiteHeading}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-500 dark:text-slate-400">{t.suiteSub}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-slate-400/80 dark:hover:border-slate-600 transition-colors duration-150"
              >
                <div>
                  <span className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                    <Icon className="w-5 h-5 stroke-[1.5]" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">{f.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
                <div>
                  <Link
                    to={isRecruiter ? f.to : `/login?next=${encodeURIComponent(f.to)}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <span>{f.cta}</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
