import { calculateDocumentCourierDispatch } from '../../modules/rental-scale/document-courier-dispatch';

describe('calculateDocumentCourierDispatch', () => {
  it('waives allowance up to 0 and calculates billable overage', () => {
    expect(calculateDocumentCourierDispatch(0).netPayable).toBe(0);
    const billed = calculateDocumentCourierDispatch(10);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(2124.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateDocumentCourierDispatch(-5)).toThrow('packets');
  });
});
