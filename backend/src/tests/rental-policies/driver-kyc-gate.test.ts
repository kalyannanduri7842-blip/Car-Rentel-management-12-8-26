import { verifyDriverKycGate } from '../../modules/rental-policies/driver-kyc-gate';

describe('verifyDriverKycGate', () => {
  it('blocks expired license or blacklisted driver', () => {
    expect(verifyDriverKycGate({ licenseVerified: true, licenseExpiryIso: '2026-12-10T00:00:00Z', bookingReturnIso: '2026-12-12T00:00:00Z', isBlacklisted: false }).failureCode).toBe('LICENSE_EXPIRES_BEFORE_RETURN');
    expect(verifyDriverKycGate({ licenseVerified: true, licenseExpiryIso: '2028-01-01T00:00:00Z', bookingReturnIso: '2026-12-12T00:00:00Z', isBlacklisted: true }).failureCode).toBe('BLACKLISTED');
  });

  it('clears valid verified drivers', () => {
    expect(verifyDriverKycGate({ licenseVerified: true, licenseExpiryIso: '2028-01-01T00:00:00Z', bookingReturnIso: '2026-12-12T00:00:00Z', isBlacklisted: false }).cleared).toBe(true);
  });
});
