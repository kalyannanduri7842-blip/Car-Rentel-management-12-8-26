export interface TelematicsUptimePctKpi {
  onlineDevices: number;
  enrolledFleet: number;
  ratePct: number;
  meetsTarget: boolean;
}

/**
 * Tracks active fleet vehicles reporting clean telemetry packets.
 */
export function computeTelematicsUptimePct(onlineDevices: number, enrolledFleet: number): TelematicsUptimePctKpi {
  if (onlineDevices < 0 || enrolledFleet <= 0) {
    throw new Error('onlineDevices must be non-negative and enrolledFleet strictly positive');
  }
  const ratePct = Number(((onlineDevices / enrolledFleet) * 100).toFixed(2));
  return {
    onlineDevices,
    enrolledFleet,
    ratePct,
    meetsTarget: ratePct >= 97,
  };
}
