"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../../store/useAppStore';
import {
  Search,
  FileText,
  Building2,
  Navigation,
  ArrowRight,
  X
} from 'lucide-react';

export const CommandSearchModal: React.FC = () => {
  const {
    isCommandSearchOpen,
    setCommandSearchOpen,
    documents,
    vendors,
    navigate
  } = useAppStore();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandSearchOpen(!isCommandSearchOpen);
      } else if (e.key === 'Escape' && isCommandSearchOpen) {
        setCommandSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandSearchOpen, setCommandSearchOpen]);

  useEffect(() => {
    if (isCommandSearchOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandSearchOpen]);

  if (!isCommandSearchOpen) return null;

  const q = query.toLowerCase().trim();

  const filteredDocs = documents
    .filter(
      (d) =>
        d.filename.toLowerCase().includes(q) ||
        d.vendor.name.toLowerCase().includes(q) ||
        d.invoiceNumber.value.toLowerCase().includes(q)
    )
    .slice(0, 5);

  const filteredVendors = vendors
    .filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
    )
    .slice(0, 3);

  const navRoutes = [
    { label: 'Overview Dashboard', path: '/dashboard' },
    { label: 'Documents Inbox', path: '/documents' },
    { label: 'Review Queue', path: '/review' },
    { label: 'Vendors Directory', path: '/vendors' },
    { label: 'Analytics & Insights', path: '/analytics' },
    { label: 'Developer API & Keys', path: '/api' },
    { label: 'Validation Rules', path: '/settings' }
  ].filter((r) => r.label.toLowerCase().includes(q));

  const totalResults = filteredDocs.length + filteredVendors.length + navRoutes.length;

  const handleSelect = (path: string) => {
    navigate(path);
    setCommandSearchOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 bg-[#F8FAF8]">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search invoices, vendors, commands, or routes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandSearchOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Area */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-3">
          {totalResults === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No matching documents or vendors found for "{query}".
            </div>
          ) : (
            <>
              {/* Documents */}
              {filteredDocs.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2.5 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Documents
                  </div>
                  {filteredDocs.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => handleSelect(doc.status === 'needs_review' ? `/review/${doc.id}` : `/documents/${doc.id}`)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-[#F8FAF8] border border-transparent hover:border-slate-200/80 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-slate-400 group-hover:text-[#0D7A53] shrink-0" />
                        <div className="truncate">
                          <span className="font-semibold text-slate-800">
                            {doc.filename}
                          </span>
                          <span className="text-slate-400 ml-2">
                            {doc.vendor.name} • {doc.invoiceNumber.value}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 font-mono text-xs text-[#0D7A53] font-semibold">
                        <span>${Number(doc.total.value).toFixed(2)}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Vendors */}
              {filteredVendors.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2.5 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Vendors
                  </div>
                  {filteredVendors.map((vendor) => (
                    <button
                      key={vendor.id}
                      type="button"
                      onClick={() => handleSelect(`/vendors/${vendor.id}`)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-[#F8FAF8] border border-transparent hover:border-slate-200/80 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Building2 className="w-4 h-4 text-slate-400 group-hover:text-[#0D7A53] shrink-0" />
                        <div className="truncate">
                          <span className="font-semibold text-slate-800">
                            {vendor.name}
                          </span>
                          <span className="text-slate-400 ml-2">{vendor.category}</span>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#0D7A53] bg-emerald-50 px-2 py-0.5 rounded-full">
                        {vendor.averageAccuracy}% acc
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Navigation Routes */}
              {navRoutes.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2.5 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Pages & Navigation
                  </div>
                  {navRoutes.map((route) => (
                    <button
                      key={route.path}
                      type="button"
                      onClick={() => handleSelect(route.path)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-[#F8FAF8] border border-transparent hover:border-slate-200/80 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <Navigation className="w-4 h-4 text-slate-400 group-hover:text-[#0D7A53] shrink-0" />
                        <span className="font-semibold text-slate-800 group-hover:text-[#0D7A53]">
                          {route.label}
                        </span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-[#F8FAF8] border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Press <kbd className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">Esc</kbd> to close</span>
          <span>Click to select</span>
        </div>
      </div>
    </div>
  );
};
