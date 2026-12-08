export interface GstInvoiceBreakdown {
  sacCode: '996601' | '997311';
  gstRatePct: 5 | 18;
  cgstAmount: number;
  sgstAmount: number;
  totalTaxAmount: number;
  grandTotal: number;
}

/**
 * Splits passenger vehicle GST by Indian SAC slab: 5% with fuel/driver vs 18% self-drive without fuel.
 */
export function computeRentalGstBreakdown(taxableSubtotal: number, withFuelIncluded: boolean): GstInvoiceBreakdown {
  if (taxableSubtotal < 0) throw new Error('taxableSubtotal cannot be negative');
  const gstRatePct: 5 | 18 = withFuelIncluded ? 5 : 18;
  const sacCode = withFuelIncluded ? '996601' : '997311';
  const totalTaxAmount = Number(((taxableSubtotal * gstRatePct) / 100).toFixed(2));
  const cgstAmount = Number((totalTaxAmount / 2).toFixed(2));
  const sgstAmount = Number((totalTaxAmount - cgstAmount).toFixed(2));

  return {
    sacCode,
    gstRatePct,
    cgstAmount,
    sgstAmount,
    totalTaxAmount,
    grandTotal: Number((taxableSubtotal + totalTaxAmount).toFixed(2)),
  };
}
