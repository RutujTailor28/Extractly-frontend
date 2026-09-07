"use client";

import React, { useMemo } from 'react';
import { DocumentRecord } from '../../types/document';
import { ReviewField } from './ReviewField';
import { ValidationPanel } from './ValidationPanel';
import {
  Building2,
  FileText,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';

interface ReviewFormProps {
  document: DocumentRecord;
  activeField: string | null;
  onSelectField: (fieldKey: string) => void;
  onHoverField: (fieldKey: string | null) => void;
  onUpdateField: (fieldKey: any, value: any) => void;
  onAutoFixArithmetic: () => void;
  onResolveFlag: (flagId: string) => void;
}

export const ReviewForm: React.FC<ReviewFormProps> = ({
  document: doc,
  activeField,
  onSelectField,
  onHoverField,
  onUpdateField,
  onAutoFixArithmetic,
  onResolveFlag
}) => {
  // Identify problematic fields (low confidence or flagged)
  const problemFields = useMemo(() => {
    const list: string[] = [];

    if (doc.vendor.confidence && doc.vendor.confidence < 0.75) list.push('vendorName');
    if (doc.invoiceNumber.confidence < 0.75) list.push('invoiceNumber');
    if (doc.invoiceDate.confidence < 0.75) list.push('invoiceDate');
    if (doc.dueDate && doc.dueDate.confidence < 0.75) list.push('dueDate');
    if (doc.poNumber && doc.poNumber.confidence < 0.75) list.push('poNumber');

    const subtotalHasFlag = doc.flags.some((f) => f.field === 'subtotal' && !f.resolved);
    if (doc.subtotal.confidence < 0.75 || subtotalHasFlag) list.push('subtotal');
    if (doc.tax.confidence < 0.75) list.push('tax');
    if (doc.total.confidence < 0.75) list.push('total');

    return list;
  }, [doc]);

  const currentProblemIndex = activeField ? problemFields.indexOf(activeField) : -1;

  const navigateProblem = (direction: 'next' | 'prev') => {
    if (problemFields.length === 0) return;
    let nextIdx = 0;
    if (currentProblemIndex === -1) {
      nextIdx = 0;
    } else if (direction === 'next') {
      nextIdx = (currentProblemIndex + 1) % problemFields.length;
    } else {
      nextIdx = (currentProblemIndex - 1 + problemFields.length) % problemFields.length;
    }
    onSelectField(problemFields[nextIdx]);
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
      {/* Issue Navigation Banner */}
      {problemFields.length > 0 && (
        <div className="px-4 py-2.5 bg-amber-50/80 border-b border-amber-200/70 flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-2 text-amber-900 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>
              {problemFields.length} {problemFields.length === 1 ? 'field needs' : 'fields need'} review
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-amber-800 text-[11px] font-medium mr-1">
              {currentProblemIndex !== -1 ? `${currentProblemIndex + 1} of ${problemFields.length}` : ''}
            </span>
            <button
              type="button"
              onClick={() => navigateProblem('prev')}
              className="px-2.5 py-1 bg-white border border-amber-200 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer flex items-center gap-0.5 text-xs font-medium"
            >
              <ChevronLeft className="w-3 h-3" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => navigateProblem('next')}
              className="px-2.5 py-1 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 transition-colors cursor-pointer flex items-center gap-0.5 text-xs shadow-2xs"
            >
              <span>Next</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Form Fields Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Validation Alert Section */}
        <ValidationPanel
          document={doc}
          onAutoFixArithmetic={onAutoFixArithmetic}
          onResolveFlag={onResolveFlag}
        />

        {/* Section 1: Vendor Information */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100 text-xs font-bold text-slate-800">
            <Building2 className="w-3.5 h-3.5 text-[#0D7A53]" />
            <span>Vendor Information</span>
          </div>

          <div className="space-y-2">
            <ReviewField
              fieldKey="vendorName"
              label="Vendor Name"
              value={doc.vendor.name}
              confidence={doc.vendor.confidence ?? 0.98}
              isActive={activeField === 'vendorName'}
              hasError={problemFields.includes('vendorName')}
              onChange={(val) => onUpdateField('vendorName', val)}
              onFocus={() => onSelectField('vendorName')}
              onMouseEnter={() => onHoverField('vendorName')}
              onMouseLeave={() => onHoverField(null)}
            />

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl border border-slate-200/80 bg-[#F8FAF8] text-xs">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block mb-0.5">
                  Tax / VAT ID
                </span>
                <span className="font-mono text-slate-700 text-xs font-medium">
                  {doc.vendor.taxId || 'Not specified'}
                </span>
              </div>

              <div className="p-2.5 rounded-xl border border-slate-200/80 bg-[#F8FAF8] text-xs truncate">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block mb-0.5">
                  Vendor Address
                </span>
                <span className="text-slate-700 truncate block text-xs">
                  {doc.vendor.address || 'Standard Vendor Address'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Invoice Metadata */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100 text-xs font-bold text-slate-800">
            <FileText className="w-3.5 h-3.5 text-[#0D7A53]" />
            <span>Invoice Details</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <ReviewField
              fieldKey="invoiceNumber"
              label="Invoice #"
              value={doc.invoiceNumber.value}
              confidence={doc.invoiceNumber.confidence}
              isEdited={doc.invoiceNumber.isEdited}
              originalValue={doc.invoiceNumber.originalValue}
              isActive={activeField === 'invoiceNumber'}
              hasError={problemFields.includes('invoiceNumber')}
              onChange={(val) => onUpdateField('invoiceNumber', val)}
              onFocus={() => onSelectField('invoiceNumber')}
              onMouseEnter={() => onHoverField('invoiceNumber')}
              onMouseLeave={() => onHoverField(null)}
              onRevert={() => onUpdateField('invoiceNumber', doc.invoiceNumber.originalValue)}
            />

            <ReviewField
              fieldKey="invoiceDate"
              label="Invoice Date"
              type="text"
              value={doc.invoiceDate.value}
              confidence={doc.invoiceDate.confidence}
              isEdited={doc.invoiceDate.isEdited}
              originalValue={doc.invoiceDate.originalValue}
              isActive={activeField === 'invoiceDate'}
              hasError={problemFields.includes('invoiceDate')}
              onChange={(val) => onUpdateField('invoiceDate', val)}
              onFocus={() => onSelectField('invoiceDate')}
              onMouseEnter={() => onHoverField('invoiceDate')}
              onMouseLeave={() => onHoverField(null)}
              onRevert={() => onUpdateField('invoiceDate', doc.invoiceDate.originalValue)}
            />

            <ReviewField
              fieldKey="dueDate"
              label="Due Date"
              type="text"
              value={doc.dueDate?.value || ''}
              confidence={doc.dueDate?.confidence || 0.95}
              isEdited={doc.dueDate?.isEdited}
              originalValue={doc.dueDate?.originalValue}
              isActive={activeField === 'dueDate'}
              hasError={problemFields.includes('dueDate')}
              onChange={(val) => onUpdateField('dueDate', val)}
              onFocus={() => onSelectField('dueDate')}
              onMouseEnter={() => onHoverField('dueDate')}
              onMouseLeave={() => onHoverField(null)}
              onRevert={() => onUpdateField('dueDate', doc.dueDate?.originalValue)}
            />

            <ReviewField
              fieldKey="poNumber"
              label="P.O. Number"
              value={doc.poNumber?.value || ''}
              confidence={doc.poNumber?.confidence || 0.92}
              isEdited={doc.poNumber?.isEdited}
              originalValue={doc.poNumber?.originalValue}
              isActive={activeField === 'poNumber'}
              hasError={problemFields.includes('poNumber')}
              onChange={(val) => onUpdateField('poNumber', val)}
              onFocus={() => onSelectField('poNumber')}
              onMouseEnter={() => onHoverField('poNumber')}
              onMouseLeave={() => onHoverField(null)}
              onRevert={() => onUpdateField('poNumber', doc.poNumber?.originalValue)}
            />
          </div>
        </div>

        {/* Section 3: Financials Breakdown */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 text-xs font-bold text-slate-800">
            <div className="flex items-center gap-2">
              <DollarSign className="w-3.5 h-3.5 text-[#0D7A53]" />
              <span>Financial Totals</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-normal">
              <span>Currency:</span>
              <select
                value={doc.currency}
                onChange={(e) => onUpdateField('currency', e.target.value)}
                className="bg-white text-slate-800 px-2 py-0.5 rounded-lg border border-slate-200 outline-none text-xs font-medium"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CAD">CAD ($)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <ReviewField
              fieldKey="subtotal"
              label="Subtotal (Before Tax)"
              type="number"
              step="0.01"
              prefix="$"
              value={doc.subtotal.value}
              confidence={doc.subtotal.confidence}
              isEdited={doc.subtotal.isEdited}
              originalValue={doc.subtotal.originalValue}
              isActive={activeField === 'subtotal'}
              hasError={problemFields.includes('subtotal')}
              onChange={(val) => onUpdateField('subtotal', val)}
              onFocus={() => onSelectField('subtotal')}
              onMouseEnter={() => onHoverField('subtotal')}
              onMouseLeave={() => onHoverField(null)}
              onRevert={() => onUpdateField('subtotal', doc.subtotal.originalValue)}
            />

            <div className="grid grid-cols-2 gap-2">
              <ReviewField
                fieldKey="tax"
                label="Sales / VAT Tax"
                type="number"
                step="0.01"
                prefix="$"
                value={doc.tax.value}
                confidence={doc.tax.confidence}
                isEdited={doc.tax.isEdited}
                originalValue={doc.tax.originalValue}
                isActive={activeField === 'tax'}
                hasError={problemFields.includes('tax')}
                onChange={(val) => onUpdateField('tax', val)}
                onFocus={() => onSelectField('tax')}
                onMouseEnter={() => onHoverField('tax')}
                onMouseLeave={() => onHoverField(null)}
                onRevert={() => onUpdateField('tax', doc.tax.originalValue)}
              />

              <ReviewField
                fieldKey="shipping"
                label="Freight / Shipping"
                type="number"
                step="0.01"
                prefix="$"
                value={doc.shipping?.value || 0}
                confidence={doc.shipping?.confidence || 0.95}
                isEdited={doc.shipping?.isEdited}
                originalValue={doc.shipping?.originalValue}
                isActive={activeField === 'shipping'}
                onChange={(val) => onUpdateField('shipping', val)}
                onFocus={() => onSelectField('shipping')}
                onMouseEnter={() => onHoverField('shipping')}
                onMouseLeave={() => onHoverField(null)}
                onRevert={() => onUpdateField('shipping', doc.shipping?.originalValue)}
              />
            </div>

            <ReviewField
              fieldKey="total"
              label="Grand Total Due"
              type="number"
              step="0.01"
              prefix="$"
              value={doc.total.value}
              confidence={doc.total.confidence}
              isEdited={doc.total.isEdited}
              originalValue={doc.total.originalValue}
              isActive={activeField === 'total'}
              hasError={problemFields.includes('total')}
              onChange={(val) => onUpdateField('total', val)}
              onFocus={() => onSelectField('total')}
              onMouseEnter={() => onHoverField('total')}
              onMouseLeave={() => onHoverField(null)}
              onRevert={() => onUpdateField('total', doc.total.originalValue)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
