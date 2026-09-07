/**
 * Legacy mock document helpers — kept for compatibility.
 * Prefer `documentRepository` for all new data access.
 */
import { documentRepository } from '@/lib/repositories/document.repository';
import { INITIAL_DOCUMENTS } from '@/data/documents';

export const documentService = {
  async getDocuments() {
    const result = await documentRepository.getDocuments({}, INITIAL_DOCUMENTS);
    return result.items;
  },
  async getDocumentById(id: string) {
    return documentRepository.getDocument(id, INITIAL_DOCUMENTS);
  },
  async simulatePipelineStep(_stepName: string, durationMs = 400) {
    await new Promise((r) => setTimeout(r, durationMs));
  },
};
