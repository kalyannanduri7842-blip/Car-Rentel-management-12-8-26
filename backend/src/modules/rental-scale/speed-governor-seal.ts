export interface SpeedGovernorSealInput {
  limiterCalibrated: boolean;
  sealIntact: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Verifies speed-governor calibration certificate on commercial plates.
 */
export function verifySpeedGovernorSeal(input: SpeedGovernorSealInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.limiterCalibrated) blockers.push('GOVERNOR_UNCALIBRATED');
  if (!input.sealIntact) blockers.push('SEAL_TAMPERED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
