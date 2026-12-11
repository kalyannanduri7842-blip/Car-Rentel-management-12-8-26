export interface FastagKycInterlockInput {
  rfidTagReadable: boolean;
  walletFunded: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Confirms readable RFID windshield tag and funded wallet before trip.
 */
export function verifyFastagKycInterlock(input: FastagKycInterlockInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.rfidTagReadable) blockers.push('FASTAG_UNREADABLE');
  if (!input.walletFunded) blockers.push('FASTAG_LOW_BALANCE');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
