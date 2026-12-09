/**
 * Reconciles held security deposit against check-in incidental charges.
 */
export function reconcileHoldBalance(heldInr: number, totalIncidentalFeesInr: number): { refundInr: number; balanceOwedInr: number } {
  const refundInr = Math.max(0, heldInr - totalIncidentalFeesInr);
  const balanceOwedInr = Math.max(0, totalIncidentalFeesInr - heldInr);
  return { refundInr, balanceOwedInr };
}
