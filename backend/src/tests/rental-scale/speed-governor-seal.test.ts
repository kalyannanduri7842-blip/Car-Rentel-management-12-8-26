import { verifySpeedGovernorSeal } from '../../modules/rental-scale/speed-governor-seal';

describe('verifySpeedGovernorSeal', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifySpeedGovernorSeal({ limiterCalibrated: false, sealIntact: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['GOVERNOR_UNCALIBRATED']);

    expect(verifySpeedGovernorSeal({ limiterCalibrated: true, sealIntact: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifySpeedGovernorSeal({ limiterCalibrated: false, sealIntact: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
