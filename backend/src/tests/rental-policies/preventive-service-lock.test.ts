import { checkPreventiveServiceLock } from '../../modules/rental-policies/preventive-service-lock';

describe('checkPreventiveServiceLock', () => {
  it('locks dispatch inside 250km maintenance safety buffer', () => {
    expect(checkPreventiveServiceLock(19800, 20000).dispatchAllowed).toBe(false);
    expect(checkPreventiveServiceLock(19200, 20000).maintenanceAlertLevel).toBe('DUE_SOON');
    expect(checkPreventiveServiceLock(15000, 20000).maintenanceAlertLevel).toBe('OK');
  });
});
