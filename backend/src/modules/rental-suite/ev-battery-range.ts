/**
 * Computes net dispatchable EV kilometers reserving a 12% safety buffer.
 */
export function calculateEvUsableKm(wltpKm: number, sohPct: number, socPct: number, hvacDerate = 0.9): number {
  if (wltpKm <= 0 || sohPct <= 0 || sohPct > 100 || socPct < 0 || socPct > 100) {
    throw new Error('Invalid EV battery parameters');
  }
  const gross = wltpKm * (sohPct / 100) * (socPct / 100) * hvacDerate;
  return Number((gross * 0.88).toFixed(1));
}
