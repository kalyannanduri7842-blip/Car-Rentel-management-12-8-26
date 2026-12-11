import { evaluateEvThermalPack } from '../../modules/rental-scale/ev-thermal-pack';

describe('evaluateEvThermalPack', () => {
  it('classifies NORMAL, WARNING (>= 45), and CRITICAL (>= 55) C', () => {
    expect(evaluateEvThermalPack(27.0).severity).toBe('NORMAL');
    expect(evaluateEvThermalPack(50.0).severity).toBe('WARNING');
    const crit = evaluateEvThermalPack(66.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateEvThermalPack(-1)).toThrow('packTempC');
  });
});
