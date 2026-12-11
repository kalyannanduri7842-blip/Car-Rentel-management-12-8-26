export interface WheelJackLugwrenchInput {
  scissorJackPresent: boolean;
  lugWrenchPresent: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Blocks outstation dispatch when jack or lug wrench kit is missing.
 */
export function verifyWheelJackLugwrench(input: WheelJackLugwrenchInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.scissorJackPresent) blockers.push('JACK_MISSING');
  if (!input.lugWrenchPresent) blockers.push('LUG_WRENCH_MISSING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
