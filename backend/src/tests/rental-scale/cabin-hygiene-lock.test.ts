import { verifyCabinHygieneLock } from '../../modules/rental-scale/cabin-hygiene-lock';

describe('verifyCabinHygieneLock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyCabinHygieneLock({ ozoneSanitized: false, interiorVacuumed: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['SANITIZATION_PENDING']);

    expect(verifyCabinHygieneLock({ ozoneSanitized: true, interiorVacuumed: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyCabinHygieneLock({ ozoneSanitized: false, interiorVacuumed: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
