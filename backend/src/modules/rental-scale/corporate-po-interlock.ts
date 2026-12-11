export interface CorporatePoInterlockInput {
  poNumberValid: boolean;
  travelDeskApproved: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Enforces valid PO code and travel-desk approval for postpaid trips.
 */
export function verifyCorporatePoInterlock(input: CorporatePoInterlockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.poNumberValid) blockers.push('PO_INVALID');
  if (!input.travelDeskApproved) blockers.push('APPROVAL_PENDING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
