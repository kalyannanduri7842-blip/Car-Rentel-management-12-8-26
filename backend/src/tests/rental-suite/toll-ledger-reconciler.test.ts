import { settleFastagLedger } from '../../modules/rental-suite/toll-ledger-reconciler';

describe('settleFastagLedger', () => {
  it('drops duplicate plaza reads within 180s window', () => {
    const res = settleFastagLedger(
      [
        { plazaId: 'T1', epochMs: 1_000_000, tollInr: 120 },
        { plazaId: 'T1', epochMs: 1_120_000, tollInr: 120 },
        { plazaId: 'T2', epochMs: 4_000_000, tollInr: 230 },
      ],
      100
    );
    expect(res).toEqual({ validCount: 2, netDueInr: 250 });
  });
});
