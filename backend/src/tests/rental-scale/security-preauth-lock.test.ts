import { verifySecurityPreauthLock } from '../../modules/rental-scale/security-preauth-lock';

describe('verifySecurityPreauthLock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifySecurityPreauthLock({ preauthCaptured: false, avsMatched: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['PREAUTH_MISSING']);

    expect(verifySecurityPreauthLock({ preauthCaptured: true, avsMatched: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifySecurityPreauthLock({ preauthCaptured: false, avsMatched: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
