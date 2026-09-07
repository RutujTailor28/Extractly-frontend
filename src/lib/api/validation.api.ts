import { apiGet, apiPatch } from './client';
import type { ValidationRulesApi } from '@/types/api-responses';

export async function getValidationRules(): Promise<ValidationRulesApi> {
  return apiGet<ValidationRulesApi>('/api/v1/validation/rules');
}

export async function updateValidationRules(
  rules: { rule_code: string; enabled: boolean; config?: Record<string, unknown> }[]
): Promise<ValidationRulesApi> {
  return apiPatch<ValidationRulesApi>('/api/v1/validation/rules', { rules });
}

export async function getHealth() {
  return apiGet<{ status: string; service: string; database: string }>('/health');
}
