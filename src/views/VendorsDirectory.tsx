"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { APP_CONFIG } from '../config/app.config';
import { vendorRepository } from '../lib/repositories/vendor.repository';
import {
  Building2,
  Search,
  Plus,
  Sparkles,
  ChevronRight,
  X,
  ArrowUpRight,
  Filter,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ChevronDown
} from 'lucide-react';

export const VendorsDirectory: React.FC = () => {
  const { vendors, addVendorHint, deleteVendorHint, documents, navigate, addToast } = useAppStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(vendors[0]?.id || null);
  const [newHint, setNewHint] = useState('');
  const [newHintField, setNewHintField] = useState('Tax ID');

  useEffect(() => {
    if (!APP_CONFIG.USE_API) return;
    let cancelled = false;
    (async () => {
      try {
        const result = await vendorRepository.getVendors({ search: search || undefined, page_size: 100 });
        if (cancelled) return;
        useAppStore.setState({ vendors: result.items });
        if (!selectedVendorId && result.items[0]) {
          setSelectedVendorId(result.items[0].id);
        }
      } catch {
        // keep existing
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [search]);

  // Load detail (hints/accuracy) when selecting a vendor in API mode
  useEffect(() => {
    if (!APP_CONFIG.USE_API || !selectedVendorId) return;
    let cancelled = false;
    (async () => {
      try {
        const detail = await vendorRepository.getVendor(selectedVendorId);
        if (cancelled || !detail) return;
        useAppStore.setState({
          vendors: useAppStore.getState().vendors.map((v) =>
            v.id === detail.id ? detail : v
          ),
        });
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedVendorId]);

  const categories = useMemo(() => {
    return Array.from(new Set(vendors.map((v) => v.category)));
  }, [vendors]);

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!v.name.toLowerCase().includes(q) && !v.category.toLowerCase().includes(q)) return false;
      }
      if (categoryFilter !== 'all' && v.category !== categoryFilter) return false;
      return true;
    });
  }, [vendors, search, categoryFilter]);

  const selectedVendor = vendors.find((v) => v.id === selectedVendorId) || filteredVendors[0];

  // Invoices for selected vendor
  const vendorInvoices = useMemo(() => {
    if (!selectedVendor) return [];
    return documents.filter((d) => d.vendor.id === selectedVendor.id || d.vendor.name === selectedVendor.name);
  }, [documents, selectedVendor]);

  const handleAddHint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHint.trim() || !selectedVendor) return;

    addVendorHint(selectedVendor.id, {
      field: newHintField,
      hint: newHint.trim()
    });
    setNewHint('');
    addToast({
      title: 'Parser Rule Added',
      message: `Custom parsing rule saved for ${selectedVendor.name}.`,
      type: 'success'
    });
  };

  const handleRemoveHint = (hintId: string) => {
    if (!selectedVendor) return;
    deleteVendorHint(selectedVendor.id, hintId);
    addToast({
      title: 'Rule Removed',
      message: 'Custom parser rule deleted.',
      type: 'info'
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Vendors
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage vendor extraction profiles, OCR accuracy benchmarks, and custom parser rules.
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search vendors or categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8.5 pr-3 py-1.5 text-xs bg-white border border-slate-200/80 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0D7A53] focus:ring-1 focus:ring-[#0D7A53] shadow-2xs"
            />
          </div>

          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter vendors by category"
              className="appearance-none bg-white border border-slate-200/80 rounded-xl pl-3 pr-7 py-1.5 text-xs text-slate-700 font-medium hover:border-slate-300 focus:outline-none focus:border-[#0D7A53] cursor-pointer shadow-2xs"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Main Master-Detail Data Management Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Vendor Table / Data List (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F8FAF8] text-slate-500 text-[11px] font-semibold">
                    <th className="py-3 px-3.5">Vendor</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3 text-right">Invoices</th>
                    <th className="py-3 px-3 text-center">Accuracy</th>
                    <th className="py-3 px-3">Last Seen</th>
                    <th className="py-3 px-3">Issues / Rules</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVendors.map((vendor) => {
                    const isSelected = selectedVendor?.id === vendor.id;
                    const hasIssues = vendor.averageAccuracy < 90;

                    return (
                      <tr
                        key={vendor.id}
                        onClick={() => setSelectedVendorId(vendor.id)}
                        className={`h-12 transition-colors cursor-pointer group ${
                          isSelected
                            ? 'bg-emerald-50/60 font-medium'
                            : 'hover:bg-slate-50/70'
                        }`}
                      >
                        {/* Vendor Name */}
                        <td className="py-2.5 px-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-6.5 h-6.5 rounded-lg bg-[#F0F4F1] text-[#0D7A53] flex items-center justify-center font-bold text-xs shrink-0 border border-emerald-100">
                              {vendor.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="truncate max-w-[170px] font-semibold text-slate-900">
                              {vendor.name}
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                          {vendor.category}
                        </td>

                        {/* Invoice Count */}
                        <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                          {vendor.totalInvoices}
                        </td>

                        {/* Average Accuracy */}
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              vendor.averageAccuracy >= 95
                                ? 'bg-emerald-100 text-emerald-800'
                                : vendor.averageAccuracy >= 88
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {vendor.averageAccuracy}%
                          </span>
                        </td>

                        {/* Last Seen */}
                        <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap text-[11px]">
                          2d ago
                        </td>

                        {/* Issues / Rules */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {hasIssues ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              <span>Low Conf Fields</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-500">
                              {vendor.hints.length > 0 ? `${vendor.hints.length} custom rules` : 'Standard'}
                            </span>
                          )}
                        </td>

                        {/* Action */}
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedVendorId(vendor.id);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#0D7A53] text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Vendor Detail Workspace (5 cols) */}
        {selectedVendor && (
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4 shadow-xs">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0D7A53] flex items-center justify-center font-bold text-sm border border-emerald-200">
                  {selectedVendor.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {selectedVendor.name}
                  </h2>
                  <p className="text-xs text-slate-500">{selectedVendor.category}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/documents')}
                className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                <span>View Invoices ({vendorInvoices.length})</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Benchmark stats */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-[#F8FAF8] rounded-xl border border-slate-200/70">
                <span className="text-[11px] text-slate-500 block mb-0.5 font-medium">
                  Average Extraction Accuracy
                </span>
                <span className="text-xl font-bold font-mono text-[#0D7A53]">
                  {selectedVendor.averageAccuracy}%
                </span>
              </div>

              <div className="p-3 bg-[#F8FAF8] rounded-xl border border-slate-200/70">
                <span className="text-[11px] text-slate-500 block mb-0.5 font-medium">
                  Lifetime Documents
                </span>
                <span className="text-xl font-bold font-mono text-slate-900">
                  {selectedVendor.totalInvoices}
                </span>
              </div>
            </div>

            {/* Custom OCR Parser Prompts & Rules */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Sparkles className="w-3.5 h-3.5 text-[#0D7A53]" />
                  <span>Custom Parser Rules</span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">
                  {selectedVendor.hints.length} active
                </span>
              </div>

              {/* Rules List */}
              <div className="space-y-1.5">
                {selectedVendor.hints.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    No custom parser rules defined. OCR relies on default model heuristics.
                  </div>
                ) : (
                  selectedVendor.hints.map((hint) => (
                    <div
                      key={hint.id}
                      className="p-2.5 rounded-xl bg-[#F8FAF8] border border-slate-200/80 text-xs flex items-start justify-between gap-2"
                    >
                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#0D7A53] tracking-wide block mb-0.5">
                          {hint.field}
                        </span>
                        <p className="text-slate-700 text-xs leading-tight">
                          "{hint.hint}"
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveHint(hint.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                        title="Delete rule"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Add Hint Form */}
              <form onSubmit={handleAddHint} className="pt-2 space-y-2 text-xs">
                <div className="flex gap-2">
                  <select
                    value={newHintField}
                    onChange={(e) => setNewHintField(e.target.value)}
                    aria-label="Target field for rule"
                    className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:border-[#0D7A53]"
                  >
                    <option value="Tax ID">Tax ID</option>
                    <option value="Invoice #">Invoice #</option>
                    <option value="Line Items">Line Items</option>
                    <option value="Subtotal">Subtotal</option>
                    <option value="Due Date">Due Date</option>
                  </select>
                  <input
                    type="text"
                    placeholder="e.g. Look for tax number in footer with prefix EU-..."
                    value={newHint}
                    onChange={(e) => setNewHint(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0D7A53]"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!newHint.trim()}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] disabled:opacity-40 rounded-xl transition-colors cursor-pointer shadow-2xs"
                  >
                    Add Parser Rule
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
