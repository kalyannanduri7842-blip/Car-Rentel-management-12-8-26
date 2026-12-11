import { evaluateHubParkingBayCap } from '../../modules/rental-scale/hub-parking-bay-cap';

describe('evaluateHubParkingBayCap', () => {
  it('classifies NORMAL, WARNING (>= 85), and CRITICAL (>= 96) %', () => {
    expect(evaluateHubParkingBayCap(51.0).severity).toBe('NORMAL');
    expect(evaluateHubParkingBayCap(90.5).severity).toBe('WARNING');
    const crit = evaluateHubParkingBayCap(115.2);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateHubParkingBayCap(-1)).toThrow('occupiedPct');
  });
});
