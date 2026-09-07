"use client";

import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { DocumentViewer } from '../components/review/DocumentViewer';
import { ReviewForm } from '../components/review/ReviewForm';
import { LineItemsTable } from '../components/review/LineItemsTable';
import { ApproveConfirmModal } from '../components/review/ApproveConfirmModal';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfidenceIndicator } from '../components/common/ConfidenceIndicator';
import { EmptyState } from '../components/common/EmptyState';
import { LineItem } from '../types/document';
import {
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  HelpCircle,
  FileCheck,
  Save,
  Check
} from 'lucide-react';

interface ReviewWorkspaceProps {
  documentId?: string;
}

export const ReviewWorkspace: React.FC<ReviewWorkspaceProps> = ({ documentId }) => {
  const {
    documents,
    currentDocument,
    selectDocument,
    updateDocumentField,
    updateDocumentLineItems,
    resolveFlag,
    autoFixArithmetic,
    approveDocument,
    reExtractDocument,
    saveDocumentChanges,
    navigate,
    setShortcutsOpen,
    addToast
  } = useAppStore();

  const [activeField, setActiveField] = useState<string | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isReExtracting, setIsReExtracting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Queue of documents needing review
  const reviewQueue = documents.filter((d) => d.status === 'needs_review');

  // Load full review payload in API mode
  useEffect(() => {
    if (!documentId) return;
    let cancelled = false;
    (async () => {
      try {
        const { documentRepository } = await import('../lib/repositories/document.repository');
        const { APP_CONFIG } = await import('../config/app.config');
        if (!APP_CONFIG.USE_API) {
          selectDocument(documentId);
          return;
        }
        const full = await documentRepository.getDocument(documentId);
        if (cancelled || !full) return;
        const docs = useAppStore.getState().documents;
        const without = docs.filter((d) => d.id !== full.id);
        useAppStore.setState({ documents: [full, ...without], currentDocument: full });
      } catch {
        selectDocument(documentId);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [documentId, selectDocument]);

  // Select document based on prop or fallback to first needs_review doc
  useEffect(() => {
    if (documentId) {
      selectDocument(documentId);
    } else if (reviewQueue.length > 0) {
      selectDocument(reviewQueue[0].id);
    } else if (documents.length > 0) {
      selectDocument(documents[0].id);
    }
  }, [documentId, documents.length]);

  const doc = currentDocument || (documentId ? documents.find((d) => d.id === documentId) : reviewQueue[0]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + Enter to Approve
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleApproveClick();
      }
      // Ctrl/Cmd + S to Save Changes
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveChanges();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [doc]);

  if (!doc) {
    return (
      <div className="py-12">
        <EmptyState
          icon={<FileCheck className="w-10 h-10 text-[#0D7A53]" />}
          title="Review Queue is Empty!"
          description="All ingested invoices and receipts have been successfully verified and approved."
          action={{
            label: 'Back to Documents',
            onClick: () => navigate('/documents')
          }}
        />
      </div>
    );
  }

  const queueIndex = reviewQueue.findIndex((d) => d.id === doc.id);
  const unresolvedFlags = doc.flags.filter((f) => !f.resolved);

  const handlePrevDoc = () => {
    if (queueIndex > 0) {
      const prevDoc = reviewQueue[queueIndex - 1];
      navigate(`/review/${prevDoc.id}`);
    }
  };

  const handleNextDoc = () => {
    if (queueIndex < reviewQueue.length - 1) {
      const nextDoc = reviewQueue[queueIndex + 1];
      navigate(`/review/${nextDoc.id}`);
    }
  };

  const handleSaveChanges = async () => {
    try {
      await saveDocumentChanges(doc.id);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
      addToast({
        title: 'Changes Saved',
        message: `Adjustments to ${doc.filename} have been recorded.`,
        type: 'success'
      });
    } catch (err) {
      const { getUserFacingErrorMessage } = await import('../lib/api/errors');
      addToast({
        title: 'Save failed',
        message: getUserFacingErrorMessage(err),
        type: 'error'
      });
    }
  };

  const handleApproveClick = () => {
    if (unresolvedFlags.length > 0) {
      setIsConfirmModalOpen(true);
    } else {
      void executeApprove();
    }
  };

  const executeApprove = async () => {
    try {
      // Pass force when validation issues are visible so backend accepts the acknowledge flow
      await approveDocument(doc.id, 'Alex Morgan (Auditor)', {
        force: unresolvedFlags.length > 0,
      });
      const remaining = reviewQueue.filter((d) => d.id !== doc.id);
      if (remaining.length > 0) {
        navigate(`/review/${remaining[0].id}`);
      } else {
        navigate('/review');
      }
    } catch {
      // toast already shown by store
    }
  };

  const handleReExtract = async () => {
    setIsReExtracting(true);
    await reExtractDocument(doc.id);
    setIsReExtracting(false);
  };

  const handleSyncSubtotal = () => {
    autoFixArithmetic(doc.id);
    addToast({ title: 'Subtotal Reconciled', message: 'Extracted subtotal synchronized with line items sum.', type: 'info' });
  };

  const handleUpdateLineItems = (items: LineItem[]) => {
    updateDocumentLineItems(doc.id, items);
  };

  const handleFieldChange = (fieldKey: string, value: any) => {
    updateDocumentField(doc.id, fieldKey as any, value);
  };

  return (
    <div className="space-y-4">
      {/* 1. TOP BAR */}
      <div className="bg-white border border-slate-200/80 rounded-2xl px-4 py-3 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Left: ← Back to Documents & Document Name + Status */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/documents')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/80 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer shrink-0 shadow-2xs text-xs font-semibold"
              title="Return to Documents workspace"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
              <span>Back to Documents</span>
            </button>

            <div className="h-5 w-px bg-slate-200 hidden sm:block" />

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight truncate">
                  {doc.filename}
                </h1>
                <StatusBadge status={doc.status} size="sm" />
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                <span className="font-semibold text-slate-800 truncate">{doc.vendor.name}</span>
                <span>•</span>
                <span className="font-mono text-slate-600">{doc.invoiceNumber.value || 'No Inv #'}</span>
                <span>•</span>
                <ConfidenceIndicator confidence={doc.overallConfidence} size="sm" />
              </div>
            </div>
          </div>

          {/* Center Queue Pager (if multiple in review) */}
          {reviewQueue.length > 1 && (
            <div className="flex items-center gap-2 bg-[#F8FAF8] px-3 py-1 rounded-xl border border-slate-200/70 text-xs self-start md:self-center">
              <span className="text-slate-400 font-medium">Queue:</span>
              <span className="font-semibold text-slate-800">
                {queueIndex >= 0 ? `${queueIndex + 1} of ${reviewQueue.length}` : `${reviewQueue.length} pending`}
              </span>
              <div className="flex items-center gap-0.5 ml-1">
                <button
                  type="button"
                  disabled={queueIndex <= 0}
                  onClick={handlePrevDoc}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  title="Previous in queue"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={queueIndex < 0 || queueIndex >= reviewQueue.length - 1}
                  onClick={handleNextDoc}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  title="Next in queue"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Right Actions: Save Changes & Approve */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isReExtracting}
              onClick={handleReExtract}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200/80 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer shadow-2xs"
              title="Re-run AI OCR extraction"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isReExtracting ? 'animate-spin' : ''}`} />
              <span>{isReExtracting ? 'Extracting...' : 'Re-extract'}</span>
            </button>

            {/* Save Changes Button */}
            <button
              type="button"
              onClick={handleSaveChanges}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200/80 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer shadow-2xs"
            >
              {isSaved ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0D7A53]" />
                  <span className="text-[#0D7A53]">Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 text-slate-500" />
                  <span>Save Changes</span>
                </>
              )}
            </button>

            {/* Approve Button */}
            <button
              type="button"
              onClick={handleApproveClick}
              className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer shadow-xs ${
                unresolvedFlags.length > 0
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-[#0D7A53] hover:bg-[#0A6544]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Approve</span>
              <kbd className="hidden sm:inline text-[10px] bg-black/20 text-white px-1.5 py-0.2 rounded ml-1 font-mono">
                ⌘⏎
              </kbd>
            </button>
          </div>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE: LEFT (approx 55%) & RIGHT (approx 45%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[540px] lg:h-[calc(100vh-260px)] lg:min-h-[580px] lg:max-h-[850px]">
        {/* LEFT (approximately 55% / 7 cols): Document Viewer */}
        <div className="lg:col-span-7 h-full min-h-[460px] lg:min-h-0">
          <DocumentViewer
            document={doc}
            activeField={activeField}
            onSelectField={(key) => setActiveField(key)}
            onHoverField={(key) => setActiveField(key)}
          />
        </div>

        {/* RIGHT (approximately 45% / 5 cols): Extracted Data Form */}
        <div className="lg:col-span-5 h-full min-h-[460px] lg:min-h-0">
          <ReviewForm
            document={doc}
            activeField={activeField}
            onSelectField={(key) => setActiveField(key)}
            onHoverField={(key) => setActiveField(key)}
            onUpdateField={handleFieldChange}
            onAutoFixArithmetic={handleSyncSubtotal}
            onResolveFlag={(flagId) => resolveFlag(doc.id, flagId)}
          />
        </div>
      </div>

      {/* 3. BOTTOM SECTION: Line Items (Editable table) + Validation Summary */}
      <div>
        <LineItemsTable
          document={doc}
          lineItems={doc.lineItems}
          currency={doc.currency}
          onUpdateLineItems={handleUpdateLineItems}
          onSyncSubtotalWithItems={handleSyncSubtotal}
          onHoverItem={(fieldKey) => setActiveField(fieldKey)}
          onSelectItem={(fieldKey) => setActiveField(fieldKey)}
          activeField={activeField}
        />
      </div>

      {/* Approve Confirmation Modal for Unresolved Discrepancies */}
      <ApproveConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirmApprove={executeApprove}
        unresolvedFlags={unresolvedFlags}
        documentName={doc.filename}
      />
    </div>
  );
};
