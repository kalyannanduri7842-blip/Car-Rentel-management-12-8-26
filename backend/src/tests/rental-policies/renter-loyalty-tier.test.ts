import { evaluateRenterLoyalty } from '../../modules/rental-policies/renter-loyalty-tier';

describe('evaluateRenterLoyalty', () => {
  it('assigns SILVER, GOLD, and PLATINUM based on spend and trip milestones', () => {
    expect(evaluateRenterLoyalty(10000, 1).tier).toBe('BRONZE');
    expect(evaluateRenterLoyalty(30000, 4).tier).toBe('SILVER');
    expect(evaluateRenterLoyalty(80000, 9).pointsEarnMultiplier).toBe(1.5);
    expect(evaluateRenterLoyalty(160000, 16).freeUpgradeVouchers).toBe(4);
  });
});
