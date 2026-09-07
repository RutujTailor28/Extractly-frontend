"use client";

import React from 'react';
import { DocumentStatus } from '../../types/document';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Loader2,
  XCircle,
  FileSearch,
  Sparkles
} from 'lucide-react';

interface StatusBadgeProps {
  status: DocumentStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const isSm = size === 'sm';

  const config: Record<
    DocumentStatus,
    { label: string; dotColor: string; className: string }
  > = {
    ready: {
      label: 'Ready',
      dotColor: 'bg-emerald-500',
      className: 'bg-[#DEF7EC] text-[#03543F]'
    },
    needs_review: {
      label: 'Needs Review',
      dotColor: 'bg-amber-500',
      className: 'bg-[#FEF3C7] text-[#92400E]'
    },
    approved: {
      label: 'Approved',
      dotColor: 'bg-[#0D7A53]',
      className: 'bg-[#E6F4EA] text-[#0D7A53] font-semibold'
    },
    extracting: {
      label: 'Extracting',
      dotColor: 'bg-indigo-500 animate-pulse',
      className: 'bg-[#EEF2FF] text-[#4338CA]'
    },
    validating: {
      label: 'Validating',
      dotColor: 'bg-purple-500 animate-pulse',
      className: 'bg-[#F3E8FF] text-[#6B21A8]'
    },
    preprocessing: {
      label: 'Preprocessing',
      dotColor: 'bg-sky-500 animate-pulse',
      className: 'bg-[#E0F2FE] text-[#0369A1]'
    },
    queued: {
      label: 'Queued',
      dotColor: 'bg-slate-400',
      className: 'bg-slate-100 text-slate-600'
    },
    failed: {
      label: 'Failed',
      dotColor: 'bg-rose-500',
      className: 'bg-[#FEE2E2] text-[#991B1B]'
    }
  };

  const current = config[status] || config.queued;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full whitespace-nowrap transition-colors ${
        isSm ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } ${current.className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${current.dotColor}`} />
      <span>{current.label}</span>
    </span>
  );
};
