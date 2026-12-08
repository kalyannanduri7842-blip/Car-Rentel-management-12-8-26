import { validateHandoverChecklist } from '../../modules/rental-policies/handover-checklist-gate';

describe('validateHandoverChecklist', () => {
  it('identifies missing checkout evidence items accurately', () => {
    const res = validateHandoverChecklist({
      exteriorPhotoCount: 2,
      odometerPhotoPresent: false,
      rcAndInsuranceDocsVerified: true,
      spareWheelPresent: true,
    });
    expect(res.readyToRelease).toBe(false);
    expect(res.missingRequirements).toEqual(['MIN_4_EXTERIOR_PHOTOS', 'ODOMETER_PHOTO']);
  });
});
