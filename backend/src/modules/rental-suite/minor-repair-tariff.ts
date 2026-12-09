const TARIFF: Record<'SCUFF' | 'DENT' | 'CRACKED_LAMP', number> = {
  SCUFF: 2200,
  DENT: 5000,
  CRACKED_LAMP: 6500,
};

/**
 * Estimates customer repair liability from inspection damage items with optional 80% CDW reduction.
 */
export function computeMinorRepairCharge(items: Array<'SCUFF' | 'DENT' | 'CRACKED_LAMP'>, cdwActive: boolean): number {
  const gross = items.reduce((s, item) => s + TARIFF[item], 0);
  return cdwActive ? Math.round(gross * 0.2) : gross;
}
