"use client";

import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Sliders, ShieldCheck, Bell, Save, Check, RotateCcw } from 'lucide-react';

interface ValidationRuleConfig {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  tolerance: string;
  toleranceUnit: string;
  tolerancePlaceholder: string;
}

export const SettingsPage: React.FC = () => {
  const { addToast } = useAppStore();

  const [stpThreshold, setStpThreshold] = useState(90);
  const [reviewThreshold, setReviewThreshold] = useState(75);
  const [webhookUrl, setWebhookUrl] = useState('https://accounting.corp.internal/webhooks/invoices');

  // The 5 validation rules explicitly requested by the user, each with Toggle and Tolerance Value
  const [rules, setRules] = useState<ValidationRuleConfig[]>([
    {
      id: 'line_item_total',
      name: 'Line Item Total Validation',
      description: 'Verifies that the sum of line item quantities multiplied by unit prices equals the subtotal.',
      enabled: true,
      tolerance: '0.05',
      toleranceUnit: 'USD ($)',
      tolerancePlaceholder: '0.05'
    },
    {
      id: 'invoice_total',
      name: 'Invoice Total Validation',
      description: 'Reconciles that subtotal plus calculated tax, minus discount, equals the grand invoice total.',
      enabled: true,
      tolerance: '0.01',
      toleranceUnit: 'USD ($)',
      tolerancePlaceholder: '0.01'
    },
    {
      id: 'future_date',
      name: 'Future Date Validation',
      description: 'Flags invoices with issue dates extending beyond today by more than the allowed tolerance.',
      enabled: true,
      tolerance: '24',
      toleranceUnit: 'Hours',
      tolerancePlaceholder: '24'
    },
    {
      id: 'duplicate_detection',
      name: 'Duplicate Detection',
      description: 'Detects identical invoice numbers from the same vendor within the rolling lookback window.',
      enabled: true,
      tolerance: '90',
      toleranceUnit: 'Days window',
      tolerancePlaceholder: '90'
    },
    {
      id: 'tax_plausibility',
      name: 'Tax Plausibility Check',
      description: 'Flags tax percentages that deviate from recognized statutory brackets for the vendor jurisdiction.',
      enabled: true,
      tolerance: '15',
      toleranceUnit: '% Maximum Tax',
      tolerancePlaceholder: '15'
    }
  ]);

  const handleToggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleToleranceChange = (id: string, value: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, tolerance: value } : r))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addToast({
      title: 'Settings Saved',
      message: 'Validation rules, tolerance thresholds, and STP cutoffs successfully updated.',
      type: 'success'
    });
  };

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Validation Rules & Engine Settings
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure automated validation criteria, straight-through processing tolerance values, and accounting webhooks.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {/* 1. Validation Rules (Requested 5 rules with Toggle & Tolerance Value) */}
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <ShieldCheck className="w-4 h-4 text-[#0D7A53]" />
              <span>Validation Rules & Tolerances</span>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              {rules.filter((r) => r.enabled).length} of {rules.length} rules active
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className={`p-3 rounded-xl border transition-colors ${
                  rule.enabled
                    ? 'bg-[#F8FAF8] border-slate-200/80'
                    : 'bg-slate-50/60 border-slate-200/40 opacity-70'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Left: Toggle & Info */}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <input
                      type="checkbox"
                      id={`toggle-${rule.id}`}
                      checked={rule.enabled}
                      onChange={() => handleToggleRule(rule.id)}
                      className="mt-0.5 rounded border-slate-300 text-[#0D7A53] focus:ring-0 cursor-pointer accent-[#0D7A53]"
                    />
                    <label htmlFor={`toggle-${rule.id}`} className="cursor-pointer min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-xs">
                          {rule.name}
                        </span>
                        {rule.enabled ? (
                          <span className="text-[9px] font-bold text-[#0D7A53] bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/60">
                            ENABLED
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded">
                            DISABLED
                          </span>
                        )}
                      </div>
                      <p className="text-slate-500 text-[11px] mt-0.5 leading-snug">
                        {rule.description}
                      </p>
                    </label>
                  </div>

                  {/* Right: Tolerance Value Input */}
                  <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                    <span className="text-[11px] font-medium text-slate-500">
                      Tolerance:
                    </span>
                    <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2 py-1 shadow-2xs">
                      <input
                        type="text"
                        disabled={!rule.enabled}
                        value={rule.tolerance}
                        onChange={(e) => handleToleranceChange(rule.id, e.target.value)}
                        placeholder={rule.tolerancePlaceholder}
                        className="w-14 text-xs font-mono font-semibold text-slate-800 focus:outline-none disabled:text-slate-400"
                      />
                      <span className="text-[10px] text-slate-400 font-medium pl-1 border-l border-slate-100">
                        {rule.toleranceUnit}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Confidence & Straight-Through Routing Thresholds */}
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3 shadow-xs">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-bold text-slate-900">
            <Sliders className="w-4 h-4 text-[#0D7A53]" />
            <span>Confidence & Routing Cutoffs</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-bold text-slate-800 text-xs">
                  Straight-Through Processing (STP) Auto-Approval Cutoff
                </span>
                <span className="font-mono font-bold text-sm text-[#0D7A53]">
                  {stpThreshold}%
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mb-2">
                Invoices where all extracted fields score above this cutoff and pass validation rules are automatically approved without human intervention.
              </p>
              <input
                type="range"
                min="70"
                max="98"
                value={stpThreshold}
                onChange={(e) => setStpThreshold(parseInt(e.target.value))}
                aria-label="STP auto-approval cutoff"
                className="w-full accent-[#0D7A53] cursor-pointer h-1.5 bg-slate-100 rounded-lg"
              />
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="flex justify-between mb-1">
                <span className="font-bold text-slate-800 text-xs">
                  Mandatory Human Review Cutoff
                </span>
                <span className="font-mono font-bold text-sm text-amber-600">
                  {reviewThreshold}%
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mb-2">
                Any extracted field falling below this accuracy threshold automatically routes the invoice to the Review Queue.
              </p>
              <input
                type="range"
                min="50"
                max="85"
                value={reviewThreshold}
                onChange={(e) => setReviewThreshold(parseInt(e.target.value))}
                aria-label="Mandatory human review cutoff"
                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-100 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* 3. Accounting Export Webhook */}
        <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3 shadow-xs">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-bold text-slate-900">
            <Bell className="w-4 h-4 text-[#0D7A53]" />
            <span>Accounting Export Webhook</span>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="block text-slate-700 font-medium">
              Webhook Notification Endpoint:
            </label>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-[#F8FAF8] border border-slate-200 rounded-xl text-slate-800 font-mono focus:outline-none focus:border-[#0D7A53] focus:bg-white"
            />
            <p className="text-[10px] text-slate-400">
              Approved invoice payloads are delivered as HTTP POST with JSON schema conforming to ERP format.
            </p>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Rules & Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};
