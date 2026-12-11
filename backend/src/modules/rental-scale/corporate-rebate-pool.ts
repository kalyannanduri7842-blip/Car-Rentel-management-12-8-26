export interface CorporateRebatePoolSplit {
  volumeRebateAccrualInr: number;
  accountMgmtInr: number;
  netEnterpriseRevInr: number;
}

/**
 * Allocates enterprise billing across quarterly volume rebate pool and net yield.
 */
export function allocateCorporateRebatePool(grossAmount: number): CorporateRebatePoolSplit {
  if (!Number.isFinite(grossAmount) || grossAmount < 0) {
    throw new Error('grossAmount must be non-negative');
  }
  const volumeRebateAccrualInr = Number((grossAmount * (8 / 100)).toFixed(2));
  const accountMgmtInr = Number((grossAmount * (7 / 100)).toFixed(2));
  const netEnterpriseRevInr = Number(Math.max(0, grossAmount - volumeRebateAccrualInr - accountMgmtInr).toFixed(2));
  return { volumeRebateAccrualInr, accountMgmtInr, netEnterpriseRevInr };
}
