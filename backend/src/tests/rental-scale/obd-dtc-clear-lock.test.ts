import { verifyObdDtcClearLock } from '../../modules/rental-scale/obd-dtc-clear-lock';

describe('verifyObdDtcClearLock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyObdDtcClearLock({ noActiveCheckEngine: false, batteryTestPassed: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['ACTIVE_OBD_FAULT']);

    expect(verifyObdDtcClearLock({ noActiveCheckEngine: true, batteryTestPassed: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyObdDtcClearLock({ noActiveCheckEngine: false, batteryTestPassed: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
