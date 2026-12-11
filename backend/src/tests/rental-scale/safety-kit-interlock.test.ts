import { verifySafetyKitInterlock } from '../../modules/rental-scale/safety-kit-interlock';

describe('verifySafetyKitInterlock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifySafetyKitInterlock({ firstAidPresent: false, warningTrianglePresent: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['FIRST_AID_MISSING']);

    expect(verifySafetyKitInterlock({ firstAidPresent: true, warningTrianglePresent: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifySafetyKitInterlock({ firstAidPresent: false, warningTrianglePresent: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
