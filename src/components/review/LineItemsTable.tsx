"use client";

import React, { useState } from 'react';
import { LineItem, DocumentRecord } from '../../types/document';
import { Plus, Trash2, Check, AlertCircle, RefreshCw } from 'lucide-react';

interface LineItemsTableProps {
  document: DocumentRecord;
  lineItems: LineItem[];
  currency: string;
  onUpdateLineItems: (items: LineItem[]) => void;
  onSyncSubtotalWithItems: () => void;
  onHoverItem: (fieldKey: string | null) => void;
  onSelectItem: (fieldKey: string) => void;
  activeField: string | null;
}

export const LineItemsTable: React.FC<LineItemsTableProps> = ({
  document: doc,
  lineItems,
  currency,
  onUpdateLineItems,
  onSyncSubtotalWithItems,
  onHoverItem,
  onSelectItem,
  activeField
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleItemChange = (index: number, key: keyof LineItem, value: any) => {
    const updated = lineItems.map((item, i) => {
      if (i !== index) return item;
      const updatedItem = { ...item, [key]: value, isEdited: true };

      // Auto recalculate total if quantity or unitPrice changes
      if (key === 'quantity' || key === 'unitPrice') {
        const qty = key === 'quantity' ? Number(value) || 0 : item.quantity;
        const price = key === 'unitPrice' ? Number(value) || 0 : item.unitPrice;
        updatedItem.total = Number((qty * price).toFixed(2));
      }

      return updatedItem;
    });

    onUpdateLineItems(updated);
  };

  const handleAddItem = () => {
    const newItem: LineItem = {
      id: 'li_manual_' + Date.now(),
      description: 'New line item description',
      quantity: 1,
      unit: 'ea',
      unitPrice: 100.0,
      total: 100.0,
      confidence: 1.0,
      page: 1,
      isEdited: true
    };
    onUpdateLineItems([...lineItems, newItem]);
    setEditingId(newItem.id);
  };

  const handleDeleteItem = (index: number) => {
    const updated = lineItems.filter((_, i) => i !== index);
    onUpdateLineItems(updated);
  };

  // Calculations
  const calculatedLineTotal = lineItems.reduce((acc, item) => acc + (Number(item.total) || 0), 0);
  const currentSubtotal = Number(doc.subtotal.value) || 0;
  const discrepancy = Math.abs(calculatedLineTotal - currentSubtotal);
  const isBalanced = discrepancy < 0.05;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 bg-[#F8FAF8] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-800">
            Itemized Line Items ({lineItems.length})
          </span>
          {lineItems.some((i) => i.isEdited) && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 font-medium">
              Modified
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddItem}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors cursor-pointer shadow-2xs"
        >
          <Plus className="w-3.5 h-3.5 text-[#0D7A53]" />
          <span>Add Line Item</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500 text-[11px] font-semibold bg-white">
              <th className="py-2.5 px-3 w-10 text-center">#</th>
              <th className="py-2.5 px-3">Description</th>
              <th className="py-2.5 px-3 w-20 text-right">Qty</th>
              <th className="py-2.5 px-3 w-16 text-center">Unit</th>
              <th className="py-2.5 px-3 w-28 text-right">Unit Price</th>
              <th className="py-2.5 px-3 w-32 text-right">Amount</th>
              <th className="py-2.5 px-3 w-24 text-center">Confidence</th>
              <th className="py-2.5 px-3 w-12 text-center"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {lineItems.map((item, idx) => {
              const itemFieldKey = `lineItem_${idx}`;
              const isFieldActive = activeField === itemFieldKey;

              return (
                <tr
                  key={item.id}
                  onMouseEnter={() => onHoverItem(itemFieldKey)}
                  onMouseLeave={() => onHoverItem(null)}
                  onClick={() => onSelectItem(itemFieldKey)}
                  className={`transition-colors cursor-pointer ${
                    isFieldActive
                      ? 'bg-emerald-50/50'
                      : 'hover:bg-slate-50/60'
                  }`}
                >
                  <td className="py-2 px-3 text-center text-slate-400 font-mono text-xs">
                    {idx + 1}
                  </td>

                  {/* Description */}
                  <td className="py-2 px-3">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                      className="w-full py-1 px-2 bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#0D7A53] rounded-lg text-slate-800 text-xs font-medium focus:outline-none transition-colors"
                    />
                  </td>

                  {/* Quantity */}
                  <td className="py-2 px-3 text-right">
                    <input
                      type="number"
                      step="any"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                      className="w-full py-1 px-1.5 text-right font-mono bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#0D7A53] rounded-lg text-slate-800 text-xs focus:outline-none"
                    />
                  </td>

                  {/* Unit */}
                  <td className="py-2 px-3 text-center">
                    <input
                      type="text"
                      value={item.unit || ''}
                      onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                      className="w-full py-1 px-1 text-center font-mono text-slate-500 bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#0D7A53] rounded-lg text-[11px] focus:outline-none"
                    />
                  </td>

                  {/* Unit Price */}
                  <td className="py-2 px-3 text-right">
                    <div className="flex items-center justify-end">
                      <span className="text-slate-400 text-xs mr-0.5">$</span>
                      <input
                        type="number"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                        className="w-20 py-1 px-1.5 text-right font-mono bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#0D7A53] rounded-lg text-slate-800 text-xs focus:outline-none"
                      />
                    </div>
                  </td>

                  {/* Total Amount */}
                  <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                    <div className="flex items-center justify-end">
                      <span className="text-slate-400 font-normal mr-0.5">$</span>
                      <input
                        type="number"
                        step="0.01"
                        value={item.total}
                        onChange={(e) => handleItemChange(idx, 'total', e.target.value)}
                        className="w-24 py-1 px-1.5 text-right font-mono font-bold bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#0D7A53] rounded-lg text-slate-900 text-xs focus:outline-none"
                      />
                    </div>
                  </td>

                  {/* Confidence */}
                  <td className="py-2 px-3 text-center whitespace-nowrap">
                    <span className="inline-block text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full font-mono">
                      {Math.round((item.confidence ?? 0.95) * 100)}%
                    </span>
                  </td>

                  {/* Delete Action */}
                  <td className="py-2 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(idx)}
                      className="p-1 rounded-lg text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete line item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Reconciliation Footer Bar */}
      <div className="px-4 py-3 border-t border-slate-100 bg-[#F8FAF8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          {isBalanced ? (
            <div className="flex items-center gap-1.5 text-[#0D7A53] font-semibold">
              <Check className="w-4 h-4 text-[#0D7A53]" />
              <span>Line items match invoice subtotal perfectly</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-rose-700 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                Discrepancy of ${discrepancy.toFixed(2)} between sum (${calculatedLineTotal.toFixed(2)}) and subtotal (${currentSubtotal.toFixed(2)})
              </span>
              <button
                type="button"
                onClick={onSyncSubtotalWithItems}
                className="ml-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer shadow-2xs"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reconcile to ${calculatedLineTotal.toFixed(2)}</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 text-slate-600 self-end sm:self-auto font-mono text-xs">
          <span>Items Sum: <strong className="text-slate-900">${calculatedLineTotal.toFixed(2)}</strong></span>
          <span>Invoice Subtotal: <strong className="text-slate-900">${currentSubtotal.toFixed(2)}</strong></span>
        </div>
      </div>
    </div>
  );
};
