import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  secondaryAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-12 rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F7EF] dark:bg-emerald-500/15 text-[#16A36A] mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">{title}</h3>
      <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1.5 max-w-md leading-relaxed">
        {description}
      </p>
      {(action || secondaryAction) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
};
