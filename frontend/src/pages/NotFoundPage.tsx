import React from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../lib/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { btnPrimary, btnSecondary } from '../components/ui/primitives';

export const NotFoundPage: React.FC<{ message?: string }> = ({ message }) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';
  usePageTitle(isVi ? 'Không tìm thấy trang' : 'Page Not Found');
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <p className="font-mono text-7xl font-medium tracking-tight text-slate-300 dark:text-slate-700 tabular-nums">404</p>
      <h1 className="mt-4 font-editorial text-2xl font-medium text-slate-900 dark:text-slate-50">
        {message ?? (isVi ? 'Không tìm thấy trang bạn yêu cầu.' : 'The requested page could not be found.')}
      </h1>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/" className={btnPrimary}>
          {isVi ? 'Về trang chủ' : 'Back to home'}
        </Link>
        <Link to="/jobs" className={btnSecondary}>
          {isVi ? 'Tìm việc làm' : 'Browse jobs'}
        </Link>
      </div>
    </div>
  );
};
