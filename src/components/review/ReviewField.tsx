"use client";

import React, { useRef, useEffect } from 'react';
import { ConfidenceIndicator } from '../common/ConfidenceIndicator';
import { RotateCcw } from 'lucide-react';

interface ReviewFieldProps {
  fieldKey: string;
  label: string;
  value: string | number;
  confidence: number;
  isEdited?: boolean;
  originalValue?: string | number;
  type?: 'text' | 'number' | 'date';
  step?: string;
  isActive?: boolean;
  hasError?: boolean;
  prefix?: string;
  onChange: (val: any) => void;
  onFocus: () => void;
  onBlur?: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onRevert?: () => void;
}

export const ReviewField: React.FC<ReviewFieldProps> = ({
  fieldKey,
  label,
  value,
  confidence,
  isEdited,
  originalValue,
  type = 'text',
  step,
  isActive,
  hasError,
  prefix,
  onChange,
  onFocus,
  onBlur,
  onMouseEnter,
  onMouseLeave,
  onRevert
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isActive && inputRef.current && document.activeElement !== inputRef.current) {
      inputRef.current.focus();
    }
  }, [isActive]);

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`p-2 rounded-xl border transition-all ${
        isActive
          ? 'border-[#0D7A53] bg-emerald-50/40 ring-1 ring-[#0D7A53]'
          : hasError
          ? 'border-rose-300 bg-rose-50/30'
          : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/50'
      }`}
    >
      {/* Field Label & Confidence Header */}
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          <label className="text-xs font-semibold text-slate-700">
            {label}
          </label>
          {isEdited && (
            <span
              className="text-[10px] px-1.5 py-0.2 rounded-full bg-indigo-50 text-indigo-700 font-medium border border-indigo-100"
              title={`Original: ${originalValue}`}
            >
              Edited
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {isEdited && onRevert && (
            <button
              type="button"
              onClick={onRevert}
              className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
              title="Revert to original OCR value"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
          <ConfidenceIndicator confidence={confidence} size="sm" />
        </div>
      </div>

      {/* Input Box */}
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-2.5 text-xs text-slate-400 font-medium select-none">
            {prefix}
          </span>
        )}
        <input
          ref={inputRef}
          type={type}
          step={step}
          value={value === undefined || value === null ? '' : value}
          onChange={(e) => {
            const val = type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
            onChange(val);
          }}
          onFocus={onFocus}
          onBlur={onBlur}
          className={`w-full py-1.5 text-xs text-slate-900 bg-white border rounded-lg focus:outline-none transition-colors ${
            prefix ? 'pl-6 pr-2.5' : 'px-2.5'
          } ${
            hasError
              ? 'border-rose-400 focus:border-rose-500'
              : 'border-slate-200 focus:border-[#0D7A53]'
          }`}
        />
      </div>
    </div>
  );
};
