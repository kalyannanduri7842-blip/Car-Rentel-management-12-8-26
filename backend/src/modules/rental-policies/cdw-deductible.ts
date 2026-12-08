export type InsuranceTier = 'NONE' | 'BASIC_CDW' | 'ZERO_DEP';

export interface CdwClaimResolution {
  waiverVoided: boolean;
  customerLiabilityInr: number;
  insurerCoveredInr: number;
  voidReason?: string;
}

/**
 * Evaluates Collision Damage Waiver claim payout considering policy exclusions and plan deductible caps.
 */
export function resolveCdwClaimLiability(
  assessedRepairCostInr: number,
  tier: InsuranceTier,
  exclusions: { duiDetected?: boolean; unauthorizedDriver?: boolean; offRoadDamage?: boolean } = {}
): CdwClaimResolution {
  if (assessedRepairCostInr < 0) throw new Error('assessedRepairCostInr must be non-negative');
  if (exclusions.duiDetected || exclusions.unauthorizedDriver || exclusions.offRoadDamage) {
    return {
      waiverVoided: true,
      customerLiabilityInr: assessedRepairCostInr,
      insurerCoveredInr: 0,
      voidReason: 'Policy exclusion violated CDW terms',
    };
  }
  const deductibleCap = tier === 'ZERO_DEP' ? 0 : tier === 'BASIC_CDW' ? 5000 : Number.POSITIVE_INFINITY;
  const customerLiabilityInr = Math.min(assessedRepairCostInr, deductibleCap);
  return {
    waiverVoided: false,
    customerLiabilityInr,
    insurerCoveredInr: assessedRepairCostInr - customerLiabilityInr,
  };
}
