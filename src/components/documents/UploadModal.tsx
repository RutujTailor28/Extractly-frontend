"use client";

import React, { useState, useRef } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { DocumentRecord } from '../../types/document';
import { APP_CONFIG } from '../../config/app.config';
import { documentRepository } from '../../lib/repositories/document.repository';
import { getUserFacingErrorMessage } from '../../lib/api/errors';
import { extractDocumentLocally } from '../../lib/local/localExtraction';
import { saveDocumentsToStorage } from '../../lib/local/documentStorage';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  X,
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface StagedFile {
  id: string;
  name: string;
  size: string;
  fileType: 'pdf' | 'jpg' | 'png';
  progress: number;
  stage: 'queued' | 'preprocessing' | 'extracting' | 'validating' | 'ready' | 'needs_review' | 'failed';
  resultDocId?: string;
  hasIssue?: boolean;
  file?: File;
}

export const UploadModal: React.FC = () => {
  const { isUploadModalOpen, setUploadModalOpen, addDocument, navigate, addToast } = useAppStore();

  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isUploadModalOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(Array.from(e.target.files));
    }
  };

  const addFiles = (files: File[]) => {
    const newStaged: StagedFile[] = files.map((file, i) => {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'pdf';
      const fileType = (['pdf', 'jpg', 'png', 'jpeg'].includes(ext)
        ? ext === 'jpeg'
          ? 'jpg'
          : ext
        : 'pdf') as 'pdf' | 'jpg' | 'png';
      const sizeStr = (file.size / (1024 * 1024)).toFixed(1) + ' MB';

      return {
        id: 'upload_' + Date.now() + '_' + i,
        name: file.name,
        size: sizeStr,
        fileType,
        progress: 0,
        stage: 'queued',
        hasIssue: false,
        file,
      };
    });

    setStagedFiles((prev) => [...prev, ...newStaged]);
  };

  const startProcessingMock = async () => {
    const batch = [...stagedFiles];
    let okCount = 0;

    for (let index = 0; index < batch.length; index++) {
      const staged = batch[index];
      const file = staged.file;
      if (!file) {
        setStagedFiles((prev) =>
          prev.map((f) => (f.id === staged.id ? { ...f, stage: 'failed', progress: 100 } : f))
        );
        continue;
      }

      const setStage = (
        stage: StagedFile['stage'],
        progress: number,
        extra?: Partial<StagedFile>
      ) => {
        setStagedFiles((prev) =>
          prev.map((f) => (f.id === staged.id ? { ...f, stage, progress, ...extra } : f))
        );
      };

      try {
        setStage('preprocessing', 20);
        const doc = await extractDocumentLocally(file, staged.fileType, (s) => {
          if (s === 'preprocessing') setStage('preprocessing', 30);
          if (s === 'extracting') setStage('extracting', 65);
          if (s === 'validating') setStage('validating', 90);
        });

        addDocument(doc);
        saveDocumentsToStorage(useAppStore.getState().documents);
        okCount += 1;

        const finalStage =
          doc.status === 'needs_review' ? 'needs_review' : doc.status === 'failed' ? 'failed' : 'ready';
        setStage(finalStage, 100, {
          resultDocId: doc.id,
          hasIssue: finalStage === 'needs_review',
        });
      } catch (err) {
        setStage('failed', 100);
        addToast({
          title: `Failed: ${staged.name}`,
          message: getUserFacingErrorMessage(err),
          type: 'error',
        });
      }
    }

    setIsProcessing(false);
    setIsDone(true);
    if (okCount > 0) {
      addToast({
        title: 'Extraction Batch Complete',
        message: `${okCount} document${okCount === 1 ? '' : 's'} analyzed with local AI and saved to this browser.`,
        type: 'success',
      });
    }
  };

  const startProcessingApi = async () => {
    const files = stagedFiles.map((s) => s.file).filter((f): f is File => Boolean(f));
    if (files.length === 0) return;

    setStagedFiles((prev) =>
      prev.map((f) => ({ ...f, stage: 'preprocessing', progress: 20 }))
    );

    try {
      setStagedFiles((prev) =>
        prev.map((f) => ({ ...f, stage: 'extracting', progress: 55 }))
      );

      const created = await documentRepository.upload(files);

      // Poll each uploaded doc until settled
      await Promise.all(
        created.map(async (doc, i) => {
          const upsert = (updated: DocumentRecord) => {
            const docs = useAppStore.getState().documents;
            const without = docs.filter((d) => d.id !== updated.id);
            useAppStore.setState({ documents: [updated, ...without] });
          };

          upsert(doc);

          const settled = await documentRepository.pollUntilSettled(doc.id, upsert);
          const finalDoc = settled || doc;
          const stage =
            finalDoc.status === 'needs_review'
              ? 'needs_review'
              : finalDoc.status === 'failed'
                ? 'failed'
                : 'ready';

          setStagedFiles((prev) =>
            prev.map((f, idx) =>
              idx === i
                ? {
                    ...f,
                    stage,
                    progress: 100,
                    resultDocId: finalDoc.id,
                    hasIssue: stage === 'needs_review',
                  }
                : f
            )
          );
          upsert(finalDoc);
        })
      );

      setIsProcessing(false);
      setIsDone(true);
      addToast({
        title: 'Extraction Batch Complete',
        message: `${created.length} documents processed.`,
        type: 'success',
      });
    } catch (err) {
      setIsProcessing(false);
      setStagedFiles((prev) => prev.map((f) => ({ ...f, stage: 'failed', progress: 100 })));
      addToast({
        title: 'Upload failed',
        message: getUserFacingErrorMessage(err),
        type: 'error',
      });
    }
  };

  const startProcessing = () => {
    if (stagedFiles.length === 0) return;
    setIsProcessing(true);
    if (APP_CONFIG.USE_API) {
      void startProcessingApi();
    } else {
      void startProcessingMock();
    }
  };

  const handleClose = () => {
    setStagedFiles([]);
    setIsProcessing(false);
    setIsDone(false);
    setUploadModalOpen(false);
  };

  const readyCount = stagedFiles.filter((f) => f.stage === 'ready').length;
  const reviewCount = stagedFiles.filter((f) => f.stage === 'needs_review').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-[#F8FAF8]">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Ingest Invoices & Receipts
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {APP_CONFIG.USE_API
                ? 'Backend OCR extraction, key-value pairing, and arithmetic validation'
                : 'Local Gemini AI extraction — results saved in this browser'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4">
          {!isDone ? (
            <>
              {/* Dropzone */}
              {!isProcessing && (
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                    dragActive
                      ? 'border-[#0D7A53] bg-emerald-50/50'
                      : 'border-slate-200 hover:border-slate-300 bg-[#F8FAF8]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-xl bg-white shadow-2xs text-[#0D7A53] flex items-center justify-center mx-auto mb-3 border border-slate-200/80">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    Drop invoices and receipts here
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    or click to browse files from your computer
                  </p>
                  <div className="flex items-center justify-center gap-2 mt-4 text-xs text-slate-400 font-medium">
                    <span>PDF, JPG, PNG</span>
                    <span>•</span>
                    <span>Max 20MB per document</span>
                  </div>
                </div>
              )}

              {/* Staged files list */}
              {stagedFiles.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Staged Documents ({stagedFiles.length})</span>
                    {!isProcessing && (
                      <button
                        type="button"
                        onClick={() => setStagedFiles([])}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                    {stagedFiles.map((file) => (
                      <div
                        key={file.id}
                        className="p-3 rounded-xl border border-slate-200/80 bg-[#F8FAF8] text-xs flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5 truncate">
                            <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                            <span className="font-semibold text-slate-800 truncate">
                              {file.name}
                            </span>
                            <span className="text-slate-400 font-mono text-[11px]">
                              ({file.size})
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 text-xs shrink-0 font-semibold">
                            {file.stage === 'queued' && (
                              <span className="text-slate-400">Queued</span>
                            )}
                            {file.stage === 'preprocessing' && (
                              <span className="text-sky-600 flex items-center gap-1">
                                <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Preprocessing
                              </span>
                            )}
                            {file.stage === 'extracting' && (
                              <span className="text-[#0D7A53] flex items-center gap-1">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Extracting
                              </span>
                            )}
                            {file.stage === 'validating' && (
                              <span className="text-purple-600 flex items-center gap-1">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Validating
                              </span>
                            )}
                            {file.stage === 'ready' && (
                              <span className="text-[#0D7A53] flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                              </span>
                            )}
                            {file.stage === 'needs_review' && (
                              <span className="text-amber-700 flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full">
                                <AlertTriangle className="w-3.5 h-3.5" /> Needs Review
                              </span>
                            )}
                            {file.stage === 'failed' && (
                              <span className="text-rose-700 flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded-full">
                                <AlertTriangle className="w-3.5 h-3.5" /> Failed
                              </span>
                            )}
                          </div>
                        </div>

                        {isProcessing && (
                          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-[#0D7A53] h-1.5 rounded-full transition-all duration-300"
                              style={{ width: `${file.progress}%` }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Done summary screen */
            <div className="py-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#0D7A53] flex items-center justify-center mx-auto border border-emerald-200/60">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {stagedFiles.length} Documents Processed
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Optical OCR parsing and arithmetic integrity checks are complete.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 py-2">
                <div className="px-4 py-2 rounded-xl bg-[#F8FAF8] border border-slate-200 text-xs text-center">
                  <span className="font-bold text-[#0D7A53] text-lg block">
                    {readyCount}
                  </span>
                  <span className="text-slate-500 text-[11px]">
                    Auto-Approved
                  </span>
                </div>
                <div className="px-4 py-2 rounded-xl bg-[#F8FAF8] border border-slate-200 text-xs text-center">
                  <span className="font-bold text-amber-600 text-lg block">
                    {reviewCount}
                  </span>
                  <span className="text-slate-500 text-[11px]">
                    Review Required
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#F8FAF8] border-t border-slate-100 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={handleClose}
            className="px-3 py-2 text-slate-500 hover:text-slate-800 rounded-xl font-medium cursor-pointer transition-colors"
          >
            {isDone ? 'Close' : 'Cancel'}
          </button>

          {!isDone ? (
            <button
              type="button"
              disabled={stagedFiles.length === 0 || isProcessing}
              onClick={startProcessing}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>Extract Documents ({stagedFiles.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/documents');
                }}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-100 cursor-pointer bg-white"
              >
                View Documents Inbox
              </button>
              {reviewCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    navigate('/review');
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer shadow-xs"
                >
                  <span>Review Discrepancies ({reviewCount})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
