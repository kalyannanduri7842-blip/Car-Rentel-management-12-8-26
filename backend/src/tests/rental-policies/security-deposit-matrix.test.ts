import { calculateSecurityDepositHold } from '../../modules/rental-policies/security-deposit-matrix';

describe('calculateSecurityDepositHold', () => {
  it('halves deposit for GOLD and waives for PLATINUM members', () => {
    expect(calculateSecurityDepositHold('SUV', 'STANDARD')).toBe(12000);
    expect(calculateSecurityDepositHold('SUV', 'GOLD')).toBe(6000);
    expect(calculateSecurityDepositHold('LUXURY', 'PLATINUM')).toBe(0);
  });
});
