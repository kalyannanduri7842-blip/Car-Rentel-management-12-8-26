import { computeLostKeyCharge } from '../../modules/rental-suite/lost-key-quote';

describe('computeLostKeyCharge', () => {
  it('adds ECU reprogramming and flatbed recovery fees', () => {
    expect(computeLostKeyCharge(true, true)).toBe(16500);
    expect(computeLostKeyCharge(false, false)).toBe(6000);
  });
});
