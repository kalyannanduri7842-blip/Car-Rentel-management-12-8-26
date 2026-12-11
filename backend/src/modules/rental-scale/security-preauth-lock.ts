export interface SecurityPreauthLockInput {
  preauthCaptured: boolean;
  avsMatched: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks pickup release unless card pre-auth hold and fraud AVS pass.
 */
export function verifySecurityPreauthLock(input: SecurityPreauthLockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.preauthCaptured) blockers.push('PREAUTH_MISSING');
  if (!input.avsMatched) blockers.push('AVS_MISMATCH');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
