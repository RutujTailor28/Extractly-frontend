"use client";

import React from 'react';
import { DocumentRecord, BoundingBox } from '../../types/document';

interface BoundingBoxItem {
  id: string;
  fieldKey: string;
  label: string;
  value: string | number;
  confidence: number;
  bbox: BoundingBox;
  hasIssue?: boolean;
}

interface BoundingBoxOverlayProps {
  document: DocumentRecord;
  currentPage: number;
  activeField: string | null;
  onSelectField: (fieldKey: string) => void;
  onHoverField: (fieldKey: string | null) => void;
}

export const BoundingBoxOverlay: React.FC<BoundingBoxOverlayProps> = ({
  document: doc,
  currentPage,
  activeField,
  onSelectField,
  onHoverField
}) => {
  const boxes: BoundingBoxItem[] = [];

  // Check which fields have bounding boxes on this page
  if (doc.invoiceNumber.bbox && (doc.invoiceNumber.page || 1) === currentPage) {
    boxes.push({
      id: 'box_inv_num',
      fieldKey: 'invoiceNumber',
      label: 'Invoice #',
      value: doc.invoiceNumber.value,
      confidence: doc.invoiceNumber.confidence,
      bbox: doc.invoiceNumber.bbox
    });
  }

  if (doc.invoiceDate.bbox && (doc.invoiceDate.page || 1) === currentPage) {
    boxes.push({
      id: 'box_inv_date',
      fieldKey: 'invoiceDate',
      label: 'Date',
      value: doc.invoiceDate.value,
      confidence: doc.invoiceDate.confidence,
      bbox: doc.invoiceDate.bbox
    });
  }

  if (doc.dueDate?.bbox && (doc.dueDate.page || 1) === currentPage) {
    boxes.push({
      id: 'box_due_date',
      fieldKey: 'dueDate',
      label: 'Due Date',
      value: doc.dueDate.value,
      confidence: doc.dueDate.confidence,
      bbox: doc.dueDate.bbox
    });
  }

  if (doc.poNumber?.bbox && (doc.poNumber.page || 1) === currentPage) {
    boxes.push({
      id: 'box_po_num',
      fieldKey: 'poNumber',
      label: 'P.O. #',
      value: doc.poNumber.value,
      confidence: doc.poNumber.confidence,
      bbox: doc.poNumber.bbox
    });
  }

  if (doc.subtotal.bbox && (doc.subtotal.page || 1) === currentPage) {
    const hasMismatch = doc.flags.some((f) => f.field === 'subtotal' && !f.resolved);
    boxes.push({
      id: 'box_subtotal',
      fieldKey: 'subtotal',
      label: 'Subtotal',
      value: `$${Number(doc.subtotal.value).toFixed(2)}`,
      confidence: doc.subtotal.confidence,
      bbox: doc.subtotal.bbox,
      hasIssue: hasMismatch || doc.subtotal.confidence < 0.75
    });
  }

  if (doc.tax.bbox && (doc.tax.page || 1) === currentPage) {
    boxes.push({
      id: 'box_tax',
      fieldKey: 'tax',
      label: 'Tax',
      value: `$${Number(doc.tax.value).toFixed(2)}`,
      confidence: doc.tax.confidence,
      bbox: doc.tax.bbox,
      hasIssue: doc.tax.confidence < 0.75
    });
  }

  if (doc.total.bbox && (doc.total.page || 1) === currentPage) {
    boxes.push({
      id: 'box_total',
      fieldKey: 'total',
      label: 'Total',
      value: `$${Number(doc.total.value).toFixed(2)}`,
      confidence: doc.total.confidence,
      bbox: doc.total.bbox,
      hasIssue: doc.total.confidence < 0.75
    });
  }

  // Line items
  doc.lineItems.forEach((item, idx) => {
    if (item.bbox && (item.page || 1) === currentPage) {
      boxes.push({
        id: `box_item_${item.id}`,
        fieldKey: `lineItem_${idx}`,
        label: `Item ${idx + 1}`,
        value: item.description,
        confidence: item.confidence,
        bbox: item.bbox
      });
    }
  });

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {boxes.map((item) => {
        const isActive = activeField === item.fieldKey;
        const isLowConf = item.confidence < 0.75 || item.hasIssue;
        const isMedium = item.confidence >= 0.75 && item.confidence < 0.9;

        let borderColor = 'border-emerald-500/60 bg-emerald-500/5';
        let badgeColor = 'bg-emerald-600 text-white';

        if (isLowConf) {
          borderColor = 'border-rose-500 bg-rose-500/10';
          badgeColor = 'bg-rose-600 text-white';
        } else if (isMedium) {
          borderColor = 'border-amber-500 bg-amber-500/10';
          badgeColor = 'bg-amber-600 text-white';
        }

        if (isActive) {
          borderColor = isLowConf
            ? 'border-rose-600 bg-rose-500/25 ring-4 ring-rose-400/40 shadow-lg'
            : 'border-indigo-600 bg-indigo-500/25 ring-4 ring-indigo-400/40 shadow-lg';
          badgeColor = isLowConf ? 'bg-rose-600 text-white font-bold' : 'bg-indigo-600 text-white font-bold';
        }

        return (
          <div
            key={item.id}
            onClick={() => onSelectField(item.fieldKey)}
            onMouseEnter={() => onHoverField(item.fieldKey)}
            onMouseLeave={() => onHoverField(null)}
            style={{
              position: 'absolute',
              left: `${item.bbox.x * 100}%`,
              top: `${item.bbox.y * 100}%`,
              width: `${item.bbox.width * 100}%`,
              height: `${item.bbox.height * 100}%`
            }}
            className={`pointer-events-auto cursor-pointer rounded-xs border-2 transition-all duration-150 ${borderColor} ${
              isActive ? 'z-30 scale-[1.01]' : 'hover:border-indigo-400 hover:bg-indigo-500/10 z-20'
            }`}
          >
            {/* Tag Badge */}
            {(isActive || isLowConf) && (
              <div
                className={`absolute -top-5 left-0 px-1.5 py-0.2 rounded text-[10px] whitespace-nowrap shadow-xs flex items-center gap-1 font-sans ${badgeColor}`}
              >
                <span>{item.label}</span>
                <span className="font-mono text-[9px] opacity-90">
                  {Math.round(item.confidence * 100)}%
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
