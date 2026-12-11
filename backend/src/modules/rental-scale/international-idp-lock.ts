export interface InternationalIdpLockInput {
  passportVerified: boolean;
  idpValidThroughTrip: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks foreign national handover without valid passport and IDP.
 */
export function verifyInternationalIdpLock(input: InternationalIdpLockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.passportVerified) blockers.push('PASSPORT_MISSING');
  if (!input.idpValidThroughTrip) blockers.push('IDP_EXPIRED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
