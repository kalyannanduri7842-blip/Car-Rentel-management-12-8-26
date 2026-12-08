export type FleetClass = 'HATCHBACK' | 'SEDAN' | 'SUV' | 'LUXURY';
export type LoyaltyLevel = 'STANDARD' | 'GOLD' | 'PLATINUM';

const BASE_HOLD_INR: Record<FleetClass, number> = {
  HATCHBACK: 5000,
  SEDAN: 8000,
  SUV: 12000,
  LUXURY: 25000,
};

/**
 * Computes required refundable card hold by fleet segment and customer loyalty status.
 */
export function calculateSecurityDepositHold(fleetClass: FleetClass, loyalty: LoyaltyLevel): number {
  const base = BASE_HOLD_INR[fleetClass];
  if (loyalty === 'PLATINUM') return 0;
  if (loyalty === 'GOLD') return Math.round(base * 0.5);
  return base;
}
