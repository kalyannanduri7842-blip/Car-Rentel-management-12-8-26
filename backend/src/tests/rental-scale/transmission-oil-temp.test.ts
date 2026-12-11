import { evaluateTransmissionOilTemp } from '../../modules/rental-scale/transmission-oil-temp';

describe('evaluateTransmissionOilTemp', () => {
  it('classifies NORMAL, WARNING (>= 115), and CRITICAL (>= 130) C', () => {
    expect(evaluateTransmissionOilTemp(69.0).severity).toBe('NORMAL');
    expect(evaluateTransmissionOilTemp(122.5).severity).toBe('WARNING');
    const crit = evaluateTransmissionOilTemp(156.0);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateTransmissionOilTemp(-1)).toThrow('atfTempC');
  });
});
