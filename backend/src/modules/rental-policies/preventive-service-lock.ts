export interface ServiceLockStatus {
  dispatchAllowed: boolean;
  kmRemainingUntilService: number;
  maintenanceAlertLevel: 'OK' | 'DUE_SOON' | 'LOCKED_OVERDUE';
}

/**
 * Evaluates vehicle odometer readiness against scheduled preventive maintenance limits.
 */
export function checkPreventiveServiceLock(
  currentOdometerKm: number,
  nextServiceDueKm: number,
  lockBufferKm = 250
): ServiceLockStatus {
  if (currentOdometerKm < 0 || nextServiceDueKm <= 0) throw new Error('Invalid odometer threshold');
  const kmRemaining = nextServiceDueKm - currentOdometerKm;
  if (kmRemaining <= lockBufferKm) {
    return { dispatchAllowed: false, kmRemainingUntilService: kmRemaining, maintenanceAlertLevel: 'LOCKED_OVERDUE' };
  }
  if (kmRemaining <= 1000) {
    return { dispatchAllowed: true, kmRemainingUntilService: kmRemaining, maintenanceAlertLevel: 'DUE_SOON' };
  }
  return { dispatchAllowed: true, kmRemainingUntilService: kmRemaining, maintenanceAlertLevel: 'OK' };
}
