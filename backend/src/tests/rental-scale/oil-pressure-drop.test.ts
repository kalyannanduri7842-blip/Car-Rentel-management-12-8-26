import { evaluateOilPressureDrop } from '../../modules/rental-scale/oil-pressure-drop';

describe('evaluateOilPressureDrop', () => {
  it('classifies NORMAL, WARNING (<= 25), and CRITICAL (<= 16) PSI', () => {
    expect(evaluateOilPressureDrop(35.0).severity).toBe('NORMAL');
    expect(evaluateOilPressureDrop(20.5).severity).toBe('WARNING');
    const crit = evaluateOilPressureDrop(11.2);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateOilPressureDrop(-1)).toThrow('oilPsi');
  });
});
