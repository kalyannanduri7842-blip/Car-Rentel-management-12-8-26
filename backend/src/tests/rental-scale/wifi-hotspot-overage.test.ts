import { calculateWifiHotspotOverage } from '../../modules/rental-scale/wifi-hotspot-overage';

describe('calculateWifiHotspotOverage', () => {
  it('waives allowance up to 10 and calculates billable overage', () => {
    expect(calculateWifiHotspotOverage(10).netPayable).toBe(0);
    const billed = calculateWifiHotspotOverage(20);
    expect(billed.billableUnits).toBe(10);
    expect(billed.netPayable).toBe(531.0);
  });

  it('guards against negative inputs', () => {
    expect(() => calculateWifiHotspotOverage(-5)).toThrow('gigabytesUsed');
  });
});
