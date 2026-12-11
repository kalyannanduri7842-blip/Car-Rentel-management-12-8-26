export interface TaxiBadgeInterlockInput {
  psvBadgeValid: boolean;
  policeCleared: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Enforces commercial driver badge and police verification before shift.
 */
export function verifyTaxiBadgeInterlock(input: TaxiBadgeInterlockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.psvBadgeValid) blockers.push('PSV_BADGE_EXPIRED');
  if (!input.policeCleared) blockers.push('POLICE_CLEARANCE_MISSING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
