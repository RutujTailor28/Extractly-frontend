"use client";

import React from 'react';
import { DocumentStatus, DocumentSource } from '../../types/document';
import { Search, Filter, X } from 'lucide-react';

interface DocumentFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: string; // 'all' | DocumentStatus | 'flagged'
  onStatusChange: (val: string) => void;
  vendorFilter: string;
  onVendorChange: (val: string) => void;
  sourceFilter: string;
  onSourceChange: (val: string) => void;
  confidenceFilter: string; // 'all' | 'high' | 'medium' | 'low'
  onConfidenceChange: (val: string) => void;
  vendorsList: { id: string; name: string }[];
  counts: {
    all: number;
    needs_review: number;
    ready: number;
    approved: number;
    failed: number;
    flagged: number;
  };
}

export const DocumentFilters: React.FC<DocumentFiltersProps> = ({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  vendorFilter,
  onVendorChange,
  sourceFilter,
  onSourceChange,
  confidenceFilter,
  onConfidenceChange,
  vendorsList,
  counts
}) => {
  const [showSecondary, setShowSecondary] = React.useState(false);

  const statusTabs = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'needs_review', label: 'Needs Review', count: counts.needs_review, attention: counts.needs_review > 0 },
    { key: 'flagged', label: 'Flagged', count: counts.flagged },
    { key: 'ready', label: 'Ready', count: counts.ready },
    { key: 'approved', label: 'Approved', count: counts.approved },
    { key: 'failed', label: 'Failed', count: counts.failed }
  ];

  const hasActiveSecondary = vendorFilter !== 'all' || sourceFilter !== 'all' || confidenceFilter !== 'all';

  const clearSecondary = () => {
    onVendorChange('all');
    onSourceChange('all');
    onConfidenceChange('all');
  };

  return (
    <div className="space-y-2">
      {/* Primary Bar: Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        {/* Status Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none font-mono">
          {statusTabs.map((tab) => {
            const isActive = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onStatusChange(tab.key)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer border ${
                  isActive
                    ? 'bg-slate-800 text-white border-slate-700'
                    : 'text-slate-400 border-transparent hover:text-white hover:bg-[#1A1D24]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                    tab.attention && !isActive
                      ? 'bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30'
                      : isActive
                      ? 'bg-slate-700 text-slate-200'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Toggle Secondary */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="SEARCH_INVOICE_OR_VENDOR..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-8 pr-6 py-1 text-xs font-mono bg-[#14161C] border border-slate-800 rounded text-white placeholder:text-slate-600 focus:outline-none focus:border-slate-600"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowSecondary(!showSecondary)}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono uppercase border rounded transition-colors cursor-pointer ${
              showSecondary || hasActiveSecondary
                ? 'bg-slate-800 border-slate-700 text-white'
                : 'bg-[#14161C] border-slate-800 text-slate-400 hover:bg-[#1A1D24] hover:text-white'
            }`}
          >
            <Filter className="w-3 h-3" />
            <span className="hidden sm:inline">FILTERS</span>
            {hasActiveSecondary && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            )}
          </button>
        </div>
      </div>

      {/* Secondary Collapsible Filters */}
      {showSecondary && (
        <div className="flex flex-wrap items-center gap-3 p-2 bg-[#14161C] border border-slate-800 rounded text-xs font-mono animate-in fade-in slide-in-from-top-1 duration-150">
          {/* Vendor Dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-[11px] uppercase">VENDOR:</span>
            <select
              value={vendorFilter}
              onChange={(e) => onVendorChange(e.target.value)}
              className="bg-[#1A1D24] border border-slate-700 rounded px-2 py-0.5 text-xs font-mono text-slate-200 outline-none"
            >
              <option value="all">ALL_VENDORS</option>
              {vendorsList.map((v) => (
                <option key={v.id} value={v.name}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          {/* Confidence Dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-[11px] uppercase">CONFIDENCE:</span>
            <select
              value={confidenceFilter}
              onChange={(e) => onConfidenceChange(e.target.value)}
              className="bg-[#1A1D24] border border-slate-700 rounded px-2 py-0.5 text-xs font-mono text-slate-200 outline-none"
            >
              <option value="all">ANY_CONFIDENCE</option>
              <option value="high">HIGH (&ge;90%)</option>
              <option value="medium">MED (75-89%)</option>
              <option value="low">LOW (&lt;75%)</option>
            </select>
          </div>

          {/* Source Dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-[11px] uppercase">SOURCE:</span>
            <select
              value={sourceFilter}
              onChange={(e) => onSourceChange(e.target.value)}
              className="bg-[#1A1D24] border border-slate-700 rounded px-2 py-0.5 text-xs font-mono text-slate-200 outline-none"
            >
              <option value="all">ALL_SOURCES</option>
              <option value="upload">WEB_UPLOAD</option>
              <option value="email">EMAIL_INGEST</option>
              <option value="api">REST_API</option>
              <option value="scanner">NET_SCANNER</option>
            </select>
          </div>

          {hasActiveSecondary && (
            <button
              type="button"
              onClick={clearSecondary}
              className="text-slate-500 hover:text-rose-400 ml-auto flex items-center gap-1 text-[11px] font-mono cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>RESET_FILTERS</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
