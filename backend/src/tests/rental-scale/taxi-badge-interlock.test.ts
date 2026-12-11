import { verifyTaxiBadgeInterlock } from '../../modules/rental-scale/taxi-badge-interlock';

describe('verifyTaxiBadgeInterlock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyTaxiBadgeInterlock({ psvBadgeValid: false, policeCleared: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['PSV_BADGE_EXPIRED']);

    expect(verifyTaxiBadgeInterlock({ psvBadgeValid: true, policeCleared: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyTaxiBadgeInterlock({ psvBadgeValid: false, policeCleared: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
