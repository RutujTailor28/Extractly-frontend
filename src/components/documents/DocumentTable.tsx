"use client";

import React, { useState } from 'react';
import { DocumentRecord } from '../../types/document';
import { StatusBadge } from '../common/StatusBadge';
import { ConfidenceIndicator } from '../common/ConfidenceIndicator';
import { useAppStore } from '../../store/useAppStore';
import {
  FileText,
  AlertTriangle,
  ArrowRight,
  Download,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Check
} from 'lucide-react';

interface DocumentTableProps {
  documents: DocumentRecord[];
}

type SortField = 'createdAt' | 'total' | 'overallConfidence' | 'vendor' | 'invoiceDate';
type SortOrder = 'asc' | 'desc';

export const DocumentTable: React.FC<DocumentTableProps> = ({ documents }) => {
  const { navigate, approveDocument, addToast } = useAppStore();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const toggleSelectAll = () => {
    if (selectedIds.length === documents.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(documents.map((d) => d.id));
    }
  };

  const toggleSelectOne = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const sortedDocuments = [...documents].sort((a, b) => {
    let valA: any = a[sortField];
    let valB: any = b[sortField];

    if (sortField === 'total') {
      valA = Number(a.total.value) || 0;
      valB = Number(b.total.value) || 0;
    } else if (sortField === 'vendor') {
      valA = a.vendor.name.toLowerCase();
      valB = b.vendor.name.toLowerCase();
    } else if (sortField === 'invoiceDate') {
      valA = new Date(a.invoiceDate.value).getTime() || 0;
      valB = new Date(b.invoiceDate.value).getTime() || 0;
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const exportSelected = (format: 'csv' | 'json') => {
    const selectedDocs = documents.filter((d) => selectedIds.includes(d.id));
    if (format === 'json') {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(selectedDocs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `extractly-export-${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else {
      const headers = ['ID', 'Filename', 'Vendor', 'InvoiceNumber', 'Date', 'Total', 'Currency', 'Status', 'Confidence'];
      const rows = selectedDocs.map((d) => [
        d.id,
        d.filename,
        `"${d.vendor.name}"`,
        d.invoiceNumber.value,
        d.invoiceDate.value,
        d.total.value,
        d.currency,
        d.status,
        (d.overallConfidence * 100).toFixed(1)
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', encodeURI(csvContent));
      downloadAnchor.setAttribute('download', `extractly-export-${Date.now()}.csv`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }
    addToast({ title: 'Export Complete', message: `Exported ${selectedDocs.length} records.`, type: 'success' });
  };

  const handleBatchApprove = () => {
    selectedIds.forEach((id) => {
      approveDocument(id, 'Alex Morgan (Batch)');
    });
    setSelectedIds([]);
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2">
      {/* Batch Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="flex-shrink-0 flex items-center justify-between px-4 py-2 bg-white border border-[#0D7A53] text-slate-800 rounded-xl text-xs shadow-xs animate-in fade-in slide-in-from-top-1">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-2 h-2 rounded-full bg-[#0D7A53] animate-pulse" />
            <span className="text-[#0D7A53] font-semibold">{selectedIds.length} Invoices Selected</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportSelected('csv')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handleBatchApprove}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0D7A53] hover:bg-[#0A6544] text-white font-semibold text-xs cursor-pointer shadow-xs transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Batch Approve</span>
            </button>
          </div>
        </div>
      )}

      {/* Table Container Card - Fills available vertical space with internal scrolling */}
      <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs">
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto relative">
          <table className="w-full text-left border-collapse text-xs min-w-[720px]">
            <thead className="sticky top-0 bg-[#F8FAF8] z-10 shadow-[0_1px_0_0_#F1F5F9]">
              <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-semibold">
                <th className="py-3 px-3 w-10">
                  <input
                    type="checkbox"
                    checked={documents.length > 0 && selectedIds.length === documents.length}
                    onChange={toggleSelectAll}
                    aria-label="Select all documents"
                    className="rounded border-slate-300 text-[#0D7A53] focus:ring-0 cursor-pointer accent-[#0D7A53]"
                  />
                </th>
                <th className="py-3 px-3">Document</th>
                <th
                  onClick={() => handleSort('vendor')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-800"
                >
                  <div className="flex items-center gap-1">
                    <span>Vendor</span>
                    {sortField === 'vendor' && (sortOrder === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-[#0D7A53]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#0D7A53]" />)}
                  </div>
                </th>
                <th className="py-3 px-3">Invoice Number</th>
                <th
                  onClick={() => handleSort('invoiceDate')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-800"
                >
                  <div className="flex items-center gap-1">
                    <span>Date</span>
                    {sortField === 'invoiceDate' && (sortOrder === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-[#0D7A53]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#0D7A53]" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('total')}
                  className="py-3 px-3 text-right cursor-pointer hover:text-slate-800"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Amount</span>
                    {sortField === 'total' && (sortOrder === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-[#0D7A53]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#0D7A53]" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('overallConfidence')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-800"
                >
                  <div className="flex items-center gap-1">
                    <span>Confidence</span>
                    {sortField === 'overallConfidence' && (sortOrder === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-[#0D7A53]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#0D7A53]" />)}
                  </div>
                </th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Issues</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedDocuments.map((doc) => {
                const isSelected = selectedIds.includes(doc.id);
                const isNeedsReview = doc.status === 'needs_review';
                const unresolvedFlags = doc.flags.filter((f) => !f.resolved);

                return (
                  <tr
                    key={doc.id}
                    onClick={() => navigate(isNeedsReview ? `/review/${doc.id}` : `/documents/${doc.id}`)}
                    className={`h-12 transition-colors cursor-pointer group ${
                      isSelected
                        ? 'bg-emerald-50/50'
                        : isNeedsReview
                        ? 'hover:bg-amber-50/30'
                        : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="py-2.5 px-3" onClick={(e) => toggleSelectOne(doc.id, e)}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        aria-label={`Select ${doc.filename}`}
                        className="rounded border-slate-300 text-[#0D7A53] focus:ring-0 cursor-pointer accent-[#0D7A53]"
                      />
                    </td>

                    {/* Document filename */}
                    <td className="py-2.5 px-3 font-medium text-slate-800">
                      <div className="flex items-center gap-2 max-w-[200px]">
                        <div className="w-6 h-6 rounded-lg bg-[#F0F4F1] text-[#0D7A53] flex items-center justify-center shrink-0">
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <span className="truncate font-medium text-slate-900" title={doc.filename}>
                          {doc.filename}
                        </span>
                      </div>
                    </td>

                    {/* Vendor */}
                    <td className="py-2.5 px-3 text-slate-600">
                      <div className="truncate max-w-[150px] font-medium text-slate-800" title={doc.vendor.name}>
                        {doc.vendor.name}
                      </div>
                    </td>

                    {/* Invoice # */}
                    <td className="py-2.5 px-3 text-[11px] font-mono text-slate-600">
                      {doc.invoiceNumber.value || '—'}
                    </td>

                    {/* Date */}
                    <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap text-xs">
                      {formatDate(doc.invoiceDate.value)}
                    </td>

                    {/* Total */}
                    <td className="py-2.5 px-3 text-right font-bold font-mono text-slate-900 whitespace-nowrap">
                      ${Number(doc.total.value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* Confidence */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <ConfidenceIndicator confidence={doc.overallConfidence} size="sm" />
                        <span className="font-mono text-[11px] text-slate-600">
                          {Math.round(doc.overallConfidence * 100)}%
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <StatusBadge status={doc.status} size="sm" />
                    </td>

                    {/* Issues */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {unresolvedFlags.length > 0 ? (
                        <div className="flex items-center gap-1">
                          <span
                            className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/60 max-w-[150px] truncate"
                            title={unresolvedFlags.map((f) => f.message).join('\n')}
                          >
                            <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                            <span className="truncate">{unresolvedFlags[0].message}</span>
                          </span>
                          {unresolvedFlags.length > 1 && (
                            <span className="text-[10px] text-amber-700 bg-amber-100 px-1 py-0.2 rounded font-bold">
                              +{unresolvedFlags.length - 1}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-emerald-700 font-medium inline-flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>None</span>
                        </span>
                      )}
                    </td>

                    {/* Action Button */}
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      {isNeedsReview ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/review/${doc.id}`);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg text-white bg-[#0D7A53] hover:bg-[#0A6544] transition-colors cursor-pointer shadow-2xs"
                        >
                          <span>Review</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/documents/${doc.id}`);
                          }}
                          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#0D7A53] font-medium transition-colors cursor-pointer px-2 py-1 rounded-md hover:bg-slate-100"
                        >
                          <span>Details</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 border-t border-slate-100 bg-[#F8FAF8] flex items-center justify-between text-[11px] text-slate-500">
          <span>{documents.length} documents matching active filter</span>
          <span className="text-slate-400">Double-click or click Review to enter human verification</span>
        </div>
      </div>
    </div>
  );
};
