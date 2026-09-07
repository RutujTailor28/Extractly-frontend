"use client";

import React from 'react';
import { DocumentRecord } from '../../types/document';
import { AlertCircle, AlertTriangle, CheckCircle2, Wrench } from 'lucide-react';

interface ValidationPanelProps {
  document: DocumentRecord;
  onAutoFixArithmetic: () => void;
  onResolveFlag: (flagId: string) => void;
}

export const ValidationPanel: React.FC<ValidationPanelProps> = ({
  document: doc,
  onAutoFixArithmetic,
  onResolveFlag
}) => {
  const unresolvedFlags = doc.flags.filter((f) => !f.resolved);

  if (unresolvedFlags.length === 0) {
    return (
      <div className="p-3 bg-emerald-50 border border-emerald-200/80 rounded-xl text-xs flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#0D7A53]">
          <CheckCircle2 className="w-4 h-4 text-[#0D7A53] shrink-0" />
          <span className="font-semibold">All Validation Rules Passed</span>
        </div>
        <span className="text-[11px] font-semibold text-[#0D7A53] bg-emerald-100/60 px-2 py-0.5 rounded-full">
          Verified Ready
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="text-xs font-bold text-slate-700 flex items-center justify-between">
        <span>Validation Issues ({unresolvedFlags.length})</span>
      </div>

      <div className="space-y-2">
        {unresolvedFlags.map((flag) => {
          const isCritical = flag.severity === 'critical';
          const isArithmetic = flag.type === 'arithmetic_mismatch';

          return (
            <div
              key={flag.id}
              className={`p-3 rounded-xl border text-xs flex flex-col gap-2 transition-all ${
                isCritical
                  ? 'bg-rose-50/80 border-rose-200 text-rose-900'
                  : 'bg-amber-50/80 border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  {isCritical ? (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold text-xs">
                      {isArithmetic
                        ? 'Arithmetic Calculation Mismatch'
                        : flag.type === 'possible_duplicate'
                        ? 'Possible Duplicate Invoice'
                        : 'Review Alert'}
                    </div>
                    <p className="text-xs opacity-90 mt-0.5 leading-relaxed text-slate-700">
                      {flag.message}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1 self-end">
                {isArithmetic && (
                  <button
                    type="button"
                    onClick={onAutoFixArithmetic}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#0D7A53] hover:bg-[#0A6544] text-white transition-colors cursor-pointer shadow-2xs"
                  >
                    <Wrench className="w-3 h-3" />
                    <span>Auto-Reconcile</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onResolveFlag(flag.id)}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
