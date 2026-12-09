import { estimateEvCo2SavedKg } from '../../modules/rental-suite/ev-esg-carbon';

describe('estimateEvCo2SavedKg', () => {
  it('computes CO2 savings for zero-tailpipe EV trips', () => {
    expect(estimateEvCo2SavedKg(800)).toBe(116);
  });
});
