import { evaluateCoolantThermalGuard } from '../../modules/rental-scale/coolant-thermal-guard';

describe('evaluateCoolantThermalGuard', () => {
  it('classifies NORMAL, WARNING (>= 98), and CRITICAL (>= 108) C', () => {
    expect(evaluateCoolantThermalGuard(58.8).severity).toBe('NORMAL');
    expect(evaluateCoolantThermalGuard(103.0).severity).toBe('WARNING');
    const crit = evaluateCoolantThermalGuard(129.6);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateCoolantThermalGuard(-1)).toThrow('coolantTempC');
  });
});
