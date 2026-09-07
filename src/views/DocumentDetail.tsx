"use client";

import React, { useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfidenceIndicator } from '../components/common/ConfidenceIndicator';
import { EmptyState } from '../components/common/EmptyState';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { APP_CONFIG } from '../config/app.config';
import { documentRepository } from '../lib/repositories/document.repository';
import { integrationRepository } from '../lib/repositories/integration.repository';
import { getUserFacingErrorMessage } from '../lib/api/errors';
import {
  ArrowLeft,
  FileText,
  Clock,
  Download,
  CheckCircle2,
  AlertTriangle,
  Code,
  Building2,
  Calendar,
  DollarSign,
  Edit3,
  Send
} from 'lucide-react';

interface DocumentDetailProps {
  documentId: string;
}

export const DocumentDetail: React.FC<DocumentDetailProps> = ({ documentId }) => {
  const { documents, navigate, addToast } = useAppStore();
  const [activeTab, setActiveTab] = useState<'fields' | 'items' | 'history' | 'raw'>('fields');
  const [isLoading, setIsLoading] = useState(APP_CONFIG.USE_API);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (!APP_CONFIG.USE_API) {
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const full = await documentRepository.getDocument(documentId);
        if (cancelled || !full) return;
        const docs = useAppStore.getState().documents;
        const without = docs.filter((d) => d.id !== full.id);
        useAppStore.setState({ documents: [full, ...without] });
      } catch (err) {
        if (!cancelled) {
          addToast({
            title: 'Unable to load document',
            message: getUserFacingErrorMessage(err),
            type: 'error',
          });
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [documentId, addToast]);

  const doc = documents.find((d) => d.id === documentId);

  if (isLoading) {
    return (
      <div className="p-2">
        <SkeletonLoader rows={6} />
      </div>
    );
  }

  if (!doc) {
    return (
      <EmptyState
        icon={<FileText className="w-8 h-8 text-slate-400" />}
        title="Document Not Found"
        description="The requested document record does not exist or has been removed."
        action={{
          label: 'Back to Documents',
          onClick: () => navigate('/documents')
        }}
      />
    );
  }

  const exportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(doc, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${doc.filename.replace(/\.[^/.]+$/, '')}-extracted.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast({ title: 'JSON Exported', message: 'Document payload downloaded.', type: 'success' });
  };

  const sendToAccounting = async () => {
    setIsSending(true);
    try {
      const result = await integrationRepository.sendToAccounting(doc.id, 'mock');
      addToast({
        title: result.already_sent ? 'Already sent' : 'Sent to accounting',
        message: result.message,
        type: result.success ? 'success' : 'error',
      });
    } catch (err) {
      addToast({
        title: 'Integration failed',
        message: getUserFacingErrorMessage(err),
        type: 'error',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/documents')}
              className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer shrink-0 shadow-2xs"
              title="Back to Documents"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="truncate">
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-slate-900 truncate">
                  {doc.filename}
                </h1>
                <StatusBadge status={doc.status} size="sm" />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Source: <span className="font-medium text-slate-700 capitalize">{doc.source}</span> • Created: <span className="font-medium text-slate-700" suppressHydrationWarning>{new Date(doc.createdAt).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {doc.status === 'needs_review' && (
              <button
                type="button"
                onClick={() => navigate(`/review/${doc.id}`)}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Open in Review Workspace</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void sendToAccounting()}
              disabled={isSending || doc.status !== 'approved'}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer shadow-2xs disabled:opacity-40"
              title={doc.status !== 'approved' ? 'Approve document first' : 'Send to mock accounting'}
            >
              <Send className="w-3.5 h-3.5 text-slate-500" />
              <span>{isSending ? 'Sending…' : 'Send to Accounting'}</span>
            </button>

            <button
              type="button"
              onClick={exportJSON}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 bg-[#F8FAF8] p-1 rounded-xl border border-slate-200/80 w-fit">
        {[
          { key: 'fields', label: 'Extracted Fields' },
          { key: 'items', label: `Line Items (${doc.lineItems.length})` },
          { key: 'history', label: `Audit Trail (${doc.history.length})` },
          { key: 'raw', label: 'Raw Payload' }
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === tab.key
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'fields' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Vendor Details */}
          <div className="p-5 rounded-2xl border border-slate-200/80 bg-white space-y-3.5 shadow-xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-bold text-slate-800">
              <Building2 className="w-4 h-4 text-[#0D7A53]" />
              <span>Vendor Profile</span>
            </div>
            <div className="space-y-2.5 text-xs">
              <div>
                <span className="text-slate-400 font-medium block">Vendor Name</span>
                <span className="font-bold text-slate-900 text-sm">
                  {doc.vendor.name}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-medium block">Address</span>
                <span className="text-slate-700">
                  {doc.vendor.address || 'Standard Vendor Address'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-medium block">Tax / VAT ID</span>
                <span className="font-mono text-slate-700 font-medium">
                  {doc.vendor.taxId || 'Not Specified'}
                </span>
              </div>
            </div>
          </div>

          {/* Invoice Information */}
          <div className="p-5 rounded-2xl border border-slate-200/80 bg-white space-y-3.5 shadow-xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-bold text-slate-800">
              <Calendar className="w-4 h-4 text-[#0D7A53]" />
              <span>Invoice Specifications</span>
            </div>
            <div className="space-y-2.5 text-xs">
              <div>
                <span className="text-slate-400 font-medium block">Invoice Number</span>
                <span className="font-bold font-mono text-slate-900 text-sm">
                  {doc.invoiceNumber.value}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-medium block">Invoice Date</span>
                <span className="text-slate-700 font-medium">
                  {doc.invoiceDate.value}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-medium block">Payment Due Date</span>
                <span className="text-slate-700 font-medium">
                  {doc.dueDate?.value || '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Financials */}
          <div className="p-5 rounded-2xl border border-slate-200/80 bg-white space-y-3.5 shadow-xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-bold text-slate-800">
              <DollarSign className="w-4 h-4 text-[#0D7A53]" />
              <span>Financial Totals ({doc.currency})</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal:</span>
                <span className="font-mono font-medium text-slate-800">${Number(doc.subtotal.value).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Sales Tax:</span>
                <span className="font-mono font-medium text-slate-800">${Number(doc.tax.value).toFixed(2)}</span>
              </div>
              {doc.shipping && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Shipping:</span>
                  <span className="font-mono font-medium text-slate-800">${Number(doc.shipping.value).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2.5 border-t border-slate-100 text-sm font-bold text-slate-900">
                <span>Grand Total:</span>
                <span className="text-[#0D7A53] font-mono">${Number(doc.total.value).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Items */}
      {activeTab === 'items' && (
        <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-[#F8FAF8] text-slate-500 text-[11px] font-semibold">
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-center">Qty</th>
                <th className="py-3 px-4 text-right">Unit Price</th>
                <th className="py-3 px-4 text-right">Line Total</th>
                <th className="py-3 px-4 text-center">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {doc.lineItems.map((item, i) => (
                <tr key={i} className="hover:bg-slate-50/70 text-slate-700 transition-colors">
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {item.description}
                  </td>
                  <td className="py-3 px-4 text-center font-mono">{item.quantity}</td>
                  <td className="py-3 px-4 text-right font-mono">${item.unitPrice.toFixed(2)}</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                    ${item.total.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-block text-[11px] font-semibold text-[#0D7A53] bg-emerald-50 px-2 py-0.5 rounded-full">
                      {Math.round(item.confidence * 100)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Audit History */}
      {activeTab === 'history' && (
        <div className="p-5 rounded-2xl border border-slate-200/80 bg-white space-y-4 shadow-xs">
          <h3 className="text-xs font-bold text-slate-800 pb-2 border-b border-slate-100">
            Document Lifecycle & Audit Trail
          </h3>
          <div className="space-y-4 relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
            {doc.history.map((h, i) => (
              <div key={i} className="relative text-xs">
                <span className="absolute -left-6 top-1.5 w-2 h-2 rounded-full bg-[#0D7A53] ring-4 ring-emerald-50" />
                <div className="text-slate-900 font-semibold">{h.action}</div>
                <div className="text-slate-400 mt-0.5">
                  {new Date(h.timestamp).toLocaleString()} {h.user && `• by ${h.user}`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Raw JSON */}
      {activeTab === 'raw' && (
        <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-900 text-emerald-400 font-mono text-xs overflow-x-auto shadow-xs">
          <pre>{JSON.stringify(doc, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};
