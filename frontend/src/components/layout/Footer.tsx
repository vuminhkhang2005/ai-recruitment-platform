import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { Logo, LanguageSwitch } from './Navbar';
import { Modal } from '../ui/primitives';
import { useLanguage } from '../../i18n/LanguageContext';

export const Footer: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const [helpOpen, setHelpOpen] = useState(false);

  const columns = [
    {
      title: isVi ? 'Ứng viên' : 'Candidates',
      links: [
        { to: '/jobs', label: isVi ? 'Tìm việc làm' : 'Browse jobs' },
        { to: '/companies', label: isVi ? 'Danh bạ doanh nghiệp' : 'Company directory' },
        { to: '/cv-builder', label: isVi ? 'Trình tạo CV trực tuyến' : 'Online CV builder' },
        { to: '/tools', label: isVi ? 'Công cụ lương và lộ trình' : 'Salary and career tools' },
        { to: '/pricing', label: isVi ? 'Gói Ứng viên VIP' : 'Candidate VIP plan' },
      ],
    },
    {
      title: isVi ? 'Nhà tuyển dụng' : 'Employers',
      links: [
        { to: '/employers', label: isVi ? 'Giải pháp tuyển dụng' : 'Hiring solutions' },
        { to: '/pricing?role=employer', label: isVi ? 'Gói Doanh nghiệp VIP' : 'Employer VIP plan' },
        { to: '/register?role=recruiter', label: isVi ? 'Đăng ký tài khoản HR' : 'Employer registration' },
        { to: '/employer/talent-pool', label: isVi ? 'Kho ứng viên' : 'Talent pool' },
        { to: '/employer/analytics', label: isVi ? 'Thống kê phễu tuyển' : 'Recruitment analytics' },
      ],
    },
    {
      title: isVi ? 'Quản trị hệ thống' : 'Governance',
      links: [
        { to: '/admin', label: isVi ? 'Tổng quan nền tảng' : 'Platform overview' },
        { to: '/admin/users', label: isVi ? 'Người dùng và phân quyền' : 'Users and RBAC' },
        { to: '/admin/moderation', label: isVi ? 'Kiểm duyệt doanh nghiệp' : 'Moderation queue' },
        { to: '/admin/reviews', label: isVi ? 'Kiểm duyệt đánh giá' : 'Review moderation' },
        { to: '/admin/skills', label: isVi ? 'Từ điển kỹ năng chuẩn' : 'Skill taxonomy' },
        { to: '/admin/audit-logs', label: isVi ? 'Nhật ký kiểm toán' : 'Audit logs' },
      ],
    },
  ];

  const faqs = isVi
    ? [
        {
          q: 'Điểm khớp ATS (Match Score) hoạt động như thế nào?',
          a: 'Hệ thống đối chiếu kỹ năng và kinh nghiệm trên hồ sơ/CV của bạn với yêu cầu của tin tuyển dụng (JD) để hiển thị phần trăm phù hợp cùng danh sách kỹ năng đã khớp và còn thiếu.',
        },
        {
          q: 'Quy trình tuyển dụng 5 vòng trên TalentBridge gồm những bước nào?',
          a: 'Gồm: Đã nộp → Sàng lọc → Phỏng vấn → Đề nghị (Offer) → Đã tuyển. Nếu không phù hợp ở vòng nào, nhà tuyển dụng sẽ cập nhật trạng thái Chưa phù hợp kèm thông báo.',
        },
        {
          q: 'Tạo CV không cần đăng nhập có bị mất dữ liệu không?',
          a: 'Bản nháp CV của bạn được tự động lưu tạm trên trình duyệt và tự khôi phục sau khi đăng nhập. Bạn cũng có thể tải PDF chuẩn A4 miễn phí bất kỳ lúc nào.',
        },
        {
          q: 'Gói VIP dành cho Ứng viên và Doanh nghiệp khác nhau ra sao?',
          a: 'Ứng viên VIP được ghim nổi bật ở đầu Kho ứng viên (Talent Pool) và nhận huy hiệu xác thực. Doanh nghiệp VIP được ưu tiên hiển thị thương hiệu và tin tuyển dụng trên Trang chủ cùng bảng việc làm.',
        },
      ]
    : [
        {
          q: 'How does the ATS Match Score work?',
          a: 'TalentBridge compares the skills and experience on your profile/CV against each job description to display an explainable percentage alongside matched and missing skills.',
        },
        {
          q: 'What are the 5 stages of the hiring pipeline?',
          a: 'Applied → Screening → Interview → Offer → Hired. Unsuccessful applications are marked Not selected with transparent status updates.',
        },
        {
          q: 'Will my draft in the CV Builder be lost if I sign in later?',
          a: 'Guest edits are automatically cached in your browser and restored right after signing in. You can also export an A4 PDF for free without an account.',
        },
        {
          q: 'How do Candidate VIP and Employer VIP plans differ?',
          a: 'Candidate VIP pins your profile to the top of the employer Talent Pool with a verified badge. Employer VIP prioritizes your company and job postings on the Home page and Jobs board.',
        },
      ];

  return (
    <footer className="bg-[#EFECE5] dark:bg-[#111110] text-slate-600 dark:text-slate-400 pt-16 pb-10 border-t border-slate-200 dark:border-slate-800/80 mt-20 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-4">
          <Logo />
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
            {isVi
              ? 'Nền tảng tuyển dụng đa ngành và định hướng nghề nghiệp — tạo CV chuẩn ATS, đối chiếu kỹ năng CV với mô tả công việc và vận hành quy trình tuyển dụng 5 vòng.'
              : 'Cross-industry recruitment and career platform for ATS resume building, explainable CV–JD skill matching, and structured 5-stage hiring.'}
          </p>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-4">{c.title}</p>
            <ul className="space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100 transition-colors duration-150"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 pt-6 border-t border-slate-200 dark:border-slate-800/80 text-xs flex flex-col sm:flex-row gap-4 justify-between items-center text-slate-500 dark:text-slate-400">
        <span>© {new Date().getFullYear()} TalentBridge</span>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            data-testid="footer-help-btn"
            onClick={() => setHelpOpen(true)}
            className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 font-medium transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{isVi ? 'Hướng dẫn & Câu hỏi thường gặp' : 'Help & FAQ'}</span>
          </button>
          <LanguageSwitch />
          <span>
            {isVi ? 'Tuyển dụng minh bạch và định hướng nghề nghiệp' : 'Transparent hiring and career clarity'}
          </span>
        </div>
      </div>

      {helpOpen && (
        <Modal
          title={isVi ? 'Hướng dẫn nhanh & Câu hỏi thường gặp' : 'Quick Guide & Frequently Asked Questions'}
          onClose={() => setHelpOpen(false)}
          wide
          testId="help-faq-modal"
        >
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800 -my-2">
            {faqs.map((item, idx) => (
              <div key={item.q} className="py-4 first:pt-2 last:pb-2 flex items-start gap-3.5">
                <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400 pt-0.5 shrink-0 tabular-nums">
                  0{idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.q}</p>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.a}</p>
                </div>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </footer>
  );
};
