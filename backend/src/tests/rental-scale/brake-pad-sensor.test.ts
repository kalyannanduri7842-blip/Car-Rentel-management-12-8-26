import { evaluateBrakePadSensor } from '../../modules/rental-scale/brake-pad-sensor';

describe('evaluateBrakePadSensor', () => {
  it('classifies NORMAL, WARNING (<= 4.0), and CRITICAL (<= 2.5) mm', () => {
    expect(evaluateBrakePadSensor(5.6).severity).toBe('NORMAL');
    expect(evaluateBrakePadSensor(3.25).severity).toBe('WARNING');
    const crit = evaluateBrakePadSensor(1.75);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateBrakePadSensor(-1)).toThrow('liningMm');
  });
});
