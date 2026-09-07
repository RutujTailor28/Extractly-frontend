import { create } from 'zustand';
import { DocumentRecord, LineItem, ValidationFlag } from '../types/document';
import { Vendor, VendorExtractionHint } from '../types/vendor';
import { ValidationRule } from '../types/validation';
import { ApiKey, ApiUsageStats } from '../types/api';
import { AnalyticsSummary } from '../types/analytics';
import { INITIAL_DOCUMENTS } from '../data/documents';
import { INITIAL_VENDORS } from '../data/vendors';
import { INITIAL_VALIDATION_RULES } from '../data/validationRules';
import { INITIAL_API_KEYS, INITIAL_API_USAGE } from '../data/api';
import { INITIAL_ANALYTICS } from '../data/analytics';
import { APP_CONFIG } from '../config/app.config';
import { documentRepository } from '../lib/repositories/document.repository';
import { vendorRepository } from '../lib/repositories/vendor.repository';
import { apiKeyRepository } from '../lib/repositories/apiKey.repository';
import { getUserFacingErrorMessage } from '../lib/api/errors';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'warning' | 'error' | 'info';
}

interface AppState {
  // Navigation
  currentPath: string;
  navigate: (path: string) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;

  // Dialogs
  isUploadModalOpen: boolean;
  setUploadModalOpen: (open: boolean) => void;
  isCommandSearchOpen: boolean;
  setCommandSearchOpen: (open: boolean) => void;
  isShortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
  isApiDocsOpen: boolean;
  setApiDocsOpen: (open: boolean) => void;

  // Data
  documents: DocumentRecord[];
  currentDocument: DocumentRecord | null;
  selectDocument: (id: string | null) => void;
  vendors: Vendor[];
  validationRules: ValidationRule[];
  apiKeys: ApiKey[];
  apiUsage: ApiUsageStats;
  analytics: AnalyticsSummary;
  toasts: ToastMessage[];

  // Actions
  addToast: (
    titleOrObj: string | { title: string; message?: string; description?: string; type?: ToastMessage['type'] },
    description?: string,
    type?: ToastMessage['type']
  ) => void;
  removeToast: (id: string) => void;

  approveDocument: (id: string, auditor?: string, options?: { force?: boolean }) => Promise<void>;
  reExtractDocument: (id: string) => Promise<void>;
  updateDocumentField: (
    docId: string,
    field: 'invoiceNumber' | 'invoiceDate' | 'dueDate' | 'poNumber' | 'currency' | 'subtotal' | 'tax' | 'discount' | 'shipping' | 'total' | 'vendorName',
    value: any
  ) => void;
  /** Persist pending field/line-item edits to backend (no-op in mock mode). */
  saveDocumentChanges: (docId: string) => Promise<void>;
  updateLineItems: (docId: string, lineItems: LineItem[]) => void;
  updateDocumentLineItems: (docId: string, lineItems: LineItem[]) => void;
  resolveFlag: (docId: string, flagId: string, note?: string) => Promise<void>;
  autoFixArithmetic: (docId: string) => void;
  addDocument: (doc: DocumentRecord) => void;
  deleteDocument: (id: string) => Promise<void>;

  // Vendor actions
  addVendorHint: (vendorId: string, hint: Omit<VendorExtractionHint, 'id' | 'createdAt'>) => Promise<void>;
  deleteVendorHint: (vendorId: string, hintId: string) => Promise<void>;

  // Validation Rules actions
  toggleValidationRule: (ruleId: string) => void;
  updateRuleTolerance: (ruleId: string, tolerance: number) => void;

  // API Key actions
  createApiKey: (name: string, environment: 'production' | 'sandbox') => Promise<ApiKey>;
  revokeApiKey: (keyId: string) => Promise<void>;

  /** Pending field edits awaiting save (API mode). */
  pendingFieldEdits: Record<string, Record<string, unknown>>;
}

// Initial path helper
const getInitialPath = () => {
  if (typeof window !== 'undefined') {
    const path = window.location.pathname;
    if (path) return path;
  }
  return '/documents';
};

