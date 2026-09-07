import { ValidationRule } from '../types/validation';

export const INITIAL_VALIDATION_RULES: ValidationRule[] = [
  {
    id: 'rule_arithmetic_sum',
    name: 'Line item totals must equal subtotal',
    category: 'arithmetic',
    description: 'Verifies that sum(quantity * unitPrice) matches the extracted subtotal within tolerance.',
    enabled: true,
    severity: 'critical',
    tolerance: 0.02
  },
  {
    id: 'rule_grand_total',
    name: 'Total calculation integrity',
    category: 'arithmetic',
    description: 'Ensures Subtotal + Tax - Discount + Shipping equals Grand Total within tolerance.',
    enabled: true,
    severity: 'critical',
    tolerance: 0.02
  },
  {
    id: 'rule_duplicate_detection',
    name: 'Duplicate invoice detection',
    category: 'integrity',
    description: 'Flags documents sharing both vendor ID and invoice number with existing records.',
    enabled: true,
    severity: 'warning'
  },
  {
    id: 'rule_future_date',
    name: 'Future invoice date check',
    category: 'compliance',
    description: 'Prevents acceptance of invoices dated more than 48 hours into the future.',
    enabled: true,
    severity: 'warning'
  },
  {
    id: 'rule_due_date_after_invoice',
    name: 'Due date order validation',
    category: 'integrity',
    description: 'Checks that the payment due date is on or after the invoice issuance date.',
    enabled: true,
    severity: 'warning'
  },
  {
    id: 'rule_required_fields',
    name: 'Required field completeness',
    category: 'compliance',
    description: 'Validates presence of Vendor Name, Invoice Number, Invoice Date, and Total Amount.',
    enabled: true,
    severity: 'critical'
  },
  {
    id: 'rule_plausible_tax_rate',
    name: 'Plausible tax rate validation',
    category: 'tax',
    description: 'Ensures the effective sales or VAT tax rate is within reasonable bounds (0% to 30%).',
    enabled: true,
    severity: 'warning',
    tolerance: 0.30
  }
];
