import { APP_CONFIG } from '@/config/app.config';
import * as integrationsApi from '@/lib/api/integrations.api';

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export const integrationRepository = {
  async getPreview(documentId: string) {
    if (!APP_CONFIG.USE_API) {
      await delay(100);
      return {
        provider: 'mock',
        document_id: documentId,
        ready: true,
        payload: {
          vendor: 'Acme Office Supplies',
          invoice_number: 'INV-2041',
          total: 1326.8,
          currency: 'USD',
        },
      };
    }
    return integrationsApi.getIntegrationPreview(documentId);
  },

  async sendToAccounting(documentId: string, provider = 'mock') {
    if (!APP_CONFIG.USE_API) {
      await delay(600);
      return {
        success: true,
        provider,
        document_id: documentId,
        external_reference: `MOCK-${Date.now()}`,
        message: 'Sent to mock accounting system.',
        sent_at: new Date().toISOString(),
        already_sent: false,
      };
    }
    return integrationsApi.sendToAccounting(documentId, provider);
  },

  async getHistory(documentId: string) {
    if (!APP_CONFIG.USE_API) {
      return { document_id: documentId, integrations: [] };
    }
    return integrationsApi.getIntegrationHistory(documentId);
  },
};
