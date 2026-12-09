import { computeBorderTaxEstimate } from '../../modules/rental-suite/interstate-border-tax';

describe('computeBorderTaxEstimate', () => {
  it('deduplicates state entries and applies 7-seater rate', () => {
    expect(computeBorderTaxEstimate('TS', ['TS', 'AP', 'KA', 'ap'], 7)).toBe(1900);
  });
});
