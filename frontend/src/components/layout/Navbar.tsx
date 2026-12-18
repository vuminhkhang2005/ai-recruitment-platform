import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  Building2,
  Calendar,
  ChevronDown,
  Compass,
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
  Sun,
  Tags,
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
  testId?: string;
}

/** Flat architectural bridge mark + plain wordmark (no gradient tile, no glow). */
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
      className="flex items-center gap-2 shrink-0 group relative"
      aria-label={homeLabel}
      title={homeLabel}
    >
      <span
        className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
          darkSurface
            ? 'bg-[#F2EFE9] text-[#151513]'
            : 'bg-emerald-600 dark:bg-[#F2EFE9] text-white dark:text-[#151513]'
        }`}
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 18V11a8 8 0 0 1 16 0v7" />
          <path d="M2 18h20" />
          <path d="M8.5 18v-4.5a3.5 3.5 0 0 1 7 0V18" />
        </svg>
      </span>
      <span className={`${iconOnly ? 'hidden sm:inline-flex lg:hidden xl:inline-flex' : 'inline-flex'} items-center`}>
        <span
          className={`text-[16px] font-semibold tracking-[-0.015em] whitespace-nowrap ${
            darkSurface ? 'text-[#F2EFE9]' : 'text-slate-900 dark:text-slate-50'
          }`}
        >
          TalentBridge
        </span>
      </span>
    </Link>
  );
};

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-1.5 h-9 px-2 xl:px-2.5 text-[13.5px] rounded-lg transition-[background-color,color,box-shadow] duration-150 whitespace-nowrap shrink-0 ${
    isActive
      ? 'font-medium bg-white dark:bg-slate-800 text-slate-950 dark:text-slate-50 ring-1 ring-slate-200/90 dark:ring-slate-700/80 shadow-soft-xs'
      : 'font-normal text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100 hover:bg-white/60 dark:hover:bg-slate-800/60'
  }`;

export const ThemeSwitch: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { language } = useLanguage();
  const lightLabel = language === 'vi' ? 'Giao diện sáng' : 'Light mode';
  const darkLabel = language === 'vi' ? 'Giao diện tối' : 'Dark mode';
  const btn = 'relative z-10 w-7 h-7 rounded-md transition-colors duration-300 flex items-center justify-center cursor-pointer';
  const pickTheme = (next: 'light' | 'dark', e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTheme(next, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };
  return (
    <div className="relative bg-slate-100 dark:bg-slate-800/90 p-0.5 rounded-lg flex items-center border border-slate-200 dark:border-slate-700/80">
      <span
        aria-hidden="true"
        className={`theme-switch-thumb pointer-events-none absolute top-0.5 left-0.5 w-7 h-7 rounded-md bg-white dark:bg-slate-700 shadow-soft-xs transition-[transform,background-color] duration-500 ease-unslop ${
          theme === 'dark' ? 'translate-x-7' : 'translate-x-0'
        }`}
      />
      <button
        type="button"
        onClick={(e) => pickTheme('light', e)}
        className={`${btn} ${
          theme === 'light'
            ? 'text-amber-600'
            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        }`}
        title={lightLabel}
        aria-label={lightLabel}
        aria-pressed={theme === 'light'}
      >
        <Sun
          className={`w-3.5 h-3.5 stroke-[1.75] transition-transform duration-700 ease-unslop ${
            theme === 'light' ? 'rotate-0 scale-100' : '-rotate-45 scale-90'
          }`}
        />
      </button>
      <button
        type="button"
        onClick={(e) => pickTheme('dark', e)}
        className={`${btn} ${
          theme === 'dark'
            ? 'text-[#F2EFE9]'
            : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        }`}
        title={darkLabel}
        aria-label={darkLabel}
        aria-pressed={theme === 'dark'}
      >
        <Moon
          className={`w-3.5 h-3.5 stroke-[1.75] transition-transform duration-700 ease-unslop ${
            theme === 'dark' ? 'rotate-0 scale-100' : 'rotate-12 scale-90'
          }`}
        />
      </button>
    </div>
  );
};

