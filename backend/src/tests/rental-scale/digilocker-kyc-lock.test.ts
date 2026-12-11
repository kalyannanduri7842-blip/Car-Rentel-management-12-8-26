import { verifyDigilockerKycLock } from '../../modules/rental-scale/digilocker-kyc-lock';

describe('verifyDigilockerKycLock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyDigilockerKycLock({ dlVerified: false, aadhaarVerified: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['DL_UNVERIFIED']);

    expect(verifyDigilockerKycLock({ dlVerified: true, aadhaarVerified: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyDigilockerKycLock({ dlVerified: false, aadhaarVerified: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
