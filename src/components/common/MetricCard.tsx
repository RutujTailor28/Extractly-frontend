"use client";

import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricTrendObj {
  value: number | string;
  direction?: 'up' | 'down' | 'neutral';
  label?: string;
}

interface MetricCardProps {
  id?: string;
  label?: string;
  title?: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral' | MetricTrendObj;
  subtext?: string;
  icon?: React.ReactNode;
  attention?: boolean;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  id,
  label,
  title,
  value,
  change,
  trend,
  subtext,
  icon,
  attention = false,
  onClick
}) => {
  const displayLabel = label || title || '';

  let trendDirection: 'up' | 'down' | 'neutral' | undefined;
  let trendText: string | undefined = change;

  if (trend === 'up' || trend === 'down' || trend === 'neutral') {
    trendDirection = trend;
  } else if (trend && typeof trend === 'object') {
    trendDirection = trend.direction;
    const prefix = trend.direction === 'up' ? '+' : trend.direction === 'down' ? '-' : '';
    trendText = `${prefix}${trend.value}% ${trend.label ? `(${trend.label})` : ''}`;
  }

  return (
    <div
      id={id}
      onClick={onClick}
      className={`bg-white border transition-all p-4 rounded-2xl flex flex-col justify-between gap-2 shadow-xs ${
        onClick ? 'cursor-pointer hover:shadow-sm hover:border-slate-300' : ''
      } ${
        attention
          ? 'border-amber-200 bg-amber-50/30'
          : 'border-slate-200/80'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-slate-500 font-medium truncate">
          {displayLabel}
        </span>
        {icon && (
          <div className="w-7 h-7 rounded-xl bg-[#F0F4F1] text-[#0D7A53] flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>

      <div className="text-2xl font-bold text-slate-900 tracking-tight">
        {value}
      </div>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        {trendText ? (
          <div
            className={`flex items-center gap-1 text-xs font-medium ${
              trendDirection === 'up'
                ? 'text-[#0D7A53]'
                : trendDirection === 'down'
                ? 'text-rose-600'
                : 'text-slate-500'
            }`}
          >
            {trendDirection === 'up' && <TrendingUp className="w-3.5 h-3.5" />}
            {trendDirection === 'down' && <TrendingDown className="w-3.5 h-3.5" />}
            {trendDirection === 'neutral' && <Minus className="w-3.5 h-3.5" />}
            <span className="truncate">{trendText}</span>
          </div>
        ) : subtext ? (
          <div className="text-xs text-slate-400 truncate">
            {subtext}
          </div>
        ) : (
          <div className="text-xs text-slate-400">Normal Range</div>
        )}
      </div>
    </div>
  );
};
