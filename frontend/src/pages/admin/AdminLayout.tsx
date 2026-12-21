import React, { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  LogOut,
  Menu,
  MessageSquareText,
  ShieldCheck,
  Tags,
  User,
  Users,
  X,
} from 'lucide-react';
import { Avatar, LanguageSwitch, Logo, ThemeSwitch } from '../../components/layout/Navbar';
import { NotificationBell } from '../../components/layout/NotificationBell';
import { PageLoader } from '../../components/ui/primitives';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { adminApi } from '../../lib/api';

interface AdminNavItem {
  to: string;
  labelVi: string;
  labelEn: string;
  icon: React.ElementType;
  end?: boolean;
  testId: string;
  badgeCount?: number;
}

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { language } = useLanguage();
  const isVi = language === 'vi';
  const location = useLocation();
  const navigate = useNavigate();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingModeration, setPendingModeration] = useState<number>(0);

  // Close mobile sidebar on navigation & scroll to top
  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  // Fetch quiet pending queue badge once on mount / route refresh
  useEffect(() => {
    let active = true;
    adminApi
      .getOverview()
      .then((ov) => {
        if (!active) return;
        const pending = (ov.pendingCompanies || 0) + (ov.pendingOrDraftJobs || 0);
        setPendingModeration(pending);
      })
      .catch(() => {
        /* non-blocking badge fetch */
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const monitorItems: AdminNavItem[] = [
    {
      to: '/admin',
      labelVi: 'Tổng quan',
      labelEn: 'Overview',
      icon: BarChart3,
      end: true,
      testId: 'admin-tab-overview',
    },
  ];

  const governanceItems: AdminNavItem[] = [
    {
      to: '/admin/users',
      labelVi: 'Người dùng & RBAC',
      labelEn: 'Users & RBAC',
      icon: Users,
      testId: 'admin-tab-users',
    },
    {
      to: '/admin/moderation',
      labelVi: 'Kiểm duyệt',
      labelEn: 'Moderation',
      icon: ShieldCheck,
      testId: 'admin-tab-moderation',
      badgeCount: pendingModeration > 0 ? pendingModeration : undefined,
    },
    {
      to: '/admin/reviews',
      labelVi: 'Đánh giá công ty',
      labelEn: 'Company Reviews',
      icon: MessageSquareText,
      testId: 'admin-tab-reviews',
    },
    {
      to: '/admin/skills',
      labelVi: 'Từ điển kỹ năng',
      labelEn: 'Skill Taxonomy',
      icon: Tags,
      testId: 'admin-tab-skills',
    },
    {
      to: '/admin/audit-logs',
      labelVi: 'Nhật ký hệ thống',
      labelEn: 'Audit & Emails',
      icon: FileCheck2,
      testId: 'admin-tab-audit',
    },
  ];

  const allNavItems = [...monitorItems, ...governanceItems];
  const currentItem =
    allNavItems.find((item) => (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to))) ||
    monitorItems[0];

  const onLogout = async () => {
    await logout();
    navigate('/');
  };

  const renderNavLink = (item: AdminNavItem) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        data-testid={item.testId}
        className={({ isActive }) =>
          `group flex items-center justify-between gap-2.5 h-9 px-2.5 rounded-lg text-[13.5px] transition-colors duration-150 ${
            isActive
              ? 'bg-white dark:bg-[#262522] text-slate-950 dark:text-[#F2EFE9] font-medium shadow-[0_1px_2px_rgba(28,25,23,0.06)] ring-1 ring-slate-200/90 dark:ring-slate-700/75'
              : 'text-slate-600 dark:text-slate-400 font-normal hover:text-slate-950 dark:hover:text-[#F2EFE9] hover:bg-black/[0.035] dark:hover:bg-white/[0.04]'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon
                className={`w-4 h-4 stroke-[1.6] shrink-0 ${
                  isActive
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                }`}
              />
              <span className="truncate">{isVi ? item.labelVi : item.labelEn}</span>
            </span>
            {item.badgeCount !== undefined && (
              <span className="px-1.5 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800/60 text-[11px] font-mono font-medium tabular-nums shrink-0">
                {item.badgeCount}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  const sidebarBody = (
    <div className="flex flex-col h-full">
      {/* Brand header aligned with 56px top bar */}
      <div className="h-14 px-4 flex items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Logo to="/admin" />
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-200/75 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
            Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-black/5 dark:hover:bg-white/10"
          aria-label={isVi ? 'Đóng thanh điều hướng' : 'Close sidebar'}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary grouped navigation */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
        aria-label={isVi ? 'Điều hướng quản trị hệ thống' : 'Admin workspace navigation'}
      >
        <div>
          <p className="px-2.5 mb-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {isVi ? 'Giám sát' : 'Monitor'}
          </p>
          <div className="space-y-0.5">{monitorItems.map(renderNavLink)}</div>
        </div>

        <div>
          <p className="px-2.5 mb-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {isVi ? 'Quản trị & Vận hành' : 'Governance'}
          </p>
          <div className="space-y-0.5">{governanceItems.map(renderNavLink)}</div>
        </div>
      </nav>

      {/* Sidebar footer: public link + admin identity + sign out */}
      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800 space-y-1 shrink-0">
        <Link
          to="/"
          className="flex items-center justify-between h-8 px-2.5 rounded-lg text-xs font-normal text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-[#F2EFE9] hover:bg-black/[0.035] dark:hover:bg-white/[0.04] transition-colors"
        >
          <span>{isVi ? 'Trang công khai' : 'Public storefront'}</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
        </Link>
        <Link
          to="/profile"
          className="flex items-center gap-2 h-8 px-2.5 rounded-lg text-xs font-normal text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-[#F2EFE9] hover:bg-black/[0.035] dark:hover:bg-white/[0.04] transition-colors"
        >
          <User className="w-3.5 h-3.5 text-slate-400" />
          <span>{isVi ? 'Tài khoản cá nhân' : 'My account'}</span>
        </Link>

        {user && (
          <div className="pt-2 mt-1.5 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-2 px-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar name={user.fullName} url={user.avatarUrl} size="w-7 h-7 text-[11px]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-900 dark:text-[#F2EFE9] truncate leading-tight">
                  {user.fullName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate leading-tight mt-0.5">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title={isVi ? 'Đăng xuất' : 'Sign out'}
              aria-label={isVi ? 'Đăng xuất' : 'Sign out'}
              className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F5F0] dark:bg-[#151513] text-slate-900 dark:text-[#F2EFE9]">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-emerald-600 focus:text-white focus:text-sm focus:font-medium"
      >
        {isVi ? 'Chuyển đến nội dung chính' : 'Skip to main content'}
      </a>

      {/* Persistent Desktop Sidebar (240px second neutral layer) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#EFECE5]/70 dark:bg-[#191816] border-r border-slate-200/85 dark:border-slate-800 no-print">
        {sidebarBody}
      </aside>

      {/* Mobile / Tablet Slide-over Sidebar */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={isVi ? 'Menu quản trị' : 'Admin navigation'}
        >
          <div
            className="fixed inset-0 bg-[#151513]/50 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full bg-[#EFECE5] dark:bg-[#191816] border-r border-slate-200 dark:border-slate-800 shadow-soft-xl">
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Slim Contextual Top Utility Bar (56px) */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 bg-[#F6F5F0]/90 dark:bg-[#151513]/90 backdrop-blur-md border-b border-slate-200/85 dark:border-slate-800 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 shrink-0 cursor-pointer"
              aria-label={isVi ? 'Mở menu quản trị' : 'Open admin navigation'}
            >
              <Menu className="w-4 h-4" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] min-w-0">
              <Link
                to="/admin"
                className="hidden sm:inline text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-[#F2EFE9] transition-colors shrink-0"
              >
                {isVi ? 'Quản trị' : 'Admin'}
              </Link>
              <ChevronRight className="hidden sm:block w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-medium text-slate-900 dark:text-[#F2EFE9] truncate">
                {isVi ? currentItem.labelVi : currentItem.labelEn}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitch />
            <ThemeSwitch />
            <NotificationBell />
          </div>
        </header>

        {/* Main Scrollable Content Canvas */}
        <main id="admin-main" tabIndex={-1} className="flex-1 focus:outline-none">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};
