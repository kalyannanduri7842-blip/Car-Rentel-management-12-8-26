export interface WifiHotspotOverageBill {
  gigabytesUsed: number;
  billableUnits: number;
  grossCharge: number;
  netPayable: number;
}

/**
 * Bills in-car Wi-Fi roaming GB beyond 10 GB included trip bundle.
 */
export function calculateWifiHotspotOverage(units: number, customRate = 45): WifiHotspotOverageBill {
  if (!Number.isFinite(units) || units < 0 || customRate < 0) {
    throw new Error('gigabytesUsed and rate must be non-negative');
  }
  const billableUnits = Number(Math.max(0, units - 10).toFixed(2));
  const grossCharge = Number((billableUnits * customRate * (1 + 18 / 100)).toFixed(2));
  const cappedTotal = Math.min(1200, grossCharge);
  return {
    gigabytesUsed: units,
    billableUnits,
    grossCharge,
    netPayable: Number(cappedTotal.toFixed(2)),
  };
}
