export interface ChildLockDoorCheckInput {
  centralLockingOk: boolean;
  powerWindowsOk: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Ensures all doors lock cleanly and windows operate prior to delivery.
 */
export function verifyChildLockDoorCheck(input: ChildLockDoorCheckInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.centralLockingOk) blockers.push('LOCK_ACTUATOR_FAULT');
  if (!input.powerWindowsOk) blockers.push('WINDOW_REGULATOR_FAULT');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
