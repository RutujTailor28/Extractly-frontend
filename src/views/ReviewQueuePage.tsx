"use client";

import React, { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { DocumentRecord } from '../types/document';
import { ConfidenceIndicator } from '../components/common/ConfidenceIndicator';
import { EmptyState } from '../components/common/EmptyState';
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Filter,
  CheckCheck,
  Building2,
  Search,
  Sparkles,
  ShieldAlert,
  FastForward,
  Info
} from 'lucide-react';

export const ReviewQueuePage: React.FC = () => {
  const { documents, approveDocument, navigate, addToast } = useAppStore();

  const [issueFilter, setIssueFilter] = useState<'all' | 'arithmetic' | 'confidence' | 'duplicate' | 'missing'>('all');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);

  // Filter to documents requiring human review
  const queueDocs = useMemo(() => {
    return documents.filter((d) => d.status === 'needs_review');
  }, [documents]);

  const getPriority = (doc: DocumentRecord): { level: 'Critical' | 'High' | 'Medium' | 'Low'; color: string; bg: string } => {
    const hasCritical = doc.flags.some((f) => f.severity === 'critical' && !f.resolved);
    const hasWarning = doc.flags.some((f) => f.severity === 'warning' && !f.resolved);

    if (hasCritical) {
      return { level: 'Critical', color: 'text-rose-700', bg: 'bg-rose-50 border-rose-200' };
    }
    if (hasWarning || doc.scenarioType === 'arithmetic_error') {
      return { level: 'High', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' };
    }
    if (doc.overallConfidence < 0.8) {
      return { level: 'Medium', color: 'text-amber-600', bg: 'bg-amber-50/60 border-amber-100' };
    }
    return { level: 'Low', color: 'text-slate-600', bg: 'bg-slate-100 border-slate-200' };
  };

  const getWaitingTime = (createdAt: string) => {
    try {
      const created = new Date(createdAt).getTime();
      const now = Date.now();
      const diffMinutes = Math.max(1, Math.floor((now - created) / (1000 * 60)));
      if (diffMinutes < 60) return `${diffMinutes}m ago`;
      const diffHours = Math.floor(diffMinutes / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    } catch {
      return 'Recent';
    }
  };

  const filteredQueue = useMemo(() => {
    return queueDocs.filter((doc) => {
      // Search
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = doc.filename.toLowerCase().includes(q);
        const matchVendor = doc.vendor.name.toLowerCase().includes(q);
        const matchInv = doc.invoiceNumber.value.toLowerCase().includes(q);
        if (!matchName && !matchVendor && !matchInv) return false;
      }

      // Issue filter
      if (issueFilter === 'arithmetic') {
        return doc.flags.some((f) => f.type === 'arithmetic_mismatch') || doc.scenarioType === 'arithmetic_error';
      }
      if (issueFilter === 'confidence') {
        return doc.overallConfidence < 0.85 || doc.flags.some((f) => f.type === 'low_confidence');
      }
      if (issueFilter === 'duplicate') {
        return doc.flags.some((f) => f.type === 'possible_duplicate') || doc.scenarioType === 'duplicate';
      }
      if (issueFilter === 'missing') {
        return doc.flags.some((f) => f.type === 'missing_required_field') || (doc.scenarioType as string) === 'missing_fields';
      }

      return true;
    });
  }, [queueDocs, search, issueFilter]);

  const handleSkip = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSkippedIds((prev) => [...prev, id]);
    addToast({ title: 'Document Deferred', message: 'Moved to the back of the verification queue.', type: 'info' });
  };

  const handleInlineApprove = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    approveDocument(id, 'Alex Morgan (Quick Review)');
    addToast({ title: 'Document Approved', message: `${name} approved and queued for export.`, type: 'success' });
  };

  const handleBatchApprove = () => {
    selectedIds.forEach((id) => {
      approveDocument(id, 'Alex Morgan (Queue Batch)');
    });
    addToast({ title: 'Batch Approved', message: `${selectedIds.length} documents approved.`, type: 'success' });
    setSelectedIds([]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredQueue.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredQueue.map((d) => d.id));
    }
  };

  const toggleSelectOne = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  // Re-order so skipped items appear at the end
  const sortedQueue = [...filteredQueue].sort((a, b) => {
    const aSkipped = skippedIds.includes(a.id);
    const bSkipped = skippedIds.includes(b.id);
    if (aSkipped && !bSkipped) return 1;
    if (!aSkipped && bSkipped) return -1;
    return 0;
  });

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Review Queue
            </h1>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
              {queueDocs.length} Pending
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Documents requiring human verification.
          </p>
        </div>

        {queueDocs.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/review/${queueDocs[0].id}`)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] rounded-xl transition-all cursor-pointer shadow-xs"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>Start Review Session</span>
            </button>
          </div>
        )}
      </div>

      {/* Queue Progress & Burn-down Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="font-bold text-slate-900">
              {queueDocs.length} Items In Work Queue
            </span>
          </div>
          <span className="text-slate-300 hidden sm:inline">|</span>
          <div className="flex items-center gap-1.5 text-slate-500">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Estimated completion time:</span>
            <span className="font-semibold text-slate-800">
              ~{Math.max(2, queueDocs.length * 1.5)} minutes
            </span>
          </div>
        </div>

        {/* Issue Type Quick Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All Issues', count: queueDocs.length },
            {
              id: 'arithmetic',
              label: 'Arithmetic Mismatches',
              count: queueDocs.filter(
                (d) => d.flags.some((f) => f.type === 'arithmetic_mismatch') || d.scenarioType === 'arithmetic_error'
              ).length
            },
            {
              id: 'confidence',
              label: 'Low OCR Score',
              count: queueDocs.filter(
                (d) => d.overallConfidence < 0.85 || d.flags.some((f) => f.type === 'low_confidence')
              ).length
            },
            {
              id: 'duplicate',
              label: 'Duplicate Alerts',
              count: queueDocs.filter(
                (d) => d.flags.some((f) => f.type === 'possible_duplicate') || d.scenarioType === 'duplicate'
              ).length
            }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setIssueFilter(tab.id as any)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                issueFilter === tab.id
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Search & Batch Actions Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter queue by document, vendor, invoice #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8.5 pr-3 py-1.5 text-xs bg-white border border-slate-200/80 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0D7A53] focus:ring-1 focus:ring-[#0D7A53] shadow-2xs"
          />
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#0D7A53]">
              {selectedIds.length} Selected
            </span>
            <button
              type="button"
              onClick={handleBatchApprove}
              className="flex items-center gap-1 px-3 py-1.5 bg-[#0D7A53] hover:bg-[#0A6544] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer shadow-xs"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Batch Approve</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Review Queue Table */}
      {sortedQueue.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-8 h-8 text-[#0D7A53]" />}
          title="Review Queue is Clear"
          description="There are currently no documents requiring manual intervention or human verification."
          action={{
            label: 'View All Documents',
            onClick: () => navigate('/documents')
          }}
        />
      ) : (
        <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-[#F8FAF8] text-slate-500 text-[11px] font-semibold">
                  <th className="py-3 px-3 w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === sortedQueue.length && sortedQueue.length > 0}
                      onChange={toggleSelectAll}
                      aria-label="Select all in queue"
                      className="rounded border-slate-300 text-[#0D7A53] focus:ring-0 cursor-pointer accent-[#0D7A53]"
                    />
                  </th>
                  <th className="py-3 px-3 w-24">Priority</th>
                  <th className="py-3 px-3">Document</th>
                  <th className="py-3 px-3">Vendor</th>
                  <th className="py-3 px-3">Confidence</th>
                  <th className="py-3 px-3">Discrepancy / Issues</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 px-3 text-center">Waiting Time</th>
                  <th className="py-3 px-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedQueue.map((doc) => {
                  const priority = getPriority(doc);
                  const isSelected = selectedIds.includes(doc.id);
                  const isSkipped = skippedIds.includes(doc.id);
                  const unresolvedFlags = doc.flags.filter((f) => !f.resolved);

                  return (
                    <tr
                      key={doc.id}
                      onClick={() => navigate(`/review/${doc.id}`)}
                      className={`h-13 transition-colors cursor-pointer group ${
                        isSelected
                          ? 'bg-emerald-50/50'
                          : isSkipped
                          ? 'bg-slate-50/50 opacity-70'
                          : 'hover:bg-[#F8FAF8]'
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

                      {/* Priority */}
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${priority.bg} ${priority.color}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {priority.level}
                        </span>
                      </td>

                      {/* Document */}
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        <div className="flex items-center gap-2 max-w-[200px]">
                          <div className="w-6 h-6 rounded-lg bg-[#F0F4F1] text-[#0D7A53] flex items-center justify-center shrink-0">
                            <FileText className="w-3.5 h-3.5" />
                          </div>
                          <div className="truncate">
                            <span className="truncate block font-semibold" title={doc.filename}>
                              {doc.filename}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {doc.invoiceNumber.value}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Vendor */}
                      <td className="py-2.5 px-3 text-slate-700">
                        <div className="font-semibold text-slate-900 truncate max-w-[160px]">
                          {doc.vendor.name}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {doc.vendor.address ? doc.vendor.address.split(',')[0] : 'Vendor Profile'}
                        </div>
                      </td>

                      {/* Confidence */}
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <ConfidenceIndicator confidence={doc.overallConfidence} size="sm" />
                          <span className="font-mono text-xs font-semibold text-slate-700">
                            {Math.round(doc.overallConfidence * 100)}%
                          </span>
                        </div>
                      </td>

                      {/* Issues / Flags */}
                      <td className="py-2.5 px-3">
                        {unresolvedFlags.length > 0 ? (
                          <div className="flex flex-col gap-1 max-w-[280px]">
                            {unresolvedFlags.map((flag) => (
                              <div
                                key={flag.id}
                                className="flex items-center gap-1 text-[11px] text-amber-800 bg-amber-50/90 border border-amber-200/80 px-2 py-0.5 rounded-lg truncate"
                                title={flag.message}
                              >
                                <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                                <span className="truncate">{flag.message}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500 italic">
                            Confidence threshold check
                          </span>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                        ${Number(doc.total.value).toFixed(2)}
                      </td>

                      {/* Waiting Time */}
                      <td className="py-2.5 px-3 text-center text-slate-500 font-medium">
                        <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                          {getWaitingTime(doc.createdAt)}
                        </span>
                      </td>

                      {/* Quick Actions */}
                      <td className="py-2.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => handleSkip(doc.id, e)}
                            className="px-2.5 py-1 text-[11px] font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                            title="Defer to back of queue"
                          >
                            Skip
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleInlineApprove(doc.id, doc.filename, e)}
                            className="px-2.5 py-1 text-[11px] font-medium text-[#0D7A53] bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                            title="Quick Approve"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/review/${doc.id}`)}
                            className="flex items-center gap-1 px-3 py-1 text-[11px] font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] rounded-lg transition-colors cursor-pointer shadow-2xs"
                          >
                            <span>Review</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
