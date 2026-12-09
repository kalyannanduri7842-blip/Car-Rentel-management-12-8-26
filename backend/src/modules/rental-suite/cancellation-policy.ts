/**
 * Computes cancellation refund amount according to hours remaining before scheduled pickup.
 */
export function calculateBookingCancellationRefund(paidInr: number, hoursNotice: number, noShow = false): number {
  if (noShow || hoursNotice <= 0) return 0;
  const pct = hoursNotice >= 48 ? 1 : hoursNotice >= 12 ? 0.75 : 0.5;
  return Number((paidInr * pct).toFixed(2));
}
