import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, FileText, Home } from 'lucide-react';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { btnPrimary, btnSecondary } from '../components/ui/primitives';

export const NotFoundPage: React.FC<{ message?: string }> = ({ message }) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Không tìm thấy trang' : 'Page Not Found');

  const quickLinks = [
    { to: '/', icon: Home, label: isVi ? 'Trang chủ' : 'Homepage' },
    { to: '/jobs', icon: Briefcase, label: isVi ? 'Tìm việc làm' : 'Browse jobs' },
    { to: '/companies', icon: Building2, label: isVi ? 'Danh sách công ty' : 'Companies' },
    { to: '/cv-builder', icon: FileText, label: isVi ? 'Trình tạo CV A4' : 'A4 CV Studio' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-soft-md grid grid-cols-1 md:grid-cols-12">
        {/* Architectural Studio Photograph */}
        <div className="md:col-span-5 relative min-h-[220px] md:min-h-[340px] bg-[#171614]">
          <img
            src="/images/auth-studio-light.webp"
            alt=""
            aria-hidden="true"
            width={864}
            height={1152}
            className="block dark:hidden w-full h-full object-cover object-center"
          />
          <img
            src="/images/auth-studio-dark.webp"
            alt=""
            aria-hidden="true"
            width={864}
            height={1152}
            className="hidden dark:block w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, rgba(21,21,19,0.08) 0%, rgba(21,21,19,0.58) 100%)',
            }}
            aria-hidden="true"
          />
          <span className="absolute bottom-5 left-6 font-mono text-5xl font-medium tracking-tight text-[#F7F4ED] tabular-nums drop-shadow-sm">
            404
          </span>
        </div>

        {/* Calm Editorial Recovery Content */}
        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <h1 className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-slate-900 dark:text-slate-50 leading-snug">
            {message ?? (isVi ? 'Không tìm thấy trang bạn yêu cầu.' : 'The page you’re looking for isn’t here.')}
          </h1>
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {isVi
              ? 'Liên kết có thể đã hết hạn, bị thay đổi hoặc tin tuyển dụng đã được gỡ bỏ. Bạn có thể quay về trang chủ hoặc chọn lối đi nhanh bên dưới.'
              : 'The link may have expired, moved, or the role may have closed. Return home or jump straight into another section below.'}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/" className={btnPrimary}>
              <span>{isVi ? 'Về trang chủ' : 'Back to home'}</span>
              <ArrowRight className="w-4 h-4 stroke-[1.6]" />
            </Link>
            <Link to="/jobs" className={btnSecondary}>
              {isVi ? 'Tìm việc làm' : 'Browse jobs'}
            </Link>
          </div>

          <div className="mt-7 pt-5 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-2">
            {quickLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 bg-[#FAF9F5] dark:bg-[#23221F] hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150"
              >
                <item.icon className="w-3.5 h-3.5 text-slate-400 shrink-0 stroke-[1.6]" />
                <span className="truncate">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
