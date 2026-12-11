import { verifyCorporatePoInterlock } from '../../modules/rental-scale/corporate-po-interlock';

describe('verifyCorporatePoInterlock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyCorporatePoInterlock({ poNumberValid: false, travelDeskApproved: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['PO_INVALID']);

    expect(verifyCorporatePoInterlock({ poNumberValid: true, travelDeskApproved: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyCorporatePoInterlock({ poNumberValid: false, travelDeskApproved: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
