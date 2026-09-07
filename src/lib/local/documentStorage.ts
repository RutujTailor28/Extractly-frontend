import type { DocumentRecord } from '@/types/document';

const STORAGE_KEY = 'extractly.mock.documents.v1';

/** Max JSON size (~4.5MB) to stay under typical 5MB localStorage quotas. */
const MAX_BYTES = 4_500_000;

function stripHeavyPageImages(docs: DocumentRecord[]): DocumentRecord[] {
  return docs.map((doc) => {
    if (!doc.pageImages?.length) return doc;
    const light = doc.pageImages.map((p) => {
      // Keep small data URLs / http(s); drop huge blobs that blow quota
      if (p.url.startsWith('data:') && p.url.length > 180_000) {
        return { ...p, url: '' };
      }
      return p;
    }).filter((p) => p.url);
    return light.length ? { ...doc, pageImages: light } : { ...doc, pageImages: undefined };
  });
}

export function loadDocumentsFromStorage(): DocumentRecord[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;
    return parsed as DocumentRecord[];
  } catch {
    return null;
  }
}

export function saveDocumentsToStorage(docs: DocumentRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    const payload = stripHeavyPageImages(docs);
    let json = JSON.stringify(payload);
    if (json.length > MAX_BYTES) {
      // Drop page previews entirely, then oldest seed-style docs if still too big
      const withoutImages = payload.map(({ pageImages: _p, ...rest }) => rest);
      json = JSON.stringify(withoutImages);
      if (json.length > MAX_BYTES) {
        const trimmed = withoutImages.slice(0, Math.max(5, Math.floor(withoutImages.length / 2)));
        json = JSON.stringify(trimmed);
      }
    }
    window.localStorage.setItem(STORAGE_KEY, json);
  } catch (err) {
    console.warn('[extractly] Failed to persist documents to localStorage', err);
  }
}

export function clearDocumentsStorage(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
