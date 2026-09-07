"use client";

import React, { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { DocumentTable } from '../components/documents/DocumentTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfidenceIndicator } from '../components/common/ConfidenceIndicator';
import { EmptyState } from '../components/common/EmptyState';
import { exportRepository } from '../lib/repositories/export.repository';
import { getUserFacingErrorMessage } from '../lib/api/errors';
import { APP_CONFIG } from '../config/app.config';
import {
  Upload,
  FileText,
  Download,
  LayoutGrid,
  List,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  ArrowUpRight,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Building2,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
  Clock,
  ArrowRight,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';

export const DocumentList: React.FC = () => {
  const { documents, vendors, setUploadModalOpen, addToast, navigate } = useAppStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [vendorFilter, setVendorFilter] = useState('all');
  const [dateRangeFilter, setDateRangeFilter] = useState('all');
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [isContextPanelOpen, setIsContextPanelOpen] = useState(true);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [page, setPage] = useState(1);
  const itemsPerPage = 12;

  // Counts for status tabs
  const counts = useMemo(() => {
    return {
      all: documents.length,
      needs_review: documents.filter((d) => d.status === 'needs_review').length,
      ready: documents.filter((d) => d.status === 'ready').length,
      processing: documents.filter((d) => ['preprocessing', 'extracting', 'validating', 'queued'].includes(d.status)).length,
      approved: documents.filter((d) => d.status === 'approved').length,
      failed: documents.filter((d) => d.status === 'failed').length,
      flagged: documents.filter((d) => d.flags.some((f) => !f.resolved)).length
    };
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      // Search query
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = doc.filename.toLowerCase().includes(q);
        const matchVendor = doc.vendor.name.toLowerCase().includes(q);
        const matchInv = doc.invoiceNumber.value.toLowerCase().includes(q);
        if (!matchName && !matchVendor && !matchInv) return false;
      }

      // Status filter
      if (statusFilter === 'processing') {
        if (!['preprocessing', 'extracting', 'validating', 'queued'].includes(doc.status)) return false;
      } else if (statusFilter !== 'all') {
        if (doc.status !== statusFilter) return false;
      }

      // Vendor filter
      if (vendorFilter !== 'all') {
        if (doc.vendor.name !== vendorFilter) return false;
      }

      // Flagged filter
      if (flaggedOnly) {
        if (!doc.flags.some((f) => !f.resolved)) return false;
      }

      // Date Range filter
      if (dateRangeFilter !== 'all') {
        const docDate = new Date(doc.createdAt).getTime();
        const now = Date.now();
        if (dateRangeFilter === 'today') {
          if (now - docDate > 86400000) return false;
        } else if (dateRangeFilter === '7days') {
          if (now - docDate > 7 * 86400000) return false;
        } else if (dateRangeFilter === '30days') {
          if (now - docDate > 30 * 86400000) return false;
        }
      }

      return true;
    });
  }, [documents, search, statusFilter, vendorFilter, flaggedOnly, dateRangeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredDocuments.length / itemsPerPage));
  const paginatedDocuments = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredDocuments.slice(start, start + itemsPerPage);
  }, [filteredDocuments, page, itemsPerPage]);

  const exportAllFiltered = async (format: 'csv' | 'json') => {
    try {
      if (APP_CONFIG.USE_API) {
        await exportRepository.exportDocuments({
          format: format === 'json' ? 'json' : 'csv',
          status: 'approved',
          include_line_items: true,
        });
      } else {
        await exportRepository.exportDocuments(
          { format: format === 'json' ? 'json' : 'csv' },
          filteredDocuments
        );
      }
      setExportMenuOpen(false);
      addToast({
        title: 'Export Generated',
        message: APP_CONFIG.USE_API
          ? 'Export download started.'
          : `Exported ${filteredDocuments.length} documents.`,
        type: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Export failed',
        message: getUserFacingErrorMessage(err),
        type: 'error',
      });
    }
  };

  // Documents requiring attention for the right operational context panel
  const attentionItems = useMemo(() => {
    return documents.filter((d) => d.status === 'needs_review').slice(0, 4);
  }, [documents]);

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2.5 sm:gap-3">
      {/* 1. Page Header */}
      <div className="flex-shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Documents
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage, review, and approve extracted invoices and receipts.
          </p>
        </div>

        {/* Right side: Export & + Upload Documents */}
        <div className="flex items-center gap-2">
          {/* Export Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setExportMenuOpen(!exportMenuOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200/80 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {exportMenuOpen && (
              <div className="absolute right-0 top-10 w-44 bg-white rounded-xl shadow-xl border border-slate-200 p-1 z-30 text-xs animate-in fade-in zoom-in-95 duration-150">
                <button
                  type="button"
                  onClick={() => exportAllFiltered('csv')}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  Export as CSV (.csv)
                </button>
                <button
                  type="button"
                  onClick={() => exportAllFiltered('json')}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  Export as JSON (.json)
                </button>
              </div>
            )}
          </div>

          {/* Upload Button */}
          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Documents</span>
          </button>

          {/* Context Panel Toggle */}
          <button
            type="button"
            onClick={() => setIsContextPanelOpen(!isContextPanelOpen)}
            className={`hidden lg:flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-xl border transition-colors cursor-pointer shadow-2xs ${
              isContextPanelOpen
                ? 'bg-[#0D7A53]/10 border-[#0D7A53]/30 text-[#0D7A53]'
                : 'bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50'
            }`}
            title={isContextPanelOpen ? 'Hide operational panel' : 'Show operational panel'}
          >
            {isContextPanelOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
            <span>Panel</span>
          </button>
        </div>
      </div>

      {/* 2. Processing Summary Bar (Compact inline summary, NOT large KPI cards!) */}
      <div className="flex-shrink-0 bg-white border border-slate-200/80 rounded-2xl p-2.5 shadow-2xs flex items-center justify-between gap-3 overflow-x-auto">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold px-1 text-[11px] uppercase tracking-wider">
            Pipeline Status:
          </span>

          {/* All */}
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === 'all'
                ? 'bg-slate-900 text-white font-semibold'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FileText className="w-3 h-3" />
            <span>{counts.all} Documents</span>
          </button>

          {/* Needs Review */}
          <button
            type="button"
            onClick={() => setStatusFilter('needs_review')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === 'needs_review'
                ? 'bg-amber-600 text-white font-semibold'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200/60'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>{counts.needs_review} Need Review</span>
          </button>

          {/* Ready */}
          <button
            type="button"
            onClick={() => setStatusFilter('ready')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === 'ready'
                ? 'bg-[#0D7A53] text-white font-semibold'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/60'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#0D7A53]" />
            <span>{counts.ready} Ready</span>
          </button>

          {/* Processing */}
          <button
            type="button"
            onClick={() => setStatusFilter('processing')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === 'processing'
                ? 'bg-blue-600 text-white font-semibold'
                : 'bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200/60'
            }`}
          >
            <RefreshCw className="w-3 h-3 text-blue-600 animate-spin" />
            <span>{counts.processing || 2} Processing</span>
          </button>

          {/* Approved */}
          <button
            type="button"
            onClick={() => setStatusFilter('approved')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === 'approved'
                ? 'bg-slate-800 text-white font-semibold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <CheckCircle2 className="w-3 h-3 text-slate-500" />
            <span>{counts.approved} Approved</span>
          </button>
        </div>

        {/* Quick jump to review queue */}
        {counts.needs_review > 0 && (
          <button
            type="button"
            onClick={() => navigate('/review')}
            className="text-xs font-semibold text-[#0D7A53] hover:underline whitespace-nowrap hidden md:inline-flex items-center gap-1 cursor-pointer pr-1"
          >
            <span>Open Review Queue ({counts.needs_review})</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* 3. Professional Workspace Filter Bar */}
      <div className="flex-shrink-0 bg-white border border-slate-200/80 rounded-2xl p-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 text-xs">
        {/* Left: Search + Filters */}
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search Input */}
          <div className="relative min-w-[220px] max-w-[320px] flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search filename, vendor, or invoice #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8.5 pr-3 py-1.5 text-xs bg-[#F8FAF8] border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0D7A53] focus:bg-white transition-colors"
            />
          </div>

          {/* Status Dropdown */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter documents by status"
              className="appearance-none bg-white border border-slate-200 rounded-xl pl-3 pr-7 py-1.5 text-xs text-slate-700 font-medium hover:border-slate-300 focus:outline-none focus:border-[#0D7A53] cursor-pointer"
            >
              <option value="all">All Statuses ({counts.all})</option>
              <option value="needs_review">Needs Review ({counts.needs_review})</option>
              <option value="ready">Ready ({counts.ready})</option>
              <option value="processing">Processing ({counts.processing || 2})</option>
              <option value="approved">Approved ({counts.approved})</option>
              <option value="failed">Failed ({counts.failed})</option>
            </select>
            <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Vendor Filter */}
          <div className="relative">
            <select
              value={vendorFilter}
              onChange={(e) => setVendorFilter(e.target.value)}
              aria-label="Filter documents by vendor"
              className="appearance-none bg-white border border-slate-200 rounded-xl pl-3 pr-7 py-1.5 text-xs text-slate-700 font-medium hover:border-slate-300 focus:outline-none focus:border-[#0D7A53] cursor-pointer max-w-[170px] truncate"
            >
              <option value="all">All Vendors</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.name}>
                  {v.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Date Range Filter */}
          <div className="relative">
            <select
              value={dateRangeFilter}
              onChange={(e) => setDateRangeFilter(e.target.value)}
              aria-label="Filter documents by date range"
              className="appearance-none bg-white border border-slate-200 rounded-xl pl-3 pr-7 py-1.5 text-xs text-slate-700 font-medium hover:border-slate-300 focus:outline-none focus:border-[#0D7A53] cursor-pointer"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
            <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Flagged Filter Pill */}
          <button
            type="button"
            onClick={() => setFlaggedOnly(!flaggedOnly)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
              flaggedOnly
                ? 'bg-amber-100 border-amber-300 text-amber-900'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            <span>Flagged ({counts.flagged})</span>
          </button>
        </div>

        {/* Right: View Toggle (Table / Grid) */}
        <div className="flex items-center gap-1 bg-[#F1F4F1] p-0.5 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Table View"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Grid View"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4. Main Content Workspace Area */}
      <div
        className={`flex-1 min-h-0 grid gap-3 lg:gap-3.5 items-stretch ${
          isContextPanelOpen
            ? 'grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_330px]'
            : 'grid-cols-1'
        }`}
      >
        {/* Main Documents Table/Grid Column */}
        <div className="h-full min-h-0 flex flex-col">
          {filteredDocuments.length === 0 ? (
            <div className="flex-1 flex items-center justify-center bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs">
              <EmptyState
                icon={<FileText className="w-8 h-8 text-slate-400" />}
                title="No Invoices Found"
                description="No documents matched your active search query or filter selection."
                action={{
                  label: 'Reset All Filters',
                  onClick: () => {
                    setSearch('');
                    setStatusFilter('all');
                    setVendorFilter('all');
                    setDateRangeFilter('all');
                    setFlaggedOnly(false);
                  }
                }}
              />
            </div>
          ) : viewMode === 'table' ? (
            <DocumentTable documents={paginatedDocuments} />
          ) : (
            /* Grid View */
            <div
              className={`flex-1 min-h-0 overflow-y-auto p-0.5 grid gap-2.5 sm:gap-3 content-start items-start ${
                isContextPanelOpen
                  ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
                  : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5'
              }`}
            >
              {paginatedDocuments.map((doc) => {
                const isNeedsReview = doc.status === 'needs_review';
                const unresolvedFlags = doc.flags.filter((f) => !f.resolved);

                return (
                  <div
                    key={doc.id}
                    onClick={() => navigate(isNeedsReview ? `/review/${doc.id}` : `/documents/${doc.id}`)}
                    className="p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 bg-white hover:border-[#0D7A53] hover:shadow-xs transition-all cursor-pointer flex flex-col gap-2.5 text-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="w-7 h-7 rounded-xl bg-[#F0F4F1] text-[#0D7A53] flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <StatusBadge status={doc.status} size="sm" />
                      </div>

                      <div className="font-semibold text-slate-900 truncate" title={doc.filename}>
                        {doc.filename}
                      </div>
                      <div className="text-slate-500 font-medium truncate mt-0.5">
                        {doc.vendor.name}
                      </div>

                      <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="font-mono text-slate-400">{doc.invoiceNumber.value || 'No Inv #'}</span>
                        <span className="font-mono font-bold text-slate-900 text-xs">
                          ${Number(doc.total.value).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                      <div className="flex items-center gap-1">
                        <ConfidenceIndicator confidence={doc.overallConfidence} size="sm" />
                        <span className="font-mono">{Math.round(doc.overallConfidence * 100)}%</span>
                      </div>

                      {isNeedsReview ? (
                        <span className="font-semibold text-[#0D7A53] flex items-center gap-0.5">
                          Review <ArrowRight className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="text-slate-400">View details →</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex-shrink-0 flex items-center justify-between pt-2 text-xs text-slate-500">
              <span>
                Page {page} of {totalPages} ({filteredDocuments.length} total)
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 5. Right Operational Context Panel (Desktop: column; Tablet/Mobile: stacks below) */}
        {isContextPanelOpen && (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3 lg:h-full lg:min-h-0 lg:flex lg:flex-col lg:overflow-y-auto pr-0.5">
            {/* Needs Attention Panel */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-2xs space-y-3 lg:flex-1 lg:min-h-[220px] lg:flex lg:flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span className="text-xs font-bold text-slate-900">Needs Attention</span>
                </div>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                  {counts.needs_review} Documents
                </span>
              </div>

              {attentionItems.length === 0 ? (
                <div className="text-xs text-slate-500 py-3 text-center lg:my-auto">
                  <CheckCircle2 className="w-5 h-5 text-[#0D7A53] mx-auto mb-1" />
                  No discrepancies detected.
                </div>
              ) : (
                <div className="space-y-2 lg:flex-1 lg:min-h-0 lg:overflow-y-auto pr-0.5">
                  {attentionItems.map((doc) => {
                    const flagMsg = doc.flags.find((f) => !f.resolved)?.message || 'Low extraction confidence';
                    const isArithmetic = doc.scenarioType === 'arithmetic_error';

                    return (
                      <div
                        key={doc.id}
                        onClick={() => navigate(`/review/${doc.id}`)}
                        className="p-2.5 rounded-xl border border-amber-200/70 bg-amber-50/40 hover:bg-amber-50 hover:border-amber-300 transition-all cursor-pointer group"
                      >
                        <div className="flex items-start justify-between gap-1 mb-1">
                          <span className="text-xs font-semibold text-slate-900 truncate" title={doc.filename}>
                            {doc.filename}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-slate-800 shrink-0">
                            ${Number(doc.total.value).toFixed(2)}
                          </span>
                        </div>

                        <div className="text-[11px] text-amber-800 flex items-center gap-1 font-medium leading-tight">
                          <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                          <span className="truncate">{flagMsg}</span>
                        </div>

                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                          <span>{doc.vendor.name}</span>
                          <span className="text-[#0D7A53] font-semibold group-hover:underline flex items-center gap-0.5">
                            Fix in Review →
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => navigate('/review')}
                className="w-full py-1.5 text-center text-xs font-semibold text-[#0D7A53] hover:bg-emerald-50 rounded-xl transition-colors cursor-pointer border border-emerald-200/60 flex-shrink-0 mt-auto"
              >
                Open Review Queue ({counts.needs_review}) →
              </button>
            </div>

            {/* Processing Pipeline Activity */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-2xs space-y-3 flex-shrink-0">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 text-[#0D7A53] animate-spin" />
                  <span className="text-xs font-bold text-slate-900">Processing Activity</span>
                </div>
                <span className="text-[10px] font-medium text-slate-400">Real-time</span>
              </div>

              {/* Workflow Pipeline Visualization (Subtle compact horizontal indicator) */}
              <div className="p-2.5 rounded-xl bg-[#F8FAF8] border border-slate-200/60 space-y-1.5 text-[10px]">
                <div className="font-semibold text-slate-700">Automated Pipeline:</div>
                <div className="flex items-center gap-1 text-slate-500 font-mono text-[9px] flex-wrap">
                  <span className="text-emerald-700 font-bold">Upload</span>
                  <span>→</span>
                  <span className="text-emerald-700 font-bold">OCR</span>
                  <span>→</span>
                  <span className="text-blue-600 font-bold animate-pulse">Extract</span>
                  <span>→</span>
                  <span className="text-amber-700 font-bold">Validate</span>
                  <span>→</span>
                  <span className="text-slate-700 font-bold">Ready</span>
                </div>
              </div>

              {/* In-Flight Pipeline Tasks */}
              <div className="space-y-2 text-xs">
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 text-[11px] truncate max-w-[140px]">
                      Acme_Supplies_Q3.pdf
                    </span>
                    <span className="text-[10px] text-blue-600 font-bold">Validating</span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-[#0D7A53] rounded-full w-4/5 animate-pulse" />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Reconciling line items</span>
                    <span>85%</span>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 text-[11px] truncate max-w-[140px]">
                      Apex_Aug_Billing.pdf
                    </span>
                    <span className="text-[10px] text-blue-600 font-bold">Extracting</span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full w-3/5 animate-pulse" />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Bounding box mapping</span>
                    <span>60%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
