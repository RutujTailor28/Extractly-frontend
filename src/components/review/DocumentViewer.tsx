"use client";

import React, { useState, useRef } from 'react';
import { DocumentRecord } from '../../types/document';
import { DocumentCanvas } from './DocumentCanvas';
import { BoundingBoxOverlay } from './BoundingBoxOverlay';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCcw
} from 'lucide-react';

interface DocumentViewerProps {
  document: DocumentRecord;
  activeField: string | null;
  onSelectField: (fieldKey: string) => void;
  onHoverField: (fieldKey: string | null) => void;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  document: doc,
  activeField,
  onSelectField,
  onHoverField
}) => {
  const [zoom, setZoom] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const [showThumbnails, setShowThumbnails] = useState(doc.pageCount > 1);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 15, 200));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 15, 60));
  const handleFitWidth = () => setZoom(100);
  const handleFitPage = () => setZoom(85);
  const handleReset = () => setZoom(100);

  const prevPage = () => setCurrentPage((p) => Math.max(p - 1, 1));
  const nextPage = () => setCurrentPage((p) => Math.min(p + 1, doc.pageCount));

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
      {/* Top Toolbar */}
      <div className="h-11 px-3 bg-[#F8FAF8] border-b border-slate-200/70 flex items-center justify-between text-xs shrink-0 select-none">
        {/* Left: Page selector */}
        <div className="flex items-center gap-1.5">
          {doc.pageCount > 1 && (
            <button
              type="button"
              onClick={() => setShowThumbnails(!showThumbnails)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                showThumbnails
                  ? 'bg-[#0D7A53] text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
              title="Toggle page thumbnails"
            >
              <Layers className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="flex items-center gap-1 bg-white border border-slate-200/70 px-2 py-1 rounded-lg text-slate-700 font-medium text-xs">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={prevPage}
              className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-1 text-slate-700 text-[11px] font-medium">
              Page {currentPage} of {doc.pageCount}
            </span>
            <button
              type="button"
              disabled={currentPage >= doc.pageCount}
              onClick={nextPage}
              className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Center: File info */}
        <div className="hidden sm:flex items-center gap-2 text-slate-600 text-xs truncate max-w-[220px]">
          <span className="truncate font-medium text-slate-800">{doc.filename}</span>
          <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded font-medium">
            {doc.fileType.toUpperCase()}
          </span>
        </div>

        {/* Right: Zoom controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer transition-colors"
            title="Zoom Out (−)"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <span className="text-xs font-semibold w-10 text-center text-slate-700 font-mono">
            {zoom}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer transition-colors"
            title="Zoom In (+)"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-slate-200 mx-1" />

          <button
            type="button"
            onClick={handleFitWidth}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer transition-colors"
            title="Fit Width"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer transition-colors"
            title="Reset (100%)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Canvas & Thumbnails Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Thumbnails Drawer */}
        {showThumbnails && doc.pageCount > 1 && (
          <div className="w-24 bg-[#F8FAF8] border-r border-slate-200/70 p-2 overflow-y-auto space-y-2 shrink-0">
            {Array.from({ length: doc.pageCount }).map((_, i) => {
              const pNum = i + 1;
              const isSelected = pNum === currentPage;
              return (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setCurrentPage(pNum)}
                  className={`w-full p-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#0D7A53] bg-emerald-50 text-[#0D7A53] font-semibold'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="w-full aspect-3/4 bg-slate-100 rounded-lg flex items-center justify-center text-[10px] text-slate-500 font-medium mb-1">
                    P.{pNum}
                  </div>
                  <span className="text-[10px]">Page {pNum}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable Document Container with Soft Gray Canvas */}
        <div
          ref={containerRef}
          className="flex-1 overflow-auto p-6 flex justify-center items-start bg-[#E9EFEA]"
        >
          <div
            style={{
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
              transition: 'transform 0.15s ease-out'
            }}
            className="relative shadow-md rounded-lg overflow-hidden"
          >
            {/* The Document Visual Canvas */}
            <DocumentCanvas document={doc} currentPage={currentPage} />

            {/* The Bounding Box Interactive Layer */}
            <BoundingBoxOverlay
              document={doc}
              currentPage={currentPage}
              activeField={activeField}
              onSelectField={onSelectField}
              onHoverField={onHoverField}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
