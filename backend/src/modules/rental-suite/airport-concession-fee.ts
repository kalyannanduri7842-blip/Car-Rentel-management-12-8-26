/**
 * Computes airport terminal concession fee capped at INR 1500 plus INR 180 staging parking.
 */
export function computeAirportFee(baseRental: number, isAirportLocation: boolean): number {
  if (!isAirportLocation) return 0;
  return Number((Math.min(1500, baseRental * 0.11) + 180).toFixed(2));
}
