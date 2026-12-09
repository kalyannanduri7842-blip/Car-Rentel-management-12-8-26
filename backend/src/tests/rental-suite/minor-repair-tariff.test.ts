import { computeMinorRepairCharge } from '../../modules/rental-suite/minor-repair-tariff';

describe('computeMinorRepairCharge', () => {
  it('reduces standardized repair invoice by 80% when CDW is active', () => {
    expect(computeMinorRepairCharge(['DENT', 'SCUFF'], true)).toBe(1440);
    expect(computeMinorRepairCharge(['DENT'], false)).toBe(5000);
  });
});
