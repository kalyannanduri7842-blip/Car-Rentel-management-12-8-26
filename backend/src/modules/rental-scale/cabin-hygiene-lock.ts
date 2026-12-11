export interface CabinHygieneLockInput {
  ozoneSanitized: boolean;
  interiorVacuumed: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Enforces clean cabin signoff before listing car as READY_TO_RENT.
 */
export function verifyCabinHygieneLock(input: CabinHygieneLockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.ozoneSanitized) blockers.push('SANITIZATION_PENDING');
  if (!input.interiorVacuumed) blockers.push('CABIN_NOT_CLEANED');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
