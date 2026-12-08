export interface DriverKycInput {
  licenseVerified: boolean;
  licenseExpiryIso: string;
  bookingReturnIso: string;
  isBlacklisted: boolean;
}

export interface KycCheckDecision {
  cleared: boolean;
  failureCode?: 'BLACKLISTED' | 'UNVERIFIED_KYC' | 'LICENSE_EXPIRES_BEFORE_RETURN';
}

/**
 * Enforces mandatory KYC approval, non-blacklisted status, and license validity past booking return timestamp.
 */
export function verifyDriverKycGate(input: DriverKycInput): KycCheckDecision {
  if (input.isBlacklisted) return { cleared: false, failureCode: 'BLACKLISTED' };
  if (!input.licenseVerified) return { cleared: false, failureCode: 'UNVERIFIED_KYC' };
  const exp = Date.parse(input.licenseExpiryIso);
  const ret = Date.parse(input.bookingReturnIso);
  if (Number.isNaN(exp) || Number.isNaN(ret)) throw new Error('Invalid expiry or booking date');
  if (exp < ret) return { cleared: false, failureCode: 'LICENSE_EXPIRES_BEFORE_RETURN' };
  return { cleared: true };
}
