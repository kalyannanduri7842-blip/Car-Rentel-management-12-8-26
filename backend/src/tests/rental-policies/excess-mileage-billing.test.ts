import { computeExcessMileageFee } from '../../modules/rental-policies/excess-mileage-billing';

describe('computeExcessMileageFee', () => {
  it('applies 10 km grace buffer before charging excess distance', () => {
    expect(computeExcessMileageFee(12000, 12360, 300, 14)).toEqual({
      drivenKm: 360,
      allowedKmWithGrace: 310,
      billableExcessKm: 50,
      excessFeeInr: 700,
    });
  });

  it('throws on odometer rollback', () => {
    expect(() => computeExcessMileageFee(500, 400, 200, 10)).toThrow('odometer');
  });
});
