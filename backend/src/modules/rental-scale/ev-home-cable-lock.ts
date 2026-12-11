export interface EvHomeCableLockInput {
  portableCableInTrunk: boolean;
  chargingRfidPresent: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Verifies portable charger and network RFID card inside EV trunk.
 */
export function verifyEvHomeCableLock(input: EvHomeCableLockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.portableCableInTrunk) blockers.push('EVSE_CABLE_MISSING');
  if (!input.chargingRfidPresent) blockers.push('CHARGING_CARD_MISSING');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
