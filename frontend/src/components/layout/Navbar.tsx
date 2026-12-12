import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  ChevronDown,
  Crown,
  FileCheck2,
  FilePlus2,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  MessageSquareText,
  Moon,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { messageApi } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { useRealtime } from '../../realtime/RealtimeContext';
import { NotificationBell } from './NotificationBell';

interface NavItem {
  to: string;
  label: string;
  shortLabel?: string;
  desc?: string;
  icon: React.ElementType;
  end?: boolean;
}

/** Original TalentBridge brand mark: gradient tile + wordmark (optionally hidden on smaller viewports). */
export const Logo: React.FC<{ to?: string; iconOnly?: boolean; darkSurface?: boolean }> = ({
  to = '/',
  iconOnly = false,
  darkSurface = false,
}) => {
  const { language } = useLanguage();
  const homeLabel = language === 'vi' ? 'TalentBridge - Trang chủ' : 'TalentBridge - Home';
  return (
    <Link
      to={to}
      className="flex items-center gap-2.5 shrink-0 group relative"
      aria-label={homeLabel}
      title={homeLabel}
    >
      <span className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-[0_4px_12px_-3px_rgba(5,150,105,0.45)] ring-1 ring-emerald-400/30 group-hover:scale-[1.04] transition-transform duration-200 shrink-0">
        <Briefcase className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
      </span>
      <span className={`${iconOnly ? 'hidden xl:inline-flex' : 'inline-flex'} items-center gap-1`}>
        <span
          className={`text-[17px] sm:text-[18px] font-extrabold tracking-[-0.025em] whitespace-nowrap ${
            darkSurface ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
        >
          Talent<span className="text-emerald-600 dark:text-emerald-400">Bridge</span>
        </span>
      </span>
    </Link>
  );
};

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] rounded-xl transition-all whitespace-nowrap shrink-0 ${
    isActive
      ? 'font-semibold bg-emerald-50/95 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/20 dark:ring-emerald-400/25'
      : 'font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
  }`;

const ThemeSwitch: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { language } = useLanguage();
  const lightLabel = language === 'vi' ? 'Giao diện sáng' : 'Light mode';
  const darkLabel = language === 'vi' ? 'Giao diện tối' : 'Dark mode';
  const btn = 'p-1.5 rounded-lg transition-all flex items-center justify-center cursor-pointer';
  return (
    <div className="bg-slate-100/80 dark:bg-slate-800/80 p-0.5 rounded-xl flex items-center border border-slate-200/70 dark:border-slate-700/80">
      <button
        type="button"
        onClick={() => setTheme('light')}
        className={`${btn} ${theme === 'light' ? 'bg-white text-amber-500 shadow-soft-xs' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
        title={lightLabel}
        aria-label={lightLabel}
        aria-pressed={theme === 'light'}
      >
        <Sun className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        className={`${btn} ${theme === 'dark' ? 'bg-slate-700 text-amber-300 shadow-soft-xs' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
        title={darkLabel}
        aria-label={darkLabel}
        aria-pressed={theme === 'dark'}
      >
        <Moon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export const LanguageSwitch: React.FC<{ compact?: boolean }> = () => {
  const { language, setLanguage } = useLanguage();
  return (
    <div
      className="bg-slate-100/80 dark:bg-slate-800/80 p-0.5 rounded-xl inline-flex items-center border border-slate-200/70 dark:border-slate-700/80"
      data-testid="language-switcher"
      aria-label="Chuyển đổi ngôn ngữ / Switch Language"
    >
      <button
        type="button"
        onClick={() => setLanguage('vi')}
        className={`px-2 py-1 rounded-lg text-[11px] font-bold tracking-wide transition-all cursor-pointer flex items-center justify-center ${
          language === 'vi'
            ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-soft-xs'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
        }`}
        title="Tiếng Việt (VI)"
        aria-label="Tiếng Việt"
        aria-pressed={language === 'vi'}
      >
        VI
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`px-2 py-1 rounded-lg text-[11px] font-bold tracking-wide transition-all cursor-pointer flex items-center justify-center ${
          language === 'en'
            ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-soft-xs'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
        }`}
        title="English (EN)"
        aria-label="English"
        aria-pressed={language === 'en'}
      >
        EN
      </button>
    </div>
  );
};

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isRecruiter, isAdmin, logout } = useAuth();
  const { language } = useLanguage();
  const { subscribeToUserMessages } = useRealtime();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreNavOpen, setMoreNavOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const moreNavRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setMoreNavOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen && !moreNavOpen) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (moreNavRef.current && !moreNavRef.current.contains(e.target as Node)) setMoreNavOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen, moreNavOpen]);

  const [unreadMsgCount, setUnreadMsgCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    let active = true;
    const fetchUnread = () => {
      messageApi
        .unreadCount()
        .then((res) => {
          if (active) setUnreadMsgCount(res.unreadCount);
        })
        .catch(() => {});
    };
    fetchUnread();
    const unsubWs = subscribeToUserMessages(
      () => fetchUnread(),
      () => fetchUnread()
    );
    window.addEventListener('messages-unread-changed', fetchUnread);
    const interval = setInterval(fetchUnread, 30_000);
    return () => {
      active = false;
      unsubWs();
      window.removeEventListener('messages-unread-changed', fetchUnread);
      clearInterval(interval);
    };
  }, [isAuthenticated, subscribeToUserMessages]);

  const primaryLinks: NavItem[] = isAdmin
    ? [
        { to: '/admin', label: language === 'vi' ? 'Tổng quan' : 'Overview', icon: BarChart3, end: true },
        { to: '/admin/users', label: language === 'vi' ? 'Người dùng' : 'Users', icon: Users },
        { to: '/admin/moderation', label: language === 'vi' ? 'Kiểm duyệt' : 'Moderation', icon: ShieldCheck },
        { to: '/admin/reviews', label: language === 'vi' ? 'Đánh giá' : 'Reviews', icon: MessageSquareText },
      ]
    : isRecruiter
    ? [
        { to: '/employer', label: language === 'vi' ? 'Tin tuyển dụng' : 'Jobs', icon: LayoutGrid, end: true },
        { to: '/employer/applicants', label: language === 'vi' ? 'Ứng viên' : 'Applicants', icon: Users },
        { to: '/employer/talent-pool', label: language === 'vi' ? 'Săn nhân tài' : 'Talent Pool', icon: Sparkles },
        { to: '/pricing', label: language === 'vi' ? 'Gói VIP' : 'VIP Plan', icon: Crown },
      ]
    : [
        { to: '/jobs', label: language === 'vi' ? 'Việc làm' : 'Jobs', icon: Search },
        { to: '/companies', label: language === 'vi' ? 'Công ty' : 'Companies', icon: Building2 },
        { to: '/cv-builder', label: language === 'vi' ? 'Tạo CV' : 'CV Builder', icon: FilePlus2 },
        { to: '/pricing', label: language === 'vi' ? 'Gói VIP' : 'VIP Plan', icon: Crown },
        { to: '/tools', label: language === 'vi' ? 'Công cụ' : 'Tools', icon: Wrench },
      ];

  const dropdownLinks: NavItem[] = isAdmin
    ? [
        {
          to: '/admin/skills',
          label: language === 'vi' ? 'Từ điển Kỹ năng AI' : 'AI Skill Taxonomy',
          shortLabel: language === 'vi' ? 'Kỹ năng AI' : 'AI Skills',
          desc: language === 'vi' ? 'Chuẩn hóa danh mục kỹ năng cho AI Matching & ATS' : 'Manage canonical skills for AI Matching & ATS',
          icon: Sparkles,
        },
        {
          to: '/admin/audit-logs',
          label: language === 'vi' ? 'Nhật ký Audit & Email' : 'Audit & Email Logs',
          shortLabel: language === 'vi' ? 'Nhật ký' : 'Audit Logs',
          desc: language === 'vi' ? 'Truy vết thao tác quản trị và nhật ký email hệ thống' : 'Track administrative actions and email delivery logs',
          icon: FileCheck2,
        },
      ]
    : isRecruiter
    ? [
        {
          to: '/employer/interviews',
          label: language === 'vi' ? 'Lịch phỏng vấn' : 'Interview Schedule',
          shortLabel: language === 'vi' ? 'Lịch hẹn' : 'Interviews',
          desc: language === 'vi' ? 'Quản lý lịch hẹn & hội đồng chấm điểm' : 'Manage interview rounds & panels',
          icon: Calendar,
        },
        {
          to: '/employer/analytics',
          label: language === 'vi' ? 'Thống kê & Phễu tuyển' : 'Analytics & Funnel',
          shortLabel: language === 'vi' ? 'Thống kê' : 'Analytics',
          desc: language === 'vi' ? 'Báo cáo hiệu quả tuyển dụng & ATS' : 'Hiring funnel & conversion metrics',
          icon: BarChart3,
        },
        {
          to: '/employer/team',
          label: language === 'vi' ? 'Đội ngũ tuyển dụng' : 'Hiring Team',
          shortLabel: language === 'vi' ? 'Đội ngũ' : 'Team',
          desc: language === 'vi' ? 'Phân quyền HR, Admin & Interviewer' : 'Collaborators & role permissions',
          icon: ShieldCheck,
        },
        {
          to: '/employer/company',
          label: language === 'vi' ? 'Hồ sơ công ty' : 'Company Profile',
          shortLabel: language === 'vi' ? 'Công ty' : 'Company',
          desc: language === 'vi' ? 'Thông tin thương hiệu nhà tuyển dụng' : 'Employer brand & company details',
          icon: Building2,
        },
      ]
    : [];

  const links: NavItem[] = [...primaryLinks, ...dropdownLinks];
  const activeDropdownItem = dropdownLinks.find((d) => location.pathname.startsWith(d.to));
  const dropdownTriggerLabel = isAdmin
    ? language === 'vi'
      ? 'Hệ thống'
      : 'System'
    : language === 'vi'
    ? 'Quản lý'
    : 'Manage';

  const accountLinks: NavItem[] = isAdmin
    ? [
        { to: '/admin', label: language === 'vi' ? 'Bảng điều khiển Admin' : 'Admin Dashboard', icon: BarChart3 },
        { to: '/admin/users', label: language === 'vi' ? 'Quản lý Người dùng & RBAC' : 'Users & RBAC', icon: Users },
        { to: '/admin/moderation', label: language === 'vi' ? 'Kiểm duyệt Công ty & Tin đăng' : 'Moderation Center', icon: ShieldCheck },
        { to: '/admin/reviews', label: language === 'vi' ? 'Kiểm duyệt Đánh giá công ty' : 'Company Reviews', icon: MessageSquareText },
        { to: '/admin/skills', label: language === 'vi' ? 'Từ điển Kỹ năng AI' : 'Skill Taxonomy', icon: Sparkles },
        { to: '/admin/audit-logs', label: language === 'vi' ? 'Nhật ký Audit & Email' : 'Audit & Email Logs', icon: FileCheck2 },
        { to: '/profile', label: language === 'vi' ? 'Tài khoản cá nhân' : 'My Account', icon: User },
      ]
    : isRecruiter
    ? [
        { to: '/profile', label: language === 'vi' ? 'Tài khoản' : 'Account', icon: User },
        { to: '/employer/company', label: language === 'vi' ? 'Hồ sơ công ty' : 'Company Profile', icon: Building2 },
        { to: '/employer', label: language === 'vi' ? 'Quản lý tin tuyển dụng' : 'Manage Jobs', icon: LayoutGrid },
        { to: '/employer/talent-pool', label: language === 'vi' ? 'Săn nhân tài (Talent Pool)' : 'Talent Pool Sourcing', icon: Sparkles },
        { to: '/employer/analytics', label: language === 'vi' ? 'Thống kê & Phễu tuyển' : 'Analytics & Funnel', icon: BarChart3 },
        { to: '/employer/team', label: language === 'vi' ? 'Đội ngũ tuyển dụng' : 'Hiring Team', icon: ShieldCheck },
        { to: '/employer/interviews', label: language === 'vi' ? 'Lịch phỏng vấn' : 'Interviews', icon: Calendar },
        { to: '/pricing', label: language === 'vi' ? 'Gói Doanh nghiệp VIP' : 'Employer VIP Plan', icon: Crown },
        { to: '/messages', label: language === 'vi' ? 'Tin nhắn' : 'Messages', icon: MessageSquare },
      ]
    : [
        { to: '/profile', label: language === 'vi' ? 'Hồ sơ & CV' : 'Profile & CV', icon: User },
        { to: '/cv-builder', label: language === 'vi' ? 'Tạo & Sửa CV Online' : 'Online CV Builder', icon: FilePlus2 },
        { to: '/pricing', label: language === 'vi' ? 'Nâng cấp Ứng viên VIP' : 'Candidate VIP Plan', icon: Crown },
        { to: '/applications', label: language === 'vi' ? 'Việc đã ứng tuyển' : 'My Applications', icon: FileCheck2 },
        { to: '/saved-jobs', label: language === 'vi' ? 'Việc đã lưu' : 'Saved Jobs', icon: Bookmark },
        { to: '/messages', label: language === 'vi' ? 'Tin nhắn' : 'Messages', icon: MessageSquare },
      ];

  const onLogout = async () => {
    await logout();
    navigate('/');
  };

  const loginHref = `/login?next=${encodeURIComponent(location.pathname + location.search)}`;
  const roleLabel = isAdmin
    ? (language === 'vi' ? 'Quản trị viên' : 'System Admin')
    : isRecruiter
    ? (language === 'vi' ? 'Nhà tuyển dụng' : 'Recruiter')
    : (language === 'vi' ? 'Ứng viên' : 'Candidate');

  return (
    <header className="sticky top-0 z-40 glass-nav transition-colors duration-300">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-[66px] flex items-center justify-between gap-2 sm:gap-3">
        <Logo to={isAdmin ? '/admin' : isRecruiter ? '/employer' : '/'} iconOnly={isAdmin || isRecruiter} />

        <nav
          className={`${isAdmin || isRecruiter ? 'hidden lg:flex' : 'hidden md:flex'} items-center gap-0.5 xl:gap-1 shrink-0`}
          aria-label={language === 'vi' ? 'Điều hướng chính' : 'Primary navigation'}
        >
          {primaryLinks.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>
              <l.icon className="w-4 h-4 shrink-0" />
              {l.label}
            </NavLink>
          ))}

          {/* Functional Dropdown Menu for Admin & Recruiter */}
          {dropdownLinks.length > 0 && (
            <div className="relative" ref={moreNavRef}>
              <button
                type="button"
                onClick={() => setMoreNavOpen((v) => !v)}
                aria-expanded={moreNavOpen}
                data-testid="navbar-more-dropdown"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                  activeDropdownItem || moreNavOpen
                    ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/50 shadow-soft-xs'
                    : 'text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                }`}
              >
                {activeDropdownItem ? (
                  <activeDropdownItem.icon className="w-4 h-4 shrink-0" />
                ) : (
                  <Wrench className="w-4 h-4 shrink-0" />
                )}
                <span>{activeDropdownItem ? (activeDropdownItem.shortLabel ?? activeDropdownItem.label) : dropdownTriggerLabel}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    moreNavOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moreNavOpen && (
                <div
                  role="menu"
                  className="absolute left-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-soft-xl border border-slate-200 dark:border-slate-800 p-2 z-50 space-y-1"
                >
                  {dropdownLinks.map((item) => {
                    const isItemActive = location.pathname.startsWith(item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        role="menuitem"
                        className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                          isItemActive
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                            isItemActive
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          <item.icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {item.label}
                          </p>
                          {item.desc && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              {item.desc}
                            </p>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {isRecruiter && (
            <NavLink
              to="/employer/jobs/new"
              className="ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-bold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-soft-xs transition-all whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              {language === 'vi' ? 'Đăng tin' : 'Post Job'}
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          <LanguageSwitch compact={isRecruiter || isAdmin} />
          <div className="hidden sm:block">
            <ThemeSwitch />
          </div>
          {!isAuthenticated ? (
            <>
              <span className="hidden sm:block w-px h-5 bg-slate-200 dark:bg-slate-800 mx-0.5" />
              <Link
                to={loginHref}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-xl text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors"
              >
                {language === 'vi' ? 'Đăng nhập' : 'Sign In'}
              </Link>
              <Link
                to="/register"
                className="hidden xl:inline-flex px-3 py-1.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
              >
                {language === 'vi' ? 'Đăng ký' : 'Sign Up'}
              </Link>
              <Link
                to="/employers"
                className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[13.5px] font-semibold shadow-[0_4px_12px_-3px_rgba(5,150,105,0.4)] hover:shadow-[0_6px_16px_-3px_rgba(5,150,105,0.5)] transition-all whitespace-nowrap"
              >
                {language === 'vi' ? 'Nhà tuyển dụng' : 'Employers'}
              </Link>
            </>
          ) : (
            <>
              {!isAdmin && (
                <Link
                  to="/messages"
                  className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label={language === 'vi' ? 'Tin nhắn' : 'Messages'}
                  title={language === 'vi' ? 'Tin nhắn' : 'Messages'}
                  data-testid="navbar-messages"
                >
                  <MessageSquare className="w-5 h-5" />
                  {unreadMsgCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900 shadow-soft-xs">
                      {unreadMsgCount > 99 ? '99+' : unreadMsgCount}
                    </span>
                  )}
                </Link>
              )}
              <NotificationBell />
              <div className="relative hidden md:block shrink-0" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 p-1 pr-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700 transition-all shadow-soft-xs cursor-pointer"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  data-testid="account-menu"
                >
                  <span className="relative shrink-0">
                    <Avatar name={user!.fullName} url={user!.avatarUrl} />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full ring-1 ring-white dark:ring-slate-900" />
                  </span>
                  <span className="text-left hidden lg:block">
                    <span className="block text-xs font-bold text-slate-800 dark:text-slate-100 max-w-[110px] xl:max-w-[135px] truncate leading-tight">
                      {user!.fullName}
                    </span>
                    <span className="block text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 leading-none mt-0.5">
                      {roleLabel}
                    </span>
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-soft-xl border border-slate-200 dark:border-slate-800 py-2 z-50 divide-y divide-slate-100 dark:divide-slate-800"
                  >
                    <div className="px-4 py-2.5 flex items-center gap-3">
                      <Avatar name={user!.fullName} url={user!.avatarUrl} size="w-10 h-10" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user!.fullName}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user!.email}</p>
                        <span className="inline-block mt-1 text-[9px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                          {roleLabel}
                        </span>
                      </div>
                    </div>
                    <div className="py-1">
                      {accountLinks.map((l) => (
                        <Link
                          key={l.to}
                          to={l.to}
                          role="menuitem"
                          className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center gap-2.5 transition-colors"
                        >
                          <l.icon className="w-4 h-4 text-emerald-500" />
                          {l.label}
                        </Link>
                      ))}
                    </div>
                    <div className="pt-1">
                      <button
                        onClick={onLogout}
                        role="menuitem"
                        className="w-full px-4 py-2 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2.5 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        {language === 'vi' ? 'Đăng xuất' : 'Sign Out'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
          <button
            className={`${isAdmin ? 'lg:hidden' : 'md:hidden'} p-2 text-slate-700 dark:text-slate-200 hover:text-emerald-600 rounded-xl`}
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={
              mobileOpen
                ? language === 'vi'
                  ? 'Đóng menu'
                  : 'Close menu'
                : language === 'vi'
                ? 'Mở menu'
                : 'Open menu'
            }
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className={`${isAdmin ? 'lg:hidden' : 'md:hidden'} border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-5 space-y-3 shadow-soft-xl`}>
          {isAuthenticated && user && (
            <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
              <Avatar name={user.fullName} url={user.avatarUrl} size="w-10 h-10" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.fullName}</p>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">{roleLabel}</p>
              </div>
            </div>
          )}
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={(s) => `flex ${linkCls(s)}`}>
                <l.icon className="w-4 h-4" />
                {l.label}
              </NavLink>
            ))}
          </div>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
            {isAuthenticated ? (
              <>
                {accountLinks
                  .filter((l) => !links.some((navItem) => navItem.to === l.to))
                  .map((l) => (
                    <Link
                      key={l.to}
                      to={l.to}
                      className="flex items-center gap-2 px-2.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <l.icon className="w-4 h-4 text-emerald-500" />
                      {l.label}
                    </Link>
                  ))}
                <button
                  onClick={onLogout}
                  className="w-full mt-2 py-2.5 px-4 text-sm font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  {language === 'vi' ? 'Đăng xuất' : 'Sign Out'}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to={loginHref}
                  className="py-2.5 text-center text-sm font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300/90 dark:border-emerald-700/80 rounded-xl"
                >
                  {language === 'vi' ? 'Đăng nhập' : 'Sign In'}
                </Link>
                <Link
                  to="/register"
                  className="py-2.5 text-center text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl"
                >
                  {language === 'vi' ? 'Đăng ký' : 'Sign Up'}
                </Link>
                <Link
                  to="/employers"
                  className="col-span-2 py-2 text-center text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600"
                >
                  {language === 'vi' ? 'Dành cho nhà tuyển dụng' : 'For Employers'}
                </Link>
              </div>
            )}
          </div>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {language === 'vi' ? 'Ngôn ngữ & Giao diện' : 'Language & Theme'}
            </span>
            <div className="flex items-center gap-2">
              <LanguageSwitch />
              <ThemeSwitch />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export const Avatar: React.FC<{ name: string; url?: string | null; size?: string }> = ({ name, url, size = 'w-8 h-8' }) => {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const initials =
    (name || 'U')
      .replace(/\([^)]*\)/g, '')
      .split(/\s+/)
      .map((w) => w.replace(/^[^a-zA-ZÀ-ỹ0-9]+/, ''))
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'U';

  const broken = Boolean(url && brokenUrl === url);
  const loaded = Boolean(url && loadedUrl === url);
  const showRemoteImg = Boolean(
    url &&
      !url.includes('ui-avatars.com') &&
      !url.includes('media.licdn.com') &&
      !broken
  );

  return (
    <span
      className={`relative ${size} ${size.includes('text-') ? '' : 'text-xs'} rounded-lg bg-emerald-600/80 dark:bg-emerald-500/25 text-white dark:text-emerald-200 font-bold inline-flex items-center justify-center ring-1 ring-emerald-500/30 dark:ring-emerald-400/30 shrink-0 overflow-hidden select-none`}
    >
      <span>{initials}</span>
      {showRemoteImg && (
        <img
          src={url!}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setLoadedUrl(url!)}
          onError={() => setBrokenUrl(url!)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </span>
  );
};
