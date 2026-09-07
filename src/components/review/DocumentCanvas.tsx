"use client";

import React from 'react';
import { DocumentRecord } from '../../types/document';
import { ShieldCheck, Barcode } from 'lucide-react';

interface DocumentCanvasProps {
  document: DocumentRecord;
  currentPage: number;
}

export const DocumentCanvas: React.FC<DocumentCanvasProps> = ({ document: doc, currentPage }) => {
  const pageImage = doc.pageImages?.find((p) => p.pageNumber === currentPage);
  if (pageImage?.url) {
    return (
      <div className="w-full flex justify-center my-4 px-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pageImage.url}
          alt={`${doc.filename} page ${currentPage}`}
          className="max-w-full shadow-lg border border-slate-200 bg-white"
          style={{
            maxHeight: '880px',
            width: pageImage.width ? undefined : '680px',
          }}
        />
      </div>
    );
  }

  const isReceipt = doc.scenarioType === 'receipt' || doc.fileType === 'jpg';

  if (isReceipt) {
    // Render authentic thermal receipt
    return (
      <div className="w-[440px] mx-auto my-6 bg-[#fbfbfa] text-slate-800 p-8 shadow-md border-t-8 border-slate-300 font-mono text-xs relative select-none rounded-b-sm">
        {/* Jagged tear top effect */}
        <div className="text-center pb-4 border-b border-dashed border-slate-400 space-y-1">
          <div className="font-bold text-sm tracking-wider uppercase">{doc.vendor.name}</div>
          <div className="text-[11px] text-slate-600">{doc.vendor.address || '410 Airport Way, Memphis, TN'}</div>
          <div className="text-[10px] text-slate-500">TAX ID: {doc.vendor.taxId || 'XX-XXXXX6633'}</div>
          <div className="text-[10px] text-slate-500">TERMINAL: #04 • CASHIER: DRV-88</div>
        </div>

        {/* Receipt Meta */}
        <div className="py-3 border-b border-dashed border-slate-400 space-y-0.5 text-[11px]">
          <div className="flex justify-between">
            <span className="text-slate-500">RECEIPT #:</span>
            <span className="font-bold">{doc.invoiceNumber.value}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">DATE:</span>
            <span>{doc.invoiceDate.value} 14:32:10</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">DISPATCH TYPE:</span>
            <span>EXPRESS COURIER DROP</span>
          </div>
        </div>

        {/* Receipt Items */}
        <div className="py-4 border-b border-dashed border-slate-400 space-y-2">
          {doc.lineItems.map((item, idx) => (
            <div key={idx} className="space-y-0.5">
              <div className="flex justify-between font-medium">
                <span>{item.description}</span>
                <span>${item.total.toFixed(2)}</span>
              </div>
              <div className="text-[10px] text-slate-500 flex justify-between">
                <span>{item.quantity} x ${item.unitPrice.toFixed(2)}</span>
                <span>TAX INCL.</span>
              </div>
            </div>
          ))}
        </div>

        {/* Receipt Totals */}
        <div className="py-3 space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">SUBTOTAL</span>
            <span>${Number(doc.subtotal.value).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>SALES TAX (8%)</span>
            <span>${Number(doc.tax.value).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-400 text-slate-900">
            <span>TOTAL DUE</span>
            <span>${Number(doc.total.value).toFixed(2)}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-6 pb-2 text-center text-[10px] text-slate-500 space-y-2">
          <div className="tracking-widest">*** CUSTOMER COPY ***</div>
          <div className="flex justify-center my-2">
            <Barcode className="w-40 h-8 opacity-60" />
          </div>
          <div>THANK YOU FOR YOUR BUSINESS</div>
        </div>
      </div>
    );
  }

  // Render authentic standard / multi-page invoice
  return (
    <div className="w-[680px] min-h-[880px] mx-auto my-6 bg-white text-slate-900 p-10 shadow-lg border border-slate-200 select-none relative font-sans">
      {/* Page Indicator Tag */}
      <div className="absolute top-3 right-4 text-[10px] font-mono uppercase text-slate-400">
        Page {currentPage} of {doc.pageCount}
      </div>

      {/* Invoice Header */}
      <div className="flex justify-between items-start pb-8 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 bg-slate-900 text-white rounded flex items-center justify-center font-bold text-xs">
              {doc.vendor.name.charAt(0)}
            </div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">{doc.vendor.name}</h1>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed max-w-[260px]">
            {doc.vendor.address || '742 Evergreen Terrace, Springfield, OR 97477'}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Tax ID: {doc.vendor.taxId || 'XX-XXXXX4921'}</p>
        </div>

        <div className="text-right space-y-1">
          <span className="inline-block text-xl font-extrabold tracking-tight text-slate-900">
            INVOICE
          </span>
          <div className="text-xs font-mono">
            <span className="text-slate-400 mr-2">NUMBER:</span>
            <span className="font-bold text-slate-900">{doc.invoiceNumber.value}</span>
          </div>
          <div className="text-xs">
            <span className="text-slate-400 mr-2">DATE:</span>
            <span className="text-slate-700 font-mono">{doc.invoiceDate.value}</span>
          </div>
          {doc.dueDate && (
            <div className="text-xs">
              <span className="text-slate-400 mr-2">DUE DATE:</span>
              <span className="text-slate-700 font-mono">{doc.dueDate.value}</span>
            </div>
          )}
          {doc.poNumber && (
            <div className="text-xs">
              <span className="text-slate-400 mr-2">P.O. #:</span>
              <span className="text-slate-700 font-mono">{doc.poNumber.value}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bill To / Ship To Grid */}
      <div className="grid grid-cols-2 gap-8 py-6 text-xs border-b border-slate-200">
        <div>
          <div className="font-semibold text-slate-400 text-[10px] uppercase tracking-wider mb-1">
            Billed To:
          </div>
          <div className="font-bold text-slate-900">Acme Finance Corp</div>
          <div className="text-slate-600">Accounts Payable Department</div>
          <div className="text-slate-600">100 Montgomery St, Floor 14</div>
          <div className="text-slate-600">San Francisco, CA 94104</div>
        </div>
        <div>
          <div className="font-semibold text-slate-400 text-[10px] uppercase tracking-wider mb-1">
            Payment Details:
          </div>
          <div className="text-slate-600">Payment Terms: Net 30</div>
          <div className="text-slate-600">Currency: {doc.currency}</div>
          <div className="text-slate-600">Wire: Bank of America •••• 4421</div>
        </div>
      </div>

      {/* Line Items Table on Invoice */}
      <div className="py-6">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-900 text-[11px] font-bold text-slate-900">
              <th className="py-2 px-1">DESCRIPTION</th>
              <th className="py-2 px-2 text-center w-14">QTY</th>
              <th className="py-2 px-2 text-right w-24">UNIT PRICE</th>
              <th className="py-2 px-2 text-right w-24">AMOUNT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {doc.lineItems.map((item, idx) => (
              <tr key={idx} className="py-2">
                <td className="py-2.5 px-1 font-medium text-slate-800">
                  {item.description}
                  {item.unit && (
                    <span className="text-[10px] text-slate-400 ml-1">({item.unit})</span>
                  )}
                </td>
                <td className="py-2.5 px-2 text-center text-slate-600 font-mono">
                  {item.quantity}
                </td>
                <td className="py-2.5 px-2 text-right text-slate-600 font-mono">
                  ${item.unitPrice.toFixed(2)}
                </td>
                <td className="py-2.5 px-2 text-right font-semibold text-slate-900 font-mono">
                  ${item.total.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Financial Summary Block */}
      <div className="flex justify-end pt-4 pb-8">
        <div className="w-64 space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-600 py-1 border-t border-slate-200">
            <span>Subtotal:</span>
            <span className="font-mono font-medium">${Number(doc.subtotal.value).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600 py-1">
            <span>Estimated Tax (Sales/VAT):</span>
            <span className="font-mono">${Number(doc.tax.value).toFixed(2)}</span>
          </div>
          {doc.shipping && Number(doc.shipping.value) > 0 && (
            <div className="flex justify-between text-slate-600 py-1">
              <span>Freight & Shipping:</span>
              <span className="font-mono">${Number(doc.shipping.value).toFixed(2)}</span>
            </div>
          )}
          {doc.discount && Number(doc.discount.value) > 0 && (
            <div className="flex justify-between text-emerald-600 py-1">
              <span>Applied Discount:</span>
              <span className="font-mono">-${Number(doc.discount.value).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between items-center text-sm font-bold text-slate-900 pt-2 border-t-2 border-slate-900">
            <span>TOTAL BALANCE:</span>
            <span className="font-mono text-base">${Number(doc.total.value).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Footer Notes & Barcode */}
      <div className="mt-12 pt-6 border-t border-slate-200 flex justify-between items-end text-[10px] text-slate-400">
        <div>
          <p className="font-semibold text-slate-600 mb-0.5">TERMS & CONDITIONS</p>
          <p>Payment is due within 30 days of invoice date.</p>
          <p>Inquiries: accounts@{doc.vendor.name.toLowerCase().replace(/[^a-z]/g, '')}.com</p>
        </div>
        <div className="text-right flex flex-col items-end">
          <Barcode className="w-32 h-6 opacity-70 mb-0.5" />
          <span className="font-mono">{doc.invoiceNumber.value}</span>
        </div>
      </div>
    </div>
  );
};
