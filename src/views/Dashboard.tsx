"use client";

import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { MetricCard } from '../components/common/MetricCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfidenceIndicator } from '../components/common/ConfidenceIndicator';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Upload,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Download,
  Building2,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { documents, analytics, setUploadModalOpen, navigate, addToast } = useAppStore();

  const needsReviewDocs = documents.filter((d) => d.status === 'needs_review');
  const readyDocs = documents.filter((d) => d.status === 'ready');
  const approvedDocs = documents.filter((d) => d.status === 'approved');

  const totalSpend = documents.reduce((acc, d) => acc + (Number(d.total.value) || 0), 0);

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Document,Vendor,InvoiceNumber,Date,Total,Status,Confidence"]
          .concat(documents.map(d => `"${d.filename}","${d.vendor.name}","${d.invoiceNumber.value}","${d.invoiceDate.value}",${d.total.value},"${d.status}",${d.overallConfidence}`))
          .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `extractly_invoices_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast({ title: 'Export Generated', message: 'Invoice summary downloaded successfully.', type: 'success' });
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time invoice extraction, straight-through processing rates, and verification queue.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50/80 border border-slate-200/80 rounded-xl transition-all cursor-pointer shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Data</span>
          </button>

          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#0D7A53] hover:bg-[#0A6544] rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Documents</span>
          </button>
        </div>
      </div>

      {/* Key Metric Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <MetricCard
          title="Total Processed"
          value={documents.length}
          trend={{ value: 14.2, direction: 'up', label: 'this month' }}
          icon={<FileText className="w-4 h-4 text-[#0D7A53]" />}
        />
        <MetricCard
          title="Awaiting Review"
          value={needsReviewDocs.length}
          attention={needsReviewDocs.length > 0}
          trend={{ value: -4.5, direction: 'down', label: 'queue' }}
          icon={<AlertTriangle className="w-4 h-4 text-amber-500" />}
          onClick={() => navigate('/review')}
        />
        <MetricCard
          title="Straight-Through (STP)"
          value={`${analytics.straightThroughRate}%`}
          trend={{ value: 3.8, direction: 'up', label: 'auto-pilot' }}
          icon={<CheckCircle2 className="w-4 h-4 text-[#0D7A53]" />}
        />
        <MetricCard
          title="Avg Confidence"
          value={`${(analytics.averageConfidence * 100).toFixed(1)}%`}
          trend={{ value: 1.2, direction: 'up', label: 'model' }}
          icon={<TrendingUp className="w-4 h-4 text-[#0D7A53]" />}
        />
        <MetricCard
          title="Total Invoiced"
          value={`$${totalSpend.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
          trend={{ value: 8.6, direction: 'up', label: 'spend' }}
          icon={<DollarSign className="w-4 h-4 text-[#0D7A53]" />}
        />
      </div>

      {/* Main Grid: 2/3 Content & 1/3 Side Panel (Inspired by reference image) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Charts and Document Feed */}
        <div className="lg:col-span-2 space-y-6">
          {/* Daily Throughput Chart Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Ingestion Throughput & Automation Rate
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Daily extracted volume vs automated straight-through approvals
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0D7A53]" />
                  <span className="text-slate-600 font-medium">Processed</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                  <span className="text-slate-600 font-medium">Auto-Approved</span>
                </div>
              </div>
            </div>

            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.dailyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="processedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0D7A53" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#0D7A53" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="approvedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94A3B8' }} tickLine={false} axisLine={{ stroke: '#E2E8F0' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} tickLine={false} axisLine={{ stroke: '#E2E8F0' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      color: '#1E293B',
                      fontSize: '12px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="processed"
                    name="Processed"
                    stroke="#0D7A53"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#processedGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="approved"
                    name="Auto-Approved"
                    stroke="#0284c7"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#approvedGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Invoices Table Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Recent Invoices
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Latest processed receipts and invoices
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/documents')}
                className="text-xs font-semibold text-[#0D7A53] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View All Invoices</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-medium">
                    <th className="py-3 px-2">Document</th>
                    <th className="py-3 px-2">Vendor</th>
                    <th className="py-3 px-2">Invoice #</th>
                    <th className="py-3 px-2 text-right">Amount</th>
                    <th className="py-3 px-2">Confidence</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {documents.slice(0, 6).map((doc) => (
                    <tr
                      key={doc.id}
                      onClick={() => navigate(doc.status === 'needs_review' ? `/review/${doc.id}` : `/documents/${doc.id}`)}
                      className="h-12 hover:bg-slate-50/70 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-2 font-medium text-slate-800 max-w-[180px] truncate">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded bg-[#F0F4F1] text-[#0D7A53] flex items-center justify-center shrink-0">
                            <FileText className="w-3 h-3" />
                          </div>
                          <span className="truncate">{doc.filename}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-slate-600 max-w-[140px] truncate">
                        {doc.vendor.name}
                      </td>
                      <td className="py-2.5 px-2 text-slate-500 font-mono text-[11px]">
                        {doc.invoiceNumber.value}
                      </td>
                      <td className="py-2.5 px-2 text-right font-semibold text-slate-900">
                        ${Number(doc.total.value).toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2">
                        <ConfidenceIndicator confidence={doc.overallConfidence} size="sm" />
                      </td>
                      <td className="py-2.5 px-2">
                        <StatusBadge status={doc.status} size="sm" />
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        {doc.status === 'needs_review' ? (
                          <span className="inline-flex items-center gap-1 text-[#92400E] bg-[#FEF3C7] px-2.5 py-1 rounded-full font-semibold text-[11px] hover:bg-amber-200/70 transition-colors">
                            Review <ArrowRight className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="text-slate-400 hover:text-slate-700 text-xs font-medium">
                            Details →
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Operational Panels (Inspired by the Reference Image) */}
        <div className="space-y-6">
          {/* Operations Queue / Reminders Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-sm font-bold text-slate-900">
                Operations Queue
              </h2>
              <button
                type="button"
                onClick={() => navigate('/review')}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                title="Open Review Queue"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Item 1: Verification Queue */}
              <div
                onClick={() => navigate('/review')}
                className="p-3.5 rounded-xl border border-slate-100 bg-[#F8FAF8] hover:bg-[#F0F4F1] transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-slate-900">
                    Human Verification Queue
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {needsReviewDocs.length} invoices awaiting manual validation
                  </div>
                  {/* Avatar stack */}
                  <div className="flex items-center -space-x-1.5 pt-1">
                    <div className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[9px] font-bold flex items-center justify-center border-2 border-white">
                      AM
                    </div>
                    <div className="w-5 h-5 rounded-full bg-sky-500 text-white text-[9px] font-bold flex items-center justify-center border-2 border-white">
                      SJ
                    </div>
                    <div className="w-5 h-5 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center border-2 border-white">
                      KV
                    </div>
                  </div>
                </div>

                {/* Donut percentage indicator */}
                <div className="flex items-center gap-2">
                  <div className="relative w-10 h-10 flex items-center justify-center">
                    <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-200"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-[#0D7A53]"
                        strokeDasharray={`${analytics.straightThroughRate}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span className="absolute text-[10px] font-bold text-slate-700">
                      {analytics.straightThroughRate}%
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>

              {/* Item 2: High Value Invoices */}
              <div
                onClick={() => navigate('/documents')}
                className="p-3.5 rounded-xl border border-slate-100 bg-[#F8FAF8] hover:bg-[#F0F4F1] transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-slate-900">
                    High-Value Thresholds (&gt;$5k)
                  </div>
                  <div className="text-[11px] text-slate-500">
                    3 large transactions verified
                  </div>
                  <div className="text-[10px] text-[#0D7A53] font-semibold">
                    Total: $38,400.00
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#0D7A53] flex items-center justify-center font-bold text-xs">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>

              {/* Item 3: Due Soon Invoices */}
              <div
                onClick={() => navigate('/documents')}
                className="p-3.5 rounded-xl border border-slate-100 bg-[#F8FAF8] hover:bg-[#F0F4F1] transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-slate-900">
                    Due in &lt; 48 Hours
                  </div>
                  <div className="text-[11px] text-slate-500">
                    2 accounts payable deadlines
                  </div>
                  <div className="text-[10px] text-amber-700 font-medium">
                    Priority sync recommended
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
                    <Clock className="w-4 h-4" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Featured Highlight Card (Inspired by reference image's card preview) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
                Featured Extraction
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D7A53] bg-emerald-50 px-2 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3" />
                99.8% Conf
              </span>
            </div>

            {/* Document preview block */}
            <div className="relative rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200/60 p-4 mb-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-8 h-8 rounded-lg bg-[#0D7A53] text-white flex items-center justify-center font-bold text-xs mb-2 shadow-xs">
                    AWS
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    Amazon Web Services
                  </div>
                  <div className="text-xs text-slate-500">
                    Cloud Infrastructure
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-bold text-slate-900">
                    $14,820.00
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    INV-2026-9041
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-200/60 text-center">
                <div>
                  <div className="text-[10px] text-slate-400">Line Items</div>
                  <div className="text-xs font-bold text-slate-800">42 items</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Taxes</div>
                  <div className="text-xs font-bold text-slate-800">$1,185.60</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Status</div>
                  <div className="text-xs font-bold text-[#0D7A53]">Validated</div>
                </div>
              </div>
            </div>

            {/* Action pill */}
            <button
              type="button"
              onClick={() => navigate('/documents/doc-1')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#0D7A53] text-white text-xs font-semibold hover:bg-[#0A6544] transition-all cursor-pointer shadow-xs"
            >
              <span>Inspect Full OCR Output</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
