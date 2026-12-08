/**
 * Computes one-way return relocation fee: free for same branch, INR 450 intra-city, INR 14/km inter-city.
 */
export function calculateOneWayDropFee(
  pickupBranchId: string,
  dropoffBranchId: string,
  interBranchKm: number,
  sameCity: boolean
): number {
  if (interBranchKm < 0) throw new Error('interBranchKm cannot be negative');
  if (pickupBranchId.trim() === dropoffBranchId.trim()) return 0;
  if (sameCity) return 450;
  return Math.round(600 + interBranchKm * 14);
}
