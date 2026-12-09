/**
 * Estimates unique inter-state border crossing taxes excluding home registration state.
 */
export function computeBorderTaxEstimate(homeState: string, visitedStates: string[], seats: number): number {
  const uniqueExternal = new Set(
    visitedStates.map((s) => s.trim().toUpperCase()).filter((s) => s && s !== homeState.trim().toUpperCase())
  );
  return uniqueExternal.size * (seats > 6 ? 950 : 550);
}
