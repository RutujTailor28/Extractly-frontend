"use client";

import Link from 'next/link';
import { FileText, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#0D7A53] flex items-center justify-center mb-4">
        <FileText className="w-6 h-6" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">404 — Page Not Found</h1>
      <p className="text-sm text-slate-500 max-w-md mb-6">
        The workspace page or document route you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/documents"
        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] rounded-xl transition-all shadow-xs"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Documents Inbox
      </Link>
    </div>
  );
}
