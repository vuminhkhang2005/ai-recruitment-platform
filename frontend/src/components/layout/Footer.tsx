import React from 'react';
import { Link } from 'react-router-dom';
import { Logo, LanguageSwitch } from './Navbar';
import { useLanguage } from '../../i18n/LanguageContext';

export const Footer: React.FC = () => {
  const { language } = useLanguage();
  const isVi = language === 'vi';

  const columns = [
    {
      title: isVi ? 'Ứng viên' : 'Candidates',
      links: [
        { to: '/jobs', label: isVi ? 'Tìm việc làm & Gợi ý AI' : 'Find Jobs & AI Matches' },
        { to: '/companies', label: isVi ? 'Danh sách doanh nghiệp' : 'Partner Companies' },
        { to: '/cv-builder', label: isVi ? 'Tạo & Chỉnh sửa CV Online' : 'Online CV Builder' },
        { to: '/tools', label: isVi ? 'Công cụ tính lương & lộ trình' : 'Salary & Career Tools' },
        { to: '/pricing', label: isVi ? 'Nâng cấp Ứng viên VIP' : 'Candidate VIP Plan' },
      ],
    },
    {
      title: isVi ? 'Nhà tuyển dụng' : 'Employers',
      links: [
        { to: '/employers', label: isVi ? 'Giải pháp tuyển dụng AI' : 'AI Hiring Solutions' },
        { to: '/pricing', label: isVi ? 'Gói Doanh nghiệp VIP Partner' : 'Employer VIP Partner Plan' },
        { to: '/register?role=recruiter', label: isVi ? 'Đăng ký tài khoản HR' : 'Employer Registration' },
        { to: '/employer/talent-pool', label: isVi ? 'Săn ứng viên (Talent Pool)' : 'Talent Pool Sourcing' },
        { to: '/employer/analytics', label: isVi ? 'Thống kê & Phễu ATS' : 'Recruitment Analytics' },
      ],
    },
    {
      title: isVi ? 'Quản trị & Hệ thống AI' : 'Governance & AI Engine',
      links: [
        { to: '/admin', label: isVi ? 'Bảng điều khiển Admin & AI' : 'Admin & AI Telemetry' },
        { to: '/admin/users', label: isVi ? 'Quản lý Người dùng & RBAC' : 'User & RBAC Governance' },
        { to: '/admin/moderation', label: isVi ? 'Kiểm duyệt Công ty & Việc làm' : 'Company & Job Moderation' },
        { to: '/admin/reviews', label: isVi ? 'Kiểm duyệt Đánh giá công ty' : 'Company Review Moderation' },
        { to: '/admin/skills', label: isVi ? 'Từ điển Kỹ năng Chuẩn AI' : 'Master Skill Taxonomy' },
        { to: '/admin/audit-logs', label: isVi ? 'Nhật ký Truy vết (Audit Trail)' : 'System Audit Logs' },
      ],
    },
  ];

  return (
    <footer className="relative bg-slate-950 text-slate-400 pt-16 pb-10 border-t border-slate-800/80 mt-20">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/45 to-transparent pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-4">
          <Logo darkSurface />
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
            {isVi
              ? 'Nền tảng tuyển dụng và định hướng nghề nghiệp thông minh tích hợp AI Matching, tạo CV chuẩn ATS và hệ thống quản trị nhân tài toàn diện.'
              : 'Intelligent career and recruitment platform powered by real-time AI skill matching, ATS resume studio, and end-to-end talent governance.'}
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{isVi ? 'Hệ thống AI Matching đang hoạt động' : 'Hybrid AI Matching Online'}</span>
          </div>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-200 mb-4">{c.title}</p>
            <ul className="space-y-2.5 text-[13.5px]">
              {c.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-slate-400 hover:text-emerald-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 pt-6 border-t border-slate-800/80 text-xs flex flex-col sm:flex-row gap-4 justify-between items-center text-slate-500">
        <span>© {new Date().getFullYear()} TalentBridge AI Recruitment Platform. All rights reserved.</span>
        <div className="flex items-center gap-4">
          <LanguageSwitch />
          <span className="font-medium text-emerald-400/90">
            {isVi ? 'Kết nối nhân tài và doanh nghiệp bằng trí tuệ nhân tạo' : 'Connecting Talent & Enterprises with AI Intelligence'}
          </span>
        </div>
      </div>
    </footer>
  );
};
