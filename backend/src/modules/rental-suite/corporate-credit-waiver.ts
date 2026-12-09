/**
 * Validates B2B corporate credit solvency before granting deposit-free Net-30 invoicing.
 */
export function canWaiveCorporateHold(creditLimit: number, outstanding: number, proposedTotal: number, active: boolean): boolean {
  if (!active || proposedTotal < 0) return false;
  return outstanding + proposedTotal <= creditLimit;
}
