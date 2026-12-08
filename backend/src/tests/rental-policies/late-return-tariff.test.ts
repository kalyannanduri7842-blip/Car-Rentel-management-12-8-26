import { computeLateReturnTariff } from '../../modules/rental-policies/late-return-tariff';

describe('computeLateReturnTariff', () => {
  it('grants 30-minute grace window and bills 1.5x hourly beyond it', () => {
    expect(computeLateReturnTariff(25, 300).lateFeeInr).toBe(0);
    expect(computeLateReturnTariff(110, 300)).toEqual({ lateMinutes: 110, billableLateHours: 2, lateFeeInr: 900 });
  });
});
