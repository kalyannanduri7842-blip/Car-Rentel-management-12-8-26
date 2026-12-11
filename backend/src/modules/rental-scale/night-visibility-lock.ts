export interface NightVisibilityLockInput {
  headlampsWorking: boolean;
  brakeLightsWorking: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks nighttime vehicle dispatch if headlights or brake lamps fail.
 */
export function verifyNightVisibilityLock(input: NightVisibilityLockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.headlampsWorking) blockers.push('HEADLAMP_FAULT');
  if (!input.brakeLightsWorking) blockers.push('BRAKE_LAMP_FAULT');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
