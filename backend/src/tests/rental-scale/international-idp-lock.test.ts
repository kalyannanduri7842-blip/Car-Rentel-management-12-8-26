import { verifyInternationalIdpLock } from '../../modules/rental-scale/international-idp-lock';

describe('verifyInternationalIdpLock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyInternationalIdpLock({ passportVerified: false, idpValidThroughTrip: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['PASSPORT_MISSING']);

    expect(verifyInternationalIdpLock({ passportVerified: true, idpValidThroughTrip: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyInternationalIdpLock({ passportVerified: false, idpValidThroughTrip: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
