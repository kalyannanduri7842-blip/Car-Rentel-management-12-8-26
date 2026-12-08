import { resolveCdwClaimLiability } from '../../modules/rental-policies/cdw-deductible';

describe('resolveCdwClaimLiability', () => {
  it('caps repair liability at deductible for BASIC_CDW and 0 for ZERO_DEP', () => {
    expect(resolveCdwClaimLiability(18000, 'BASIC_CDW').customerLiabilityInr).toBe(5000);
    expect(resolveCdwClaimLiability(18000, 'ZERO_DEP').insurerCoveredInr).toBe(18000);
  });

  it('voids waiver coverage on policy exclusions', () => {
    const res = resolveCdwClaimLiability(18000, 'ZERO_DEP', { unauthorizedDriver: true });
    expect(res.waiverVoided).toBe(true);
    expect(res.customerLiabilityInr).toBe(18000);
  });
});
