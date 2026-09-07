"use client";

import React from 'react';

interface ConfidenceIndicatorProps {
  confidence: number; // 0.0 - 1.0 or 0 - 100
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export const ConfidenceIndicator: React.FC<ConfidenceIndicatorProps> = ({
  confidence,
  showLabel = true,
  size = 'md'
}) => {
  // Normalize to 0 - 100
  const score = confidence > 1 ? Math.round(confidence) : Math.round(confidence * 100);

  let textClass = 'text-emerald-700';
  let dotClass = 'bg-emerald-600';
  let bgBadgeClass = 'bg-emerald-50 text-emerald-700 border border-emerald-200/70';

  if (score < 75) {
    textClass = 'text-rose-700';
    dotClass = 'bg-rose-500';
    bgBadgeClass = 'bg-rose-50 text-rose-700 border border-rose-200/70';
  } else if (score < 90) {
    textClass = 'text-amber-700';
    dotClass = 'bg-amber-500';
    bgBadgeClass = 'bg-amber-50 text-amber-700 border border-amber-200/70';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-sans font-medium rounded-full ${bgBadgeClass} ${
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      }`}
      title={`Model confidence: ${score}%`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      <span className={`${textClass} font-semibold`}>{score}%</span>
      {showLabel && score < 75 && (
        <span className="text-[10px] text-rose-600 font-medium ml-0.5">
          Review
        </span>
      )}
    </span>
  );
};
