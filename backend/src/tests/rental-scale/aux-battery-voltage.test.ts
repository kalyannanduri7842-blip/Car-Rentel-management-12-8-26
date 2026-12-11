import { evaluateAuxBatteryVoltage } from '../../modules/rental-scale/aux-battery-voltage';

describe('evaluateAuxBatteryVoltage', () => {
  it('classifies NORMAL, WARNING (<= 12.1), and CRITICAL (<= 11.5) V', () => {
    expect(evaluateAuxBatteryVoltage(16.94).severity).toBe('NORMAL');
    expect(evaluateAuxBatteryVoltage(11.8).severity).toBe('WARNING');
    const crit = evaluateAuxBatteryVoltage(8.05);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateAuxBatteryVoltage(-1)).toThrow('voltageV');
  });
});
