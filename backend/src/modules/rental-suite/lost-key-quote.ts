/**
 * Calculates lost smart key replacement charge plus programming and optional recovery tow.
 */
export function computeLostKeyCharge(isSmartProximity: boolean, requiresFlatbedTow: boolean): number {
  const keyCost = isSmartProximity ? 11500 : 4500;
  return keyCost + 1500 + (requiresFlatbedTow ? 3500 : 0);
}
