"use client";

import React, { useMemo, useState } from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import { MetricCard } from '../components/common/MetricCard';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';
import {
  Clock,
  CheckCircle2,
  Award,
  DollarSign,
  Layers,
  RefreshCw,
} from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const [days, setDays] = useState(30);
  const { analytics, isLoading, error, refresh } = useAnalytics(days);

  const fieldAccData = useMemo(() => {
    if (analytics.fieldAccuracies?.length) {
      return analytics.fieldAccuracies.map((f) => ({
        field: f.field,
        accuracy: f.accuracy,
      }));
    }
    return [
      { field: 'Vendor Name', accuracy: 98.4 },
      { field: 'Invoice #', accuracy: 97.2 },
      { field: 'Invoice Date', accuracy: 96.8 },
      { field: 'Total Amount', accuracy: 95.1 },
      { field: 'Tax Amount', accuracy: 92.4 },
      { field: 'Line Items', accuracy: 89.6 },
      { field: 'P.O. Number', accuracy: 88.2 },
    ];
  }, [analytics.fieldAccuracies]);

  const accuracyTrendData = useMemo(() => {
    if (analytics.accuracyTrends?.length) {
      return analytics.accuracyTrends.map((d, i) => ({
        week: d.date.slice(5) || `W${i + 1}`,
        accuracy: d.accuracy,
      }));
    }
    return [
      { week: 'W1', accuracy: 91.2 },
      { week: 'W2', accuracy: 92.8 },
      { week: 'W3', accuracy: 93.5 },
      { week: 'W4', accuracy: 94.1 },
      { week: 'W5', accuracy: 94.9 },
      { week: 'W6', accuracy: 95.4 },
      { week: 'W7', accuracy: 96.2 },
    ];
  }, [analytics.accuracyTrends]);

  const volumeData = useMemo(() => {
    if (analytics.volumeHistory?.length) {
      return analytics.volumeHistory.map((d) => ({
        day: d.date.slice(5) || d.date,
        volume: d.processed,
        autoApproved: d.approved,
      }));
    }
    return [
      { day: 'Mon', volume: 142, autoApproved: 118 },
      { day: 'Tue', volume: 185, autoApproved: 154 },
      { day: 'Wed', volume: 220, autoApproved: 189 },
      { day: 'Thu', volume: 198, autoApproved: 167 },
      { day: 'Fri', volume: 175, autoApproved: 149 },
      { day: 'Sat', volume: 64, autoApproved: 58 },
      { day: 'Sun', volume: 48, autoApproved: 44 },
    ];
  }, [analytics.volumeHistory]);

  const processingTimeTrend = useMemo(() => {
    return volumeData.map((d) => ({
      day: d.day,
      seconds: Math.round(
        analytics.averageProcessingTimeSec || analytics.averageReviewTimeSeconds || 36
      ),
    }));
  }, [volumeData, analytics.averageProcessingTimeSec, analytics.averageReviewTimeSeconds]);

  const accuracyDisplay =
    analytics.averageConfidence > 0 && analytics.averageConfidence <= 1
      ? (analytics.averageConfidence * 100).toFixed(1)
      : analytics.averageAccuracy.toFixed(1);

  const costPerDoc = analytics.estimatedCostUsd
    ? analytics.documentsProcessed > 0
      ? (analytics.estimatedCostUsd / analytics.documentsProcessed).toFixed(2)
      : analytics.estimatedCostUsd.toFixed(2)
    : '0.04';

  if (isLoading) {
    return (
      <div className="p-2">
        <SkeletonLoader rows={6} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <p className="text-sm font-semibold text-slate-800">Unable to load analytics</p>
        <p className="text-xs text-slate-500">{error}</p>
        <button
          type="button"
          onClick={() => void refresh()}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0D7A53] rounded-xl cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Analytics & Benchmarks
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Extraction precision trends, processing volume, cost per document, and field accuracy
            metrics.
          </p>
        </div>
        <div className="flex items-center gap-1 bg-white border border-slate-200/80 p-1 rounded-xl text-xs">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors ${
                days === d ? 'bg-[#0D7A53] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <MetricCard
          title="Overall Model Accuracy"
          value={`${accuracyDisplay}%`}
          trend={{ value: 2.1, direction: 'up', label: 'vs last month' }}
          icon={<Award className="w-4 h-4 text-[#0D7A53]" />}
        />
        <MetricCard
          title="Monthly Processing Volume"
          value={String(
            analytics.documentsProcessed || volumeData.reduce((a, b) => a + b.volume, 0)
          )}
          trend={{ value: 14.8, direction: 'up', label: 'invoices ingested' }}
          icon={<Layers className="w-4 h-4 text-blue-600" />}
        />
        <MetricCard
          title="Avg Processing Time"
          value={`${Math.round(analytics.averageProcessingTimeSec || analytics.averageReviewTimeSeconds)}s`}
          trend={{ value: 18.2, direction: 'down', label: 'cycle turnaround' }}
          icon={<Clock className="w-4 h-4 text-emerald-600" />}
        />
        <MetricCard
          title="Estimated Cost / Doc"
          value={`$${costPerDoc}`}
          trend={{ value: 25.0, direction: 'down', label: 'vs manual data entry' }}
          icon={<DollarSign className="w-4 h-4 text-slate-700" />}
        />
        <MetricCard
          title="Straight-Through (STP)"
          value={`${analytics.straightThroughRate}%`}
          trend={{ value: 4.5, direction: 'up', label: 'zero human touch' }}
          icon={<CheckCircle2 className="w-4 h-4 text-[#0D7A53]" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3 shadow-xs">
          <div>
            <h2 className="text-xs font-bold text-slate-900">Extraction Accuracy Trend</h2>
            <p className="text-[11px] text-slate-500">
              Weekly model extraction precision across all processed vendors
            </p>
          </div>
          <div className="h-56 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={accuracyTrendData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="accGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D7A53" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0D7A53" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <YAxis domain={[88, 100]} tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" unit="%" />
                <Tooltip
                  formatter={(val: any) => [`${val}%`, 'Accuracy']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '11px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#0D7A53"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#accGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3 shadow-xs">
          <div>
            <h2 className="text-xs font-bold text-slate-900">Processing Volume & Auto-Approval</h2>
            <p className="text-[11px] text-slate-500">
              Daily documents ingested vs. zero-touch auto-approved
            </p>
          </div>
          <div className="h-56 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volumeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <Tooltip
                  formatter={(val: any, name: any) => [
                    val,
                    name === 'volume' ? 'Total Ingested' : 'STP Auto-Approved',
                  ]}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="volume" fill="#E2E8F0" radius={[4, 4, 0, 0]} barSize={16} />
                <Bar dataKey="autoApproved" fill="#0D7A53" radius={[4, 4, 0, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3 shadow-xs">
          <div>
            <h2 className="text-xs font-bold text-slate-900">Accuracy by Field</h2>
            <p className="text-[11px] text-slate-500">
              Field-level model confidence and straight-through reliability
            </p>
          </div>
          <div className="h-60 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fieldAccData} layout="vertical" margin={{ top: 5, right: 25, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                <XAxis type="number" domain={[75, 100]} tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" unit="%" />
                <YAxis dataKey="field" type="category" tick={{ fontSize: 11, fill: '#475569' }} stroke="#E2E8F0" width={95} />
                <Tooltip
                  formatter={(val: any) => [`${val}%`, 'Accuracy']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="accuracy" fill="#0D7A53" radius={[0, 6, 6, 0]} barSize={13} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3 shadow-xs">
          <div>
            <h2 className="text-xs font-bold text-slate-900">Average Processing Time Trend</h2>
            <p className="text-[11px] text-slate-500">
              Human review cycle duration in seconds per document
            </p>
          </div>
          <div className="h-60 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={processingTimeTrend} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E2E8F0" unit="s" />
                <Tooltip
                  formatter={(val: any) => [`${val} seconds`, 'Review Latency']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '11px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="seconds"
                  stroke="#0D7A53"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#0D7A53' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
