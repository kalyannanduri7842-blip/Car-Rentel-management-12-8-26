import { computeAssetRoiPct } from '../../modules/rental-suite/asset-yield-kpi';

describe('computeAssetRoiPct', () => {
  it('calculates annualized ROI after monthly depreciation and opex', () => {
    expect(computeAssetRoiPct(1200000, 48, 52000, 9000)).toBe(18);
  });
});
