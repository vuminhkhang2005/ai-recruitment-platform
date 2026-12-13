import React, { Component, Suspense, lazy, useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RequireRole } from './routes/RequireRole';
import { PageLoader } from './components/ui/primitives';

// Keep HomePage eager for instant first paint; code-split all secondary routes & workspaces.
const JobsPage = lazy(() => import('./pages/JobsPage').then((m) => ({ default: m.JobsPage })));
const JobDetailPage = lazy(() => import('./pages/JobDetailPage').then((m) => ({ default: m.JobDetailPage })));
const CompaniesPage = lazy(() => import('./pages/CompaniesPage').then((m) => ({ default: m.CompaniesPage })));
const CompanyDetailPage = lazy(() => import('./pages/CompanyDetailPage').then((m) => ({ default: m.CompanyDetailPage })));
const LoginPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.RegisterPage })));
const AcceptInvitationPage = lazy(() => import('./pages/AcceptInvitationPage').then((m) => ({ default: m.AcceptInvitationPage })));
const AdminAuditLogsPage = lazy(() => import('./pages/admin/AdminAuditLogsPage').then((m) => ({ default: m.AdminAuditLogsPage })));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminModerationPage = lazy(() => import('./pages/admin/AdminModerationPage').then((m) => ({ default: m.AdminModerationPage })));
const AdminReviewsPage = lazy(() => import('./pages/admin/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage })));
const AdminSkillsPage = lazy(() => import('./pages/admin/AdminSkillsPage').then((m) => ({ default: m.AdminSkillsPage })));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })));
const ApplicantsPage = lazy(() => import('./pages/employer/ApplicantsPage').then((m) => ({ default: m.ApplicantsPage })));
const EmployerAnalyticsPage = lazy(() => import('./pages/employer/EmployerAnalyticsPage').then((m) => ({ default: m.EmployerAnalyticsPage })));
const EmployerCompanyPage = lazy(() => import('./pages/employer/EmployerCompanyPage').then((m) => ({ default: m.EmployerCompanyPage })));
const EmployerDashboard = lazy(() => import('./pages/employer/EmployerDashboard').then((m) => ({ default: m.EmployerDashboard })));
const EmployersPage = lazy(() => import('./pages/EmployersPage').then((m) => ({ default: m.EmployersPage })));
const InterviewsAgendaPage = lazy(() => import('./pages/employer/InterviewsAgendaPage').then((m) => ({ default: m.InterviewsAgendaPage })));
const JobFormPage = lazy(() => import('./pages/employer/JobFormPage').then((m) => ({ default: m.JobFormPage })));
const MessagesPage = lazy(() => import('./pages/MessagesPage').then((m) => ({ default: m.MessagesPage })));
const MyApplicationsPage = lazy(() => import('./pages/MyApplicationsPage').then((m) => ({ default: m.MyApplicationsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const SavedJobsPage = lazy(() => import('./pages/SavedJobsPage').then((m) => ({ default: m.SavedJobsPage })));
const TalentPoolPage = lazy(() => import('./pages/employer/TalentPoolPage').then((m) => ({ default: m.TalentPoolPage })));
const TeamPage = lazy(() => import('./pages/employer/TeamPage').then((m) => ({ default: m.TeamPage })));
const ToolsPage = lazy(() => import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage })));
const CvBuilderPage = lazy(() => import('./pages/CvBuilderPage').then((m) => ({ default: m.CvBuilderPage })));
const PricingPage = lazy(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

class RouteErrorBoundary extends Component<
  { children: React.ReactNode; resetKey: string },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected application error' };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      const isEn = typeof window !== 'undefined' && localStorage.getItem('app_lang') === 'en';
      return (
        <div className="max-w-lg mx-auto px-4 py-20 text-center">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-soft-md space-y-4">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              {isEn ? 'Something went wrong' : 'Đã xảy ra sự cố hiển thị'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {isEn
                ? 'An unexpected error interrupted this page. Please reload to continue.'
                : 'Trang gặp sự cố ngoài ý muốn. Vui lòng tải lại để tiếp tục sử dụng.'}
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {isEn ? 'Reload page' : 'Tải lại trang'}
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {isEn ? 'Go Home' : 'Về Trang chủ'}
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const Layout: React.FC = () => {
  const { pathname } = useLocation();
  const isFullHeightApp = pathname.startsWith('/messages');
  const isEn = typeof window !== 'undefined' && localStorage.getItem('app_lang') === 'en';
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-emerald-600 focus:text-white focus:text-sm focus:font-medium focus:shadow-soft-lg"
      >
        {isEn ? 'Skip to main content' : 'Chuyển đến nội dung chính'}
      </a>
      <ScrollToTop />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <RouteErrorBoundary resetKey={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </RouteErrorBoundary>
      </main>
      {!isFullHeightApp && <Footer />}
    </div>
  );
};

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="jobs" element={<JobsPage />} />
        <Route path="jobs/:id" element={<JobDetailPage />} />
        <Route path="companies" element={<CompaniesPage />} />
        <Route path="companies/:id" element={<CompanyDetailPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="employers" element={<EmployersPage />} />
        <Route path="pricing" element={<PricingPage />} />
        <Route path="tools" element={<ToolsPage />} />
        <Route path="tools/:tool" element={<ToolsPage />} />
        <Route path="cv-builder" element={<CvBuilderPage />} />
        <Route path="cv-builder/:id" element={<CvBuilderPage />} />
        <Route
          path="profile"
          element={
            <RequireRole>
              <ProfilePage />
            </RequireRole>
          }
        />
        <Route
          path="applications"
          element={
            <RequireRole role="candidate">
              <MyApplicationsPage />
            </RequireRole>
          }
        />
        <Route
          path="saved-jobs"
          element={
            <RequireRole role="candidate">
              <SavedJobsPage />
            </RequireRole>
          }
        />
        <Route
          path="employer"
          element={
            <RequireRole role="recruiter">
              <EmployerDashboard />
            </RequireRole>
          }
        />
        <Route
          path="employer/jobs/new"
          element={
            <RequireRole role="recruiter">
              <JobFormPage />
            </RequireRole>
          }
        />
        <Route
          path="employer/jobs/:id/edit"
          element={
            <RequireRole role="recruiter">
              <JobFormPage />
            </RequireRole>
          }
        />
        <Route
          path="employer/applicants"
          element={
            <RequireRole role="recruiter">
              <ApplicantsPage />
            </RequireRole>
          }
        />
        <Route path="invite/:token" element={<AcceptInvitationPage />} />
        <Route
          path="messages"
          element={
            <RequireRole>
              <MessagesPage />
            </RequireRole>
          }
        />
        <Route
          path="employer/team"
          element={
            <RequireRole role="recruiter">
              <TeamPage />
            </RequireRole>
          }
        />
        <Route
          path="employer/interviews"
          element={
            <RequireRole role="recruiter">
              <InterviewsAgendaPage />
            </RequireRole>
          }
        />
        <Route
          path="employer/company"
          element={
            <RequireRole role="recruiter">
              <EmployerCompanyPage />
            </RequireRole>
          }
        />
        <Route
          path="employer/analytics"
          element={
            <RequireRole role="recruiter">
              <EmployerAnalyticsPage />
            </RequireRole>
          }
        />
        <Route
          path="employer/talent-pool"
          element={
            <RequireRole role="recruiter">
              <TalentPoolPage />
            </RequireRole>
          }
        />
        <Route
          path="admin"
          element={
            <RequireRole role="admin">
              <AdminDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="admin/users"
          element={
            <RequireRole role="admin">
              <AdminUsersPage />
            </RequireRole>
          }
        />
        <Route
          path="admin/moderation"
          element={
            <RequireRole role="admin">
              <AdminModerationPage />
            </RequireRole>
          }
        />
        <Route
          path="admin/skills"
          element={
            <RequireRole role="admin">
              <AdminSkillsPage />
            </RequireRole>
          }
        />
        <Route
          path="admin/audit-logs"
          element={
            <RequireRole role="admin">
              <AdminAuditLogsPage />
            </RequireRole>
          }
        />
        <Route
          path="admin/reviews"
          element={
            <RequireRole role="admin">
              <AdminReviewsPage />
            </RequireRole>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
