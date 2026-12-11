import { verifyWheelJackLugwrench } from '../../modules/rental-scale/wheel-jack-lugwrench';

describe('verifyWheelJackLugwrench', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyWheelJackLugwrench({ scissorJackPresent: false, lugWrenchPresent: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['JACK_MISSING']);

    expect(verifyWheelJackLugwrench({ scissorJackPresent: true, lugWrenchPresent: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyWheelJackLugwrench({ scissorJackPresent: false, lugWrenchPresent: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
