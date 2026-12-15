import React from 'react';

/**
 * Quiet, structured enterprise page header (Operate Mode).
 * No enclosing card chrome, no decorative shield box, no serif display font.
 */
export const AdminHeader: React.FC<{
  title: string;
  subtitle: string;
  rightSlot?: React.ReactNode;
}> = ({ title, subtitle, rightSlot }) => {
  return (
    <div className="pb-4 border-b border-slate-200/85 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3.5">
      <div className="min-w-0">
        <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] text-slate-900 dark:text-[#F2EFE9] leading-snug">
          {title}
        </h1>
        <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      </div>

      {rightSlot && (
        <div className="shrink-0 flex flex-wrap items-center gap-2 no-print">
          {rightSlot}
        </div>
      )}
    </div>
  );
};
