export interface DigilockerKycLockInput {
  dlVerified: boolean;
  aadhaarVerified: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks self-drive key handover until both DL and Aadhaar checks clear.
 */
export function verifyDigilockerKycLock(input: DigilockerKycLockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.dlVerified) blockers.push('DL_UNVERIFIED');
  if (!input.aadhaarVerified) blockers.push('AADHAAR_PENDING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
