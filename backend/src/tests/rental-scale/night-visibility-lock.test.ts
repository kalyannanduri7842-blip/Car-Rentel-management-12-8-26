import { verifyNightVisibilityLock } from '../../modules/rental-scale/night-visibility-lock';

describe('verifyNightVisibilityLock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyNightVisibilityLock({ headlampsWorking: false, brakeLightsWorking: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['HEADLAMP_FAULT']);

    expect(verifyNightVisibilityLock({ headlampsWorking: true, brakeLightsWorking: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyNightVisibilityLock({ headlampsWorking: false, brakeLightsWorking: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
