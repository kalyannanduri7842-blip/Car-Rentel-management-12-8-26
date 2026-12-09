import { computeChauffeurShiftCost } from '../../modules/rental-suite/chauffeur-duty-calc';

describe('computeChauffeurShiftCost', () => {
  it('charges overtime beyond 8h and overnight batta', () => {
    expect(computeChauffeurShiftCost(11, 1)).toBe(2390);
  });
});
