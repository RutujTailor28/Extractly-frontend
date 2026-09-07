"use client";

import React from 'react';
import { FileQuestion } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  action?: {
    label: string;
    onClick: () => void;
  };
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  action,
  icon
}) => {
  const finalActionLabel = action?.label || actionLabel;
  const finalOnAction = action?.onClick || onAction;

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-white shadow-2xs">
      <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#0D7A53] mb-4">
        {icon || <FileQuestion className="w-6 h-6 text-[#0D7A53]" />}
      </div>
      <h3 className="text-base font-bold text-slate-900 mb-1">
        {title}
      </h3>
      <p className="text-xs text-slate-500 max-w-sm mb-5 leading-relaxed">
        {description}
      </p>
      {finalActionLabel && finalOnAction && (
        <button
          type="button"
          onClick={finalOnAction}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          {finalActionLabel}
        </button>
      )}
    </div>
  );
};
