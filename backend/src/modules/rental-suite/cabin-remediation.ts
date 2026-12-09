/**
 * Computes return cabin detailing fee based on inspection cleanliness grade.
 */
export function resolveCabinCleaningCharge(grade: 'NORMAL' | 'PET_HAIR' | 'SMOKE'): number {
  if (grade === 'NORMAL') return 0;
  return grade === 'PET_HAIR' ? 1200 : 2800;
}
