export interface PlazaCrossing {
  plazaId: string;
  epochMs: number;
  tollInr: number;
}

/**
 * Deduplicates 3-minute plaza double scans and applies prepaid toll allowance offset.
 */
export function settleFastagLedger(crossings: PlazaCrossing[], allowanceInr: number): { validCount: number; netDueInr: number } {
  const sorted = [...crossings].sort((a, b) => a.epochMs - b.epochMs);
  const seen = new Map<string, number>();
  let gross = 0;
  let validCount = 0;
  for (const c of sorted) {
    const prev = seen.get(c.plazaId);
    if (prev !== undefined && c.epochMs - prev <= 180_000) continue;
    seen.set(c.plazaId, c.epochMs);
    gross += c.tollInr;
    validCount += 1;
  }
  return { validCount, netDueInr: Math.max(0, gross - allowanceInr) };
}
