import React from 'react';
import { Activity, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export const AdminHeader: React.FC<{
  title: string;
  subtitle: string;
  rightSlot?: React.ReactNode;
}> = ({ title, subtitle, rightSlot }) => {
  const { language } = useLanguage();
  const isVi = language === 'vi';

  return (
    <div className="mb-6">
      <div className="rounded-2xl bg-white dark:bg-[#1C1B19] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-soft-xs dark:shadow-[inset_0_1px_0_rgba(242,239,233,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#EDF6F2] dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5 stroke-[1.5]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-[26px] font-editorial font-medium tracking-tight text-slate-900 dark:text-white leading-tight">
                  {title}
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/80 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
                  <Activity className="w-3 h-3 stroke-[1.75]" />
                  {isVi ? 'Trực tuyến' : 'Live'}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
                {subtitle}
              </p>
            </div>
          </div>

          {rightSlot && <div className="shrink-0 flex flex-wrap items-center gap-2 no-print">{rightSlot}</div>}
        </div>
      </div>
    </div>
  );
};
