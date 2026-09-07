export interface ValidationRule {
  id: string;
  name: string;
  category: 'arithmetic' | 'integrity' | 'tax' | 'compliance';
  description: string;
  enabled: boolean;
  severity: 'critical' | 'warning';
  tolerance?: number;
}

export interface ValidationResult {
  isValid: boolean;
  flags: Array<{
    ruleId: string;
    severity: 'critical' | 'warning';
    message: string;
    field?: string;
  }>;
}
