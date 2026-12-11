export interface SafetyKitInterlockInput {
  firstAidPresent: boolean;
  warningTrianglePresent: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Verifies mandatory highway emergency kit prior to dispatch signoff.
 */
export function verifySafetyKitInterlock(input: SafetyKitInterlockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.firstAidPresent) blockers.push('FIRST_AID_MISSING');
  if (!input.warningTrianglePresent) blockers.push('TRIANGLE_MISSING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
