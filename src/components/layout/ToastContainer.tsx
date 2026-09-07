"use client";

import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useAppStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let icon = <Info className="w-4 h-4 text-sky-600" />;
        let iconBg = 'bg-sky-50';

        if (toast.type === 'success') {
          icon = <CheckCircle2 className="w-4 h-4 text-[#0D7A53]" />;
          iconBg = 'bg-emerald-50';
        } else if (toast.type === 'warning') {
          icon = <AlertTriangle className="w-4 h-4 text-amber-600" />;
          iconBg = 'bg-amber-50';
        } else if (toast.type === 'error') {
          icon = <AlertCircle className="w-4 h-4 text-rose-600" />;
          iconBg = 'bg-rose-50';
        }

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-lg text-slate-800 transition-all animate-in fade-in slide-in-from-bottom-2 duration-150"
          >
            <div className={`p-1.5 rounded-xl ${iconBg} shrink-0 mt-0.5`}>
              {icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-900">{toast.title}</div>
              {toast.description && (
                <div className="text-xs text-slate-500 mt-0.5 leading-snug">
                  {toast.description}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
