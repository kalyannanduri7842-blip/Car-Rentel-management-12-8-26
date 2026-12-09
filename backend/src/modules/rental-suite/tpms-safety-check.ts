/**
 * Detects slow leaks by flagging any tyre corner below 80% of OEM spec PSI.
 */
export function hasCriticalTyrePressureDrop(specPsi: number, cornerPsis: number[]): boolean {
  return cornerPsis.some((psi) => psi < specPsi * 0.8);
}