export const LanguageSwitch: React.FC<{ compact?: boolean }> = () => {
  const { language, setLanguage } = useLanguage();
  return (
    <div
      className="bg-slate-100 dark:bg-slate-800/90 p-0.5 rounded-lg inline-flex items-center border border-slate-200 dark:border-slate-700/80"
      data-testid="language-switcher"
      aria-label="Chuyển đổi ngôn ngữ / Switch Language"
    >
      <button
        type="button"
        onClick={() => setLanguage('vi')}
        className={`h-7 px-2 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer flex items-center justify-center ${
          language === 'vi'
            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-soft-xs'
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
        className={`h-7 px-2 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer flex items-center justify-center ${
          language === 'en'
            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-soft-xs'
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
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const moreNavRef = useRef<HTMLDivElement>(null);
  const isHomeHero = location.pathname === '/';

  useEffect(() => {
    setMenuOpen(false);
    setMoreNavOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isHomeHero) {
      setScrolled(true);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHomeHero]);

  useEffect(() => {
    if (!menuOpen && !moreNavOpen && !mobileOpen) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (moreNavRef.current && !moreNavRef.current.contains(e.target as Node)) setMoreNavOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMoreNavOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, moreNavOpen, mobileOpen]);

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
        { to: '/admin', label: language === 'vi' ? 'Tổng quan' : 'Overview', icon: BarChart3, end: true, testId: 'admin-tab-overview' },
        { to: '/admin/users', label: language === 'vi' ? 'Người dùng' : 'Users', icon: Users, testId: 'admin-tab-users' },
        { to: '/admin/moderation', label: language === 'vi' ? 'Kiểm duyệt' : 'Moderation', icon: ShieldCheck, testId: 'admin-tab-moderation' },
        { to: '/admin/reviews', label: language === 'vi' ? 'Đánh giá' : 'Reviews', icon: MessageSquareText, testId: 'admin-tab-reviews' },
        { to: '/admin/skills', label: language === 'vi' ? 'Kỹ năng AI' : 'AI Skills', icon: Tags, testId: 'admin-tab-skills' },
        { to: '/admin/audit-logs', label: language === 'vi' ? 'Nhật ký' : 'Audit Logs', icon: FileCheck2, testId: 'admin-tab-audit' },
      ]
    : isRecruiter
    ? [
        { to: '/employer', label: language === 'vi' ? 'Tin tuyển dụng' : 'Jobs', icon: LayoutGrid, end: true },
        { to: '/employer/applicants', label: language === 'vi' ? 'Ứng viên' : 'Applicants', icon: Users },
        { to: '/employer/talent-pool', label: language === 'vi' ? 'Kho ứng viên' : 'Talent Pool', icon: Compass },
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
    ? []
    : isRecruiter
    ? [
        {
          to: '/employer/interviews',
          label: language === 'vi' ? 'Lịch phỏng vấn' : 'Interview schedule',
          shortLabel: language === 'vi' ? 'Lịch hẹn' : 'Interviews',
          desc: language === 'vi' ? 'Quản lý lịch hẹn và hội đồng chấm điểm' : 'Manage interview rounds and panels',
          icon: Calendar,
        },
        {
          to: '/employer/analytics',
          label: language === 'vi' ? 'Thống kê tuyển dụng' : 'Analytics & funnel',
          shortLabel: language === 'vi' ? 'Thống kê' : 'Analytics',
          desc: language === 'vi' ? 'Báo cáo hiệu quả tin đăng và phễu ATS' : 'Hiring funnel and conversion metrics',
          icon: BarChart3,
        },
        {
          to: '/employer/team',
          label: language === 'vi' ? 'Đội ngũ tuyển dụng' : 'Hiring team',
          shortLabel: language === 'vi' ? 'Đội ngũ' : 'Team',
          desc: language === 'vi' ? 'Phân quyền Admin, Recruiter và Interviewer' : 'Collaborators and role permissions',
          icon: ShieldCheck,
        },
        {
          to: '/employer/company',
          label: language === 'vi' ? 'Hồ sơ công ty' : 'Company profile',
          shortLabel: language === 'vi' ? 'Công ty' : 'Company',
          desc: language === 'vi' ? 'Thông tin doanh nghiệp và thương hiệu' : 'Employer profile and branding',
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
        { to: '/admin', label: language === 'vi' ? 'Tổng quan quản trị' : 'Admin dashboard', icon: BarChart3 },
        { to: '/admin/users', label: language === 'vi' ? 'Người dùng & phân quyền' : 'Users & RBAC', icon: Users },
        { to: '/admin/moderation', label: language === 'vi' ? 'Kiểm duyệt công ty & tin' : 'Moderation center', icon: ShieldCheck },
        { to: '/admin/reviews', label: language === 'vi' ? 'Kiểm duyệt đánh giá' : 'Company reviews', icon: MessageSquareText },
        { to: '/admin/skills', label: language === 'vi' ? 'Từ điển kỹ năng' : 'Skill taxonomy', icon: Tags },
        { to: '/admin/audit-logs', label: language === 'vi' ? 'Nhật ký hệ thống' : 'Audit & email logs', icon: FileCheck2 },
        { to: '/profile', label: language === 'vi' ? 'Tài khoản cá nhân' : 'My account', icon: User },
      ]
    : isRecruiter
    ? [
        { to: '/profile', label: language === 'vi' ? 'Tài khoản' : 'Account', icon: User },
        { to: '/employer/company', label: language === 'vi' ? 'Hồ sơ công ty' : 'Company profile', icon: Building2 },
        { to: '/employer', label: language === 'vi' ? 'Quản lý tin tuyển dụng' : 'Manage jobs', icon: LayoutGrid },
        { to: '/employer/talent-pool', label: language === 'vi' ? 'Kho ứng viên' : 'Talent pool', icon: Compass },
        { to: '/employer/analytics', label: language === 'vi' ? 'Thống kê & phễu tuyển' : 'Analytics & funnel', icon: BarChart3 },
        { to: '/employer/team', label: language === 'vi' ? 'Đội ngũ tuyển dụng' : 'Hiring team', icon: ShieldCheck },
        { to: '/employer/interviews', label: language === 'vi' ? 'Lịch phỏng vấn' : 'Interviews', icon: Calendar },
        { to: '/pricing', label: language === 'vi' ? 'Gói Doanh nghiệp VIP' : 'Employer VIP plan', icon: Crown },
        { to: '/messages', label: language === 'vi' ? 'Tin nhắn' : 'Messages', icon: MessageSquare },
      ]
    : [
        { to: '/profile', label: language === 'vi' ? 'Hồ sơ & CV' : 'Profile & CV', icon: User },
        { to: '/cv-builder', label: language === 'vi' ? 'Tạo & sửa CV trực tuyến' : 'Online CV builder', icon: FilePlus2 },
        { to: '/pricing', label: language === 'vi' ? 'Gói Ứng viên VIP' : 'Candidate VIP plan', icon: Crown },
        { to: '/applications', label: language === 'vi' ? 'Việc đã ứng tuyển' : 'My applications', icon: FileCheck2 },
        { to: '/saved-jobs', label: language === 'vi' ? 'Việc đã lưu' : 'Saved jobs', icon: Bookmark },
        { to: '/messages', label: language === 'vi' ? 'Tin nhắn' : 'Messages', icon: MessageSquare },
      ];

  const onLogout = async () => {
    await logout();
    navigate('/');
  };

  const loginHref = `/login?next=${encodeURIComponent(location.pathname + location.search)}`;
  const roleLabel = isAdmin
    ? (language === 'vi' ? 'Quản trị viên' : 'System admin')
    : isRecruiter
    ? (language === 'vi' ? 'Nhà tuyển dụng' : 'Recruiter')
    : (language === 'vi' ? 'Ứng viên' : 'Candidate');

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,border-color,color] duration-500 ease-in-out ${
        isHomeHero && !scrolled && !mobileOpen ? 'glass-nav-hero' : 'glass-nav'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Logo to={isAdmin ? '/admin' : isRecruiter ? '/employer' : '/'} iconOnly={isAdmin || isRecruiter} />

        <nav
          className={`hidden lg:flex items-center ${isAdmin || isRecruiter ? 'gap-0.5 xl:gap-1' : 'gap-1'} shrink-0`}
          aria-label={language === 'vi' ? 'Điều hướng chính' : 'Primary navigation'}
        >
          {primaryLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              data-testid={l.testId}
              className={(state) => `${linkCls(state)} ${isAdmin ? '!px-2.5' : ''}`}
            >
              <l.icon className={`${isRecruiter ? 'hidden xl:block' : ''} w-4 h-4 stroke-[1.5] shrink-0`} />
              {l.label}
            </NavLink>
          ))}

          {dropdownLinks.length > 0 && (
            <div className="relative" ref={moreNavRef}>
              <button
                type="button"
                onClick={() => setMoreNavOpen((v) => !v)}
                aria-expanded={moreNavOpen}
                data-testid="navbar-more-dropdown"
                className={`inline-flex items-center gap-1.5 h-9 px-2 xl:px-2.5 text-[13.5px] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  activeDropdownItem || moreNavOpen
                    ? 'font-medium bg-slate-200/75 dark:bg-slate-800 text-slate-900 dark:text-slate-50'
                    : 'font-normal text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/40 dark:hover:bg-slate-800/60'
                }`}
              >
                {activeDropdownItem ? (
                  <activeDropdownItem.icon className="hidden xl:block w-4 h-4 stroke-[1.5] shrink-0" />
                ) : (
                  <Wrench className="hidden xl:block w-4 h-4 stroke-[1.5] shrink-0" />
                )}
                <span>{activeDropdownItem ? (activeDropdownItem.shortLabel ?? activeDropdownItem.label) : dropdownTriggerLabel}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 stroke-[1.5] transition-transform duration-150 ${
                    moreNavOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moreNavOpen && (
                <div
                  role="menu"
                  className="absolute left-0 mt-2 w-72 bg-white dark:bg-[#1C1B19] rounded-xl shadow-soft-lg border border-slate-200/90 dark:border-slate-800 p-1.5 z-50 space-y-0.5"
                >
                  {dropdownLinks.map((item) => {
                    const isItemActive = location.pathname.startsWith(item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        role="menuitem"
                        className={`flex items-start gap-3 p-2.5 rounded-lg transition-colors duration-150 ${
                          isItemActive
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-50'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center shrink-0 mt-0.5 text-slate-600 dark:text-slate-300">
                          <item.icon className="w-4 h-4 stroke-[1.5]" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-50 leading-snug">
                            {item.label}
                          </p>
                          {item.desc && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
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
              className="ml-1 xl:ml-1.5 inline-flex items-center gap-1.5 h-9 px-3 text-[13.5px] font-medium rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-4 h-4 stroke-[1.5] shrink-0" />
              {language === 'vi' ? 'Đăng tin' : 'Post job'}
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 shrink-0">
          <LanguageSwitch compact={isRecruiter || isAdmin} />
          <div className="hidden sm:block">
            <ThemeSwitch />
          </div>
          {!isAuthenticated ? (
            <>
              <span className="hidden xl:block w-px h-4 bg-slate-200 dark:bg-slate-800 mx-0.5" />
              <Link
                to="/employers"
                className="hidden xl:inline-flex items-center h-9 px-2.5 text-[13.5px] font-normal text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors duration-150 whitespace-nowrap"
              >
                {language === 'vi' ? 'Nhà tuyển dụng' : 'Employers'}
              </Link>
              <Link
                to={loginHref}
                className="hidden sm:inline-flex items-center h-9 px-2.5 text-[13.5px] font-medium text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-colors duration-150 whitespace-nowrap"
              >
                {language === 'vi' ? 'Đăng nhập' : 'Sign in'}
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex items-center h-9 px-4 rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap"
              >
                {language === 'vi' ? 'Đăng ký' : 'Sign up'}
              </Link>
            </>
          ) : (
            <>
              {!isAdmin && (
                <Link
                  to="/messages"
                  className="relative w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors duration-150"
                  aria-label={
                    unreadMsgCount > 0
                      ? language === 'vi'
                        ? `Tin nhắn (${unreadMsgCount} tin nhắn chưa đọc)`
                        : `Messages (${unreadMsgCount} unread messages)`
                      : language === 'vi'
                      ? 'Tin nhắn'
                      : 'Messages'
                  }
                  title={
                    unreadMsgCount > 0
                      ? language === 'vi'
                        ? `Tin nhắn (${unreadMsgCount} tin nhắn chưa đọc)`
                        : `Messages (${unreadMsgCount} unread messages)`
                      : language === 'vi'
                      ? 'Tin nhắn'
                      : 'Messages'
                  }
                  data-testid="navbar-messages"
                >
                  <MessageSquare className="w-[18px] h-[18px] stroke-[1.5]" />
                  {unreadMsgCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-mono font-medium tabular-nums flex items-center justify-center ring-2 ring-[#F6F5F0] dark:ring-[#151513]">
                      {unreadMsgCount > 99 ? '99+' : unreadMsgCount}
                    </span>
                  )}
                </Link>
              )}
              <NotificationBell />
              <div className="relative hidden md:block shrink-0" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 h-9 pl-1 pr-2.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors duration-150 cursor-pointer"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  data-testid="account-menu"
                >
                  <Avatar name={user!.fullName} url={user!.avatarUrl} size="w-7 h-7" />
                  <span className="text-left hidden xl:block">
                    <span className="block text-xs font-medium text-slate-900 dark:text-slate-100 max-w-[104px] truncate leading-tight">
                      {user!.fullName}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 leading-none mt-0.5 whitespace-nowrap">
                      {roleLabel}
                    </span>
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 stroke-[1.5] text-slate-400 shrink-0" />
                </button>
                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#1C1B19] rounded-xl shadow-soft-lg border border-slate-200/90 dark:border-slate-800 py-1.5 z-50 divide-y divide-slate-100 dark:divide-slate-800"
                  >
                    <div className="px-3.5 py-2.5 flex items-center gap-3">
                      <Avatar name={user!.fullName} url={user!.avatarUrl} size="w-9 h-9" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-50 truncate">{user!.fullName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user!.email}</p>
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">{roleLabel}</p>
                      </div>
                    </div>
                    <div className="py-1 px-1.5">
                      {accountLinks.map((l) => (
                        <Link
                          key={l.to}
                          to={l.to}
                          role="menuitem"
                          className="px-2.5 h-9 rounded-lg text-sm font-normal text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors duration-150"
                        >
                          <l.icon className="w-4 h-4 stroke-[1.5] text-slate-500 dark:text-slate-400 shrink-0" />
                          {l.label}
                        </Link>
                      ))}
                    </div>
                    <div className="pt-1 px-1.5">
                      <button
                        onClick={onLogout}
                        role="menuitem"
                        className="w-full px-2.5 h-9 rounded-lg text-sm font-normal text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2.5 transition-colors duration-150 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 stroke-[1.5] shrink-0" />
                        {language === 'vi' ? 'Đăng xuất' : 'Sign out'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
          <button
            className="lg:hidden w-9 h-9 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 rounded-lg transition-colors duration-150 cursor-pointer"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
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
            {mobileOpen ? <X className="w-5 h-5 stroke-[1.5]" /> : <Menu className="w-5 h-5 stroke-[1.5]" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-[#F6F5F0] dark:bg-[#151513] px-4 pt-3 pb-5 space-y-3">
          {isAuthenticated && user && (
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <Avatar name={user.fullName} url={user.avatarUrl} size="w-9 h-9" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-50 truncate">{user.fullName}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{roleLabel}</p>
              </div>
            </div>
          )}
          <div className="flex flex-col gap-0.5">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={(s) => `flex ${linkCls(s)}`}>
                <l.icon className="w-4 h-4 stroke-[1.5]" />
                {l.label}
              </NavLink>
            ))}
            {isRecruiter && (
              <NavLink
                to="/employer/jobs/new"
                className="mt-1.5 inline-flex items-center justify-center gap-1.5 h-10 px-4 text-sm font-medium rounded-lg bg-emerald-600 dark:bg-[#F2EFE9] hover:bg-emerald-700 dark:hover:bg-white text-white dark:text-[#151513] transition-colors duration-150"
              >
                <PlusCircle className="w-4 h-4 stroke-[1.5]" />
                {language === 'vi' ? 'Đăng tin tuyển dụng' : 'Post a job'}
              </NavLink>
            )}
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
                      className="flex items-center gap-2.5 px-3 h-9 text-sm text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800"
                    >
                      <l.icon className="w-4 h-4 stroke-[1.5] text-slate-500 dark:text-slate-400" />
                      {l.label}
                    </Link>
                  ))}
                <button
                  onClick={onLogout}
                  className="w-full mt-2 h-10 px-4 text-sm font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 rounded-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 stroke-[1.5]" />
                  {language === 'vi' ? 'Đăng xuất' : 'Sign out'}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to={loginHref}
                  className="h-10 flex items-center justify-center text-sm font-medium text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  {language === 'vi' ? 'Đăng nhập' : 'Sign in'}
                </Link>
                <Link
                  to="/register"
                  className="h-10 flex items-center justify-center text-sm font-medium text-white dark:text-[#151513] bg-emerald-600 dark:bg-[#F2EFE9] rounded-lg"
                >
                  {language === 'vi' ? 'Đăng ký' : 'Sign up'}
                </Link>
                <Link
                  to="/employers"
                  className="col-span-2 py-2 text-center text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {language === 'vi' ? 'Dành cho nhà tuyển dụng' : 'For employers'}
                </Link>
              </div>
            )}
          </div>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'vi' ? 'Ngôn ngữ và giao diện' : 'Language and theme'}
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
      !url.includes('pravatar.cc') &&
      !broken
  );

  return (
    <span
      className={`relative ${size} ${size.includes('text-') ? '' : 'text-xs'} rounded-md bg-emerald-600/90 dark:bg-slate-800 text-white dark:text-slate-200 font-medium inline-flex items-center justify-center border border-black/5 dark:border-white/10 shrink-0 overflow-hidden select-none`}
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