export const useAppStore = create<AppState>((set, get) => ({
  currentPath: '/documents',
  navigate: (path: string) => {
    if (typeof window !== 'undefined') {
      window.location.href = path;
    }
    set({ currentPath: path });
  },
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  isDarkMode: false,
  toggleDarkMode: () => {
    set((state) => {
      const next = !state.isDarkMode;
      if (typeof document !== 'undefined') {
        if (next) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
      return { isDarkMode: next };
    });
  },

  isUploadModalOpen: false,
  setUploadModalOpen: (open) => set({ isUploadModalOpen: open }),
  isCommandSearchOpen: false,
  setCommandSearchOpen: (open) => set({ isCommandSearchOpen: open }),
  isShortcutsOpen: false,
  setShortcutsOpen: (open) => set({ isShortcutsOpen: open }),
  isApiDocsOpen: false,
  setApiDocsOpen: (open) => set({ isApiDocsOpen: open }),

  documents: APP_CONFIG.USE_API ? [] : INITIAL_DOCUMENTS,
  currentDocument: null,
  pendingFieldEdits: {},
  selectDocument: (id) => {
    if (!id) {
      set({ currentDocument: null });
      return;
    }
    const doc = get().documents.find((d) => d.id === id) || null;
    set({ currentDocument: doc });
  },
  vendors: APP_CONFIG.USE_API ? [] : INITIAL_VENDORS,
  validationRules: INITIAL_VALIDATION_RULES,
  apiKeys: APP_CONFIG.USE_API ? [] : INITIAL_API_KEYS,
  apiUsage: INITIAL_API_USAGE,
  analytics: INITIAL_ANALYTICS,
  toasts: [],

  addToast: (titleOrObj, descArg, typeArg = 'info') => {
    const id = 'toast_' + Math.random().toString(36).substring(2, 9);
    let title = '';
    let description: string | undefined = undefined;
    let type: ToastMessage['type'] = 'info';

    if (typeof titleOrObj === 'object') {
      title = titleOrObj.title;
      description = titleOrObj.description || titleOrObj.message;
      type = titleOrObj.type || 'info';
    } else {
      title = titleOrObj;
      description = descArg;
      type = typeArg;
    }

    set((state) => ({
      toasts: [...state.toasts, { id, title, description, type }]
    }));
    setTimeout(() => {
      get().removeToast(id);
    }, 4500);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id)
    }));
  },

  approveDocument: async (id, auditor = 'Alex Morgan', options) => {
    try {
      // Persist pending edits before approval in API mode
      if (APP_CONFIG.USE_API) {
        await get().saveDocumentChanges(id);
      }

      const currentDoc =
        get().documents.find((d) => d.id === id) ||
        (get().currentDocument?.id === id ? get().currentDocument : null);
      const hasUnresolved = Boolean(
        currentDoc?.flags?.some((f) => !f.resolved)
      );
      // Human clicked Approve — acknowledge known validation issues when present.
      // Also default force=true when caller asks (Review confirm modal).
      let force = options?.force ?? hasUnresolved;

      let result: { status: string; approvedAt?: string; approvedBy?: string };
      try {
        result = await documentRepository.approve(id, {
          force,
          approvedBy: auditor,
        });
      } catch (err) {
        // Flags in store can be stale after save; retry once with force if backend
        // blocks on unresolved validation errors (matches "Approve with Discrepancies").
        const msg = getUserFacingErrorMessage(err);
        const needsForce =
          !force &&
          (msg.includes('unresolved validation') ||
            msg.includes('force=true') ||
            msg.includes('TOTAL_MISMATCH') ||
            msg.includes('LINE_ITEMS_SUBTOTAL'));
        if (!needsForce) throw err;
        force = true;
        result = await documentRepository.approve(id, {
          force: true,
          approvedBy: auditor,
        });
      }

      set((state) => {
        const updatedDocs = state.documents.map((doc) => {
          if (doc.id !== id) return doc;
          return {
            ...doc,
            status: 'approved' as const,
            flags: force ? doc.flags.map((f) => ({ ...f, resolved: true })) : doc.flags,
            auditor: result.approvedBy || auditor,
            approvedAt: result.approvedAt || new Date().toISOString(),
            history: [
              ...doc.history,
              {
                id: 'h_' + Date.now(),
                timestamp: new Date().toISOString(),
                action: force
                  ? 'Document approved (discrepancies acknowledged)'
                  : 'Document approved and verified',
                user: result.approvedBy || auditor,
              },
            ],
          };
        });

        const updatedAnalytics = {
          ...state.analytics,
          documentsProcessed: state.analytics.documentsProcessed + 1,
        };

        const current =
          state.currentDocument?.id === id
            ? updatedDocs.find((d) => d.id === id) || null
            : state.currentDocument;

        return {
          documents: updatedDocs,
          analytics: updatedAnalytics,
          currentDocument: current,
        };
      });

      get().addToast(
        'Document approved successfully',
        force
          ? `Document ${id} approved with acknowledged validation discrepancies.`
          : `Document ${id} marked as verified.`,
        'success'
      );
    } catch (err) {
      get().addToast('Approval failed', getUserFacingErrorMessage(err), 'error');
      throw err;
    }
  },

  reExtractDocument: async (id) => {
    set((state) => ({
      documents: state.documents.map((doc) => {
        if (doc.id !== id) return doc;
        return {
          ...doc,
          status: 'extracting',
          history: [
            ...doc.history,
            {
              id: 'h_' + Date.now(),
              timestamp: new Date().toISOString(),
              action: 'Re-extraction initiated',
            },
          ],
        };
      }),
    }));

    get().addToast('Re-extraction started', 'Re-processing document extraction.', 'info');

    try {
      if (!APP_CONFIG.USE_API) {
        await new Promise((r) => setTimeout(r, 2500));
        set((state) => ({
          documents: state.documents.map((doc) => {
            if (doc.id !== id) return doc;
            return {
              ...doc,
              status: 'ready',
              overallConfidence: 0.98,
              flags: [],
              history: [
                ...doc.history,
                {
                  id: 'h_' + Date.now(),
                  timestamp: new Date().toISOString(),
                  action: 'Re-extraction completed with high confidence',
                },
              ],
            };
          }),
        }));
        get().addToast('Extraction completed', 'Document re-extracted with 98% confidence.', 'success');
        return;
      }

      const refreshed = await documentRepository.reextract(id);
      if (refreshed) {
        set((state) => {
          const docs = state.documents.map((d) => (d.id === id ? refreshed : d));
          return {
            documents: docs,
            currentDocument: state.currentDocument?.id === id ? refreshed : state.currentDocument,
          };
        });
        get().addToast(
          'Extraction completed',
          `Document re-extracted (${Math.round(refreshed.overallConfidence * 100)}% confidence).`,
          'success'
        );
      }
    } catch (err) {
      get().addToast('Re-extraction failed', getUserFacingErrorMessage(err), 'error');
      throw err;
    }
  },

  updateDocumentField: (docId, field, value) => {
    set((state) => {
      const updatedDocs = state.documents.map((doc) => {
        if (doc.id !== docId) return doc;

        const updatedDoc = { ...doc, updatedAt: new Date().toISOString() };

        if (field === 'vendorName') {
          updatedDoc.vendor = {
            ...updatedDoc.vendor,
            name: value,
            confidence: 1.0,
          };
        } else if (field === 'currency') {
          updatedDoc.currency = value;
        } else {
          const currentField = updatedDoc[field];
          if (currentField) {
            (updatedDoc as any)[field] = {
              ...currentField,
              value,
              isEdited: true,
              originalValue: currentField.originalValue ?? currentField.value,
              confidence: 1.0,
            };
          }
        }

        if (field === 'subtotal' || field === 'total' || field === 'tax') {
          const itemsSum = updatedDoc.lineItems.reduce((acc, item) => acc + item.total, 0);
          const currentSubtotal = Number(updatedDoc.subtotal.value) || 0;

          if (Math.abs(itemsSum - currentSubtotal) < 0.05) {
            updatedDoc.flags = updatedDoc.flags.filter((f) => f.type !== 'arithmetic_mismatch');
          }
        }

        return updatedDoc;
      });

      const pending = {
        ...state.pendingFieldEdits,
        [docId]: {
          ...(state.pendingFieldEdits[docId] || {}),
          [field]: value,
        },
      };

      const current =
        state.currentDocument?.id === docId
          ? updatedDocs.find((d) => d.id === docId) || null
          : state.currentDocument;

      return { documents: updatedDocs, pendingFieldEdits: pending, currentDocument: current };
    });
  },

  saveDocumentChanges: async (docId) => {
    if (!APP_CONFIG.USE_API) return;

    const state = get();
    const pending = state.pendingFieldEdits[docId] || {};
    const doc = state.documents.find((d) => d.id === docId);
    if (!doc) return;

    const corrections = Object.entries(pending).map(([field, value]) => ({ field, value }));
    if (corrections.length > 0) {
      await documentRepository.saveFields(docId, corrections);
    }

    // Always sync line items when saving in API mode (edits may not be tracked separately)
    await documentRepository.saveLineItems(docId, doc.lineItems);

    set((s) => {
      const next = { ...s.pendingFieldEdits };
      delete next[docId];
      return { pendingFieldEdits: next };
    });
  },

  updateLineItems: (docId, lineItems) => {
    set((state) => {
      const updatedDocs = state.documents.map((doc) => {
        if (doc.id !== docId) return doc;

        const itemsSum = lineItems.reduce((acc, item) => acc + item.total, 0);
        const currentSubtotal = Number(doc.subtotal.value) || 0;

        let flags = doc.flags;
        if (Math.abs(itemsSum - currentSubtotal) < 0.05) {
          flags = flags.filter((f) => f.type !== 'arithmetic_mismatch');
        } else {
          const hasMismatchFlag = flags.some((f) => f.type === 'arithmetic_mismatch');
          if (!hasMismatchFlag) {
            flags = [
              ...flags,
              {
                id: 'flag_calc_' + Date.now(),
                severity: 'critical',
                type: 'arithmetic_mismatch',
                field: 'subtotal',
                message: `Line items sum to $${itemsSum.toFixed(2)} but subtotal is $${currentSubtotal.toFixed(2)}.`,
                resolved: false,
              },
            ];
          }
        }

        return {
          ...doc,
          lineItems,
          flags,
          updatedAt: new Date().toISOString(),
        };
      });

      const current =
        state.currentDocument?.id === docId
          ? updatedDocs.find((d) => d.id === docId) || null
          : state.currentDocument;

      return { documents: updatedDocs, currentDocument: current };
    });
  },

  updateDocumentLineItems: (docId, lineItems) => {
    get().updateLineItems(docId, lineItems);
  },

  resolveFlag: async (docId, flagId, note) => {
    try {
      await documentRepository.resolveFlag(docId, flagId);
      set((state) => ({
        documents: state.documents.map((doc) => {
          if (doc.id !== docId) return doc;
          return {
            ...doc,
            flags: doc.flags.map((flag) =>
              flag.id === flagId
                ? { ...flag, resolved: true, resolutionNote: note || 'Resolved by reviewer' }
                : flag
            ),
          };
        }),
      }));
      get().addToast('Validation warning resolved', 'Issue has been marked as verified.', 'info');
    } catch (err) {
      get().addToast('Could not resolve flag', getUserFacingErrorMessage(err), 'error');
    }
  },

  autoFixArithmetic: (docId) => {
    const doc = get().documents.find((d) => d.id === docId);
    if (!doc) return;

    const lineItemsSum = doc.lineItems.reduce((acc, item) => acc + item.total, 0);
    const taxRate = 0.08;
    const calculatedTax = Number((lineItemsSum * taxRate).toFixed(2));
    const calculatedTotal = Number((lineItemsSum + calculatedTax).toFixed(2));

    get().updateDocumentField(docId, 'subtotal', lineItemsSum);
    get().updateDocumentField(docId, 'tax', calculatedTax);
    get().updateDocumentField(docId, 'total', calculatedTotal);

    set((state) => ({
      documents: state.documents.map((d) => {
        if (d.id !== docId) return d;
        return {
          ...d,
          flags: d.flags.filter((f) => f.type !== 'arithmetic_mismatch'),
          history: [
            ...d.history,
            {
              id: 'h_' + Date.now(),
              timestamp: new Date().toISOString(),
              action: `Auto-corrected subtotal to sum of line items ($${lineItemsSum.toFixed(2)})`,
              user: 'Alex Morgan',
            },
          ],
        };
      }),
    }));

    get().addToast('Arithmetic reconciled', `Subtotal corrected to $${lineItemsSum.toFixed(2)}.`, 'success');
  },

  addDocument: (doc) => {
    set((state) => ({
      documents: [doc, ...state.documents],
    }));
  },

  deleteDocument: async (id) => {
    try {
      await documentRepository.delete(id);
      set((state) => ({
        documents: state.documents.filter((d) => d.id !== id),
        currentDocument: state.currentDocument?.id === id ? null : state.currentDocument,
      }));
      get().addToast('Document deleted', undefined, 'info');
    } catch (err) {
      get().addToast('Delete failed', getUserFacingErrorMessage(err), 'error');
      throw err;
    }
  },

  addVendorHint: async (vendorId, hintData) => {
    try {
      const newHint = await vendorRepository.addHint(vendorId, hintData);
      const hint: VendorExtractionHint = newHint || {
        id: 'hint_' + Date.now(),
        ...hintData,
        createdAt: new Date().toISOString().split('T')[0],
      };

      set((state) => ({
        vendors: state.vendors.map((v) => {
          if (v.id !== vendorId) return v;
          return {
            ...v,
            hints: [...v.hints, hint],
          };
        }),
      }));

      // Refresh vendor detail in API mode to pick up server-generated id
      if (APP_CONFIG.USE_API) {
        const refreshed = await vendorRepository.getVendor(vendorId);
        if (refreshed) {
          set((state) => ({
            vendors: state.vendors.map((v) => (v.id === vendorId ? refreshed : v)),
          }));
        }
      }

      get().addToast('Extraction hint added', `Hint saved for ${hintData.field}.`, 'success');
    } catch (err) {
      get().addToast('Could not add hint', getUserFacingErrorMessage(err), 'error');
    }
  },

  deleteVendorHint: async (vendorId, hintId) => {
    try {
      await vendorRepository.deleteHint(vendorId, hintId);
      set((state) => ({
        vendors: state.vendors.map((v) => {
          if (v.id !== vendorId) return v;
          return {
            ...v,
            hints: v.hints.filter((h) => h.id !== hintId),
          };
        }),
      }));
      get().addToast('Extraction hint removed', undefined, 'info');
    } catch (err) {
      get().addToast('Could not remove hint', getUserFacingErrorMessage(err), 'error');
    }
  },

  toggleValidationRule: (ruleId) => {
    set((state) => ({
      validationRules: state.validationRules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
    get().addToast('Validation rule updated', undefined, 'info');
  },

  updateRuleTolerance: (ruleId, tolerance) => {
    set((state) => ({
      validationRules: state.validationRules.map((r) =>
        r.id === ruleId ? { ...r, tolerance } : r
      ),
    }));
  },

  createApiKey: async (name, _environment) => {
    try {
      const newKey = await apiKeyRepository.createKey(name);
      set((state) => ({
        apiKeys: [newKey, ...state.apiKeys],
      }));
      get().addToast('API key generated', `Created key: ${name}`, 'success');
      return newKey;
    } catch (err) {
      get().addToast('Could not create API key', getUserFacingErrorMessage(err), 'error');
      throw err;
    }
  },

  revokeApiKey: async (keyId) => {
    try {
      await apiKeyRepository.revokeKey(keyId);
      set((state) => ({
        apiKeys: state.apiKeys.map((k) => (k.id === keyId ? { ...k, revoked: true } : k)),
      }));
      get().addToast('API key revoked', 'Key can no longer be used for extraction requests.', 'warning');
    } catch (err) {
      get().addToast('Could not revoke key', getUserFacingErrorMessage(err), 'error');
      throw err;
    }
  },
}));
