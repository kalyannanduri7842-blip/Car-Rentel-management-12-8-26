/**
 * Validates measured tread depths across tyres against 2.5mm dry or 3.2mm wet threshold.
 */
export function isTyreSetDispatchSafe(treadMmList: number[], wetProtocol: boolean): boolean {
  if (treadMmList.length < 4) throw new Error('At least 4 tyre measurements required');
  const floor = wetProtocol ? 3.2 : 2.5;
  return treadMmList.every((mm) => mm >= floor);
}
