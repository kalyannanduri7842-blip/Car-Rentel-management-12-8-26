import { verifyChildLockDoorCheck } from '../../modules/rental-scale/child-lock-door-check';

describe('verifyChildLockDoorCheck', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyChildLockDoorCheck({ centralLockingOk: false, powerWindowsOk: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['LOCK_ACTUATOR_FAULT']);

    expect(verifyChildLockDoorCheck({ centralLockingOk: true, powerWindowsOk: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyChildLockDoorCheck({ centralLockingOk: false, powerWindowsOk: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
