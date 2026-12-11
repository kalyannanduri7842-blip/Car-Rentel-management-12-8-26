import { verifyEvHomeCableLock } from '../../modules/rental-scale/ev-home-cable-lock';

describe('verifyEvHomeCableLock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyEvHomeCableLock({ portableCableInTrunk: false, chargingRfidPresent: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['EVSE_CABLE_MISSING']);

    expect(verifyEvHomeCableLock({ portableCableInTrunk: true, chargingRfidPresent: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyEvHomeCableLock({ portableCableInTrunk: false, chargingRfidPresent: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
