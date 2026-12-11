export interface ObdDtcClearLockInput {
  noActiveCheckEngine: boolean;
  batteryTestPassed: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks vehicle dispatch when check-engine fault codes remain active.
 */
export function verifyObdDtcClearLock(input: ObdDtcClearLockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.noActiveCheckEngine) blockers.push('ACTIVE_OBD_FAULT');
  if (!input.batteryTestPassed) blockers.push('WEAK_BATTERY');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
