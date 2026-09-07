"use client";

import React, { useRef, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { APP_CONFIG } from '../config/app.config';
import { useExtractionJob } from '../hooks/useExtractionJob';
import { getUserFacingErrorMessage } from '../lib/api/errors';
import {
  Key,
  Copy,
  Check,
  Send,
  Plus,
  Terminal,
  X,
  Upload,
} from 'lucide-react';

export const DeveloperApiPage: React.FC = () => {
  const { apiKeys, createApiKey, revokeApiKey, addToast, apiUsage } = useAppStore();
  const { run, isLoading: isLoadingTest, result, setResult } = useExtractionJob();

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [selectedEndpoint, setSelectedEndpoint] = useState<'extract' | 'get' | 'verify'>('extract');
  const [testResult, setTestResult] = useState<string | null>(null);
  const [playgroundKey, setPlaygroundKey] = useState('');
  const [includeMetadata, setIncludeMetadata] = useState(false);
  const [createdKeyModal, setCreatedKeyModal] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const displayKeyHint =
    playgroundKey ||
    apiKeys.find((k) => k.rawKey)?.rawKey ||
    apiKeys[0]?.maskedKey ||
    'ext_live_••••••••';

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
    addToast({ title: 'Copied to Clipboard', message: 'Value copied.', type: 'info' });
  };

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    setIsCreating(true);
    try {
      const key = await createApiKey(newKeyName.trim(), 'production');
      setNewKeyName('');
      if (key.rawKey) {
        setCreatedKeyModal(key.rawKey);
      }
    } catch {
      // toast from store
    } finally {
      setIsCreating(false);
    }
  };

  const runTestQuery = async () => {
    try {
      const data = await run(selectedFile, playgroundKey, { includeMetadata });
      const text = JSON.stringify(data, null, 2);
      setTestResult(text);
      setResult(data);
    } catch (err) {
      setTestResult(null);
      addToast({
        title: 'Playground request failed',
        message: getUserFacingErrorMessage(err),
        type: 'error',
      });
    }
  };

  const curlSnippet =
    selectedEndpoint === 'extract'
      ? `curl -X POST ${APP_CONFIG.API_BASE_URL}/api/v1/extract \\
  -H "X-API-Key: ${displayKeyHint}" \\
  -F "file=@invoice.pdf" \\
  -F "webhook_url=https://your-domain.com/webhooks/extractly"`
      : selectedEndpoint === 'get'
        ? `curl -X GET ${APP_CONFIG.API_BASE_URL}/api/v1/documents/{document_id} \\
  -H "Accept: application/json"`
        : `curl -X POST ${APP_CONFIG.API_BASE_URL}/api/v1/documents/{document_id}/approve \\
  -H "Accept: application/json"`;

  const activeKeys = apiKeys.filter((k) => !k.revoked);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">API & Integrations</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Programmatic REST endpoints, automated webhooks, and OCR ingestion playground.
        </p>
      </div>

      {/* Usage strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl border border-slate-200/80 bg-white text-xs">
          <div className="text-slate-500">Requests (period)</div>
          <div className="text-lg font-bold text-slate-900 mt-0.5">{apiUsage.requestsToday}</div>
        </div>
        <div className="p-3 rounded-xl border border-slate-200/80 bg-white text-xs">
          <div className="text-slate-500">Avg latency</div>
          <div className="text-lg font-bold text-slate-900 mt-0.5">
            {apiUsage.averageResponseTimeMs} ms
          </div>
        </div>
        <div className="p-3 rounded-xl border border-slate-200/80 bg-white text-xs">
          <div className="text-slate-500">Error rate</div>
          <div className="text-lg font-bold text-slate-900 mt-0.5">
            {apiUsage.errorRatePercentage}%
          </div>
        </div>
        <div className="p-3 rounded-xl border border-slate-200/80 bg-white text-xs">
          <div className="text-slate-500">Daily limit</div>
          <div className="text-lg font-bold text-slate-900 mt-0.5">{apiUsage.dailyLimit}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl border border-slate-200/80 bg-white space-y-4 shadow-xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-sm font-bold text-slate-900">
              <Key className="w-4 h-4 text-[#0D7A53]" />
              <span>Active API Credentials</span>
            </div>

            <div className="space-y-3">
              {activeKeys.length === 0 && (
                <p className="text-xs text-slate-500">No active API keys yet.</p>
              )}
              {apiKeys.map((k) => (
                <div
                  key={k.id}
                  className={`p-3.5 rounded-xl border border-slate-200/80 bg-[#F8FAF8] space-y-2 text-xs ${
                    k.revoked ? 'opacity-50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{k.name}</span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {k.revoked ? 'Revoked' : `Created ${k.createdAt.split('T')[0]}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-xs text-slate-700">
                    <span className="truncate flex-1">{k.maskedKey}</span>
                    {!k.revoked && k.rawKey && (
                      <button
                        type="button"
                        onClick={() => copyToClipboard(k.rawKey!, k.id)}
                        className="text-slate-400 hover:text-slate-700 cursor-pointer p-0.5"
                      >
                        {copiedKey === k.id ? (
                          <Check className="w-3.5 h-3.5 text-[#0D7A53]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-0.5">
                    <span className="text-slate-400">Last used: {k.lastUsedAt}</span>
                    {!k.revoked && (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Revoke this API key? This cannot be undone.')) {
                            void revokeApiKey(k.id);
                          }
                        }}
                        className="text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleCreateKey} className="pt-2 flex gap-2">
              <input
                type="text"
                placeholder="Key label (e.g. Production Worker)..."
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200/80 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0D7A53]"
              />
              <button
                type="submit"
                disabled={!newKeyName.trim() || isCreating}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] disabled:opacity-40 rounded-xl transition-colors cursor-pointer shadow-xs shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isCreating ? 'Creating…' : 'Generate'}</span>
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-2xl border border-slate-200/80 bg-white space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Terminal className="w-4 h-4 text-[#0D7A53]" />
                <span>API Endpoint Playground</span>
              </div>
              <div className="flex items-center gap-1 bg-[#F8FAF8] p-1 rounded-xl border border-slate-200/70 text-xs">
                {(['extract', 'get', 'verify'] as const).map((ep) => (
                  <button
                    key={ep}
                    type="button"
                    onClick={() => setSelectedEndpoint(ep)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      selectedEndpoint === ep
                        ? 'bg-[#0D7A53] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ep.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {selectedEndpoint === 'extract' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    API key (not stored)
                  </label>
                  <input
                    type="password"
                    autoComplete="off"
                    value={playgroundKey}
                    onChange={(e) => setPlaygroundKey(e.target.value)}
                    placeholder="ext_live_…"
                    className="w-full px-3 py-2 bg-white border border-slate-200/80 rounded-xl font-mono"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-xl bg-[#F8FAF8] cursor-pointer font-semibold text-slate-700"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {selectedFile ? selectedFile.name : 'Select file'}
                  </button>
                  <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeMetadata}
                      onChange={(e) => setIncludeMetadata(e.target.checked)}
                    />
                    Include metadata
                  </label>
                </div>
              </div>
            )}

            <div className="relative rounded-xl bg-slate-900 p-3.5 text-slate-200 font-mono text-xs overflow-x-auto border border-slate-800">
              <div className="flex justify-between items-center text-[11px] text-slate-400 pb-2 mb-2 border-b border-slate-800 select-none">
                <span className="font-semibold uppercase text-slate-300">cURL Request</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(curlSnippet);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="flex items-center gap-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  {copiedCode ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="text-xs leading-relaxed text-emerald-400">{curlSnippet}</pre>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-500">
                {APP_CONFIG.USE_API
                  ? 'Calls POST /api/v1/extract with your key'
                  : 'Simulate engine response in sandbox:'}
              </span>
              <button
                type="button"
                disabled={isLoadingTest}
                onClick={() => void runTestQuery()}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D7A53] hover:bg-[#0A6544] disabled:opacity-40 rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isLoadingTest ? 'Dispatching...' : 'Test Request'}</span>
              </button>
            </div>

            {testResult && (
              <div className="space-y-1.5 pt-3 border-t border-slate-100 animate-in fade-in duration-150">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0D7A53]">
                  <Check className="w-4 h-4" />
                  <span>Response received</span>
                </div>
                <div className="rounded-xl bg-slate-900 p-3.5 text-emerald-400 font-mono text-xs overflow-x-auto border border-slate-800 max-h-80 overflow-y-auto">
                  <pre>{testResult}</pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* One-time API key reveal modal */}
      {createdKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Copy your API key now</h3>
                <p className="text-xs text-slate-500 mt-1">
                  You will not be able to see the full key again.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreatedKeyModal(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="font-mono text-xs bg-[#F8FAF8] border border-slate-200 rounded-xl p-3 break-all">
              {createdKeyModal}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => copyToClipboard(createdKeyModal, 'new')}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
              <button
                type="button"
                onClick={() => setCreatedKeyModal(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0D7A53] rounded-xl cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
