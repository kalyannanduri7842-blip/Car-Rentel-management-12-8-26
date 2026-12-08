import { assessOverspeedEvent } from '../../modules/rental-policies/overspeed-scorer';

describe('assessOverspeedEvent', () => {
  it('flags sustained >115 and >130 km/h breaches with fines and suspension', () => {
    expect(assessOverspeedEvent(98, 10).severity).toBe('NONE');
    expect(assessOverspeedEvent(122, 6).penaltyInr).toBe(1000);
    expect(assessOverspeedEvent(138, 2).suspendFutureBookings).toBe(true);
  });
});
