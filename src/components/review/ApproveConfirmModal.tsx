"use client";

import React from 'react';
import { ValidationFlag } from '../../types/document';
import { AlertTriangle, AlertCircle, X, Check } from 'lucide-react';

interface ApproveConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmApprove: () => void | Promise<void>;
  unresolvedFlags: ValidationFlag[];
  documentName: string;
}

export const ApproveConfirmModal: React.FC<ApproveConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirmApprove,
  unresolvedFlags,
  documentName
}) => {
  if (!isOpen) return null;

  const criticalCount = unresolvedFlags.filter((f) => f.severity === 'critical').length;
  const warningCount = unresolvedFlags.filter((f) => f.severity === 'warning').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-[#F8FAF8]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Unresolved Verification Issues
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-xs">
          <p className="text-slate-600 leading-relaxed">
            <span className="font-semibold text-slate-900">{documentName}</span>{' '}
            contains{' '}
            <span className="font-semibold text-rose-600">
              {criticalCount > 0 ? `${criticalCount} critical discrepancy` : ''}
            </span>
            {criticalCount > 0 && warningCount > 0 ? ' and ' : ''}
            <span className="font-semibold text-amber-700">
              {warningCount > 0 ? `${warningCount} warning flag` : ''}
            </span>
            . Are you sure you want to approve without correcting?
          </p>

          <div className="max-h-44 overflow-y-auto space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            {unresolvedFlags.map((flag) => (
              <div key={flag.id} className="flex items-start gap-2 text-xs">
                {flag.severity === 'critical' ? (
                  <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                )}
                <span className="text-slate-700">{flag.message}</span>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-slate-400">
            Approving will record a timestamped audit log entry under your auditor profile.
          </p>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmApprove();
              onClose();
            }}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs cursor-pointer transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Approve with Discrepancies</span>
          </button>
        </div>
      </div>
    </div>
  );
};
