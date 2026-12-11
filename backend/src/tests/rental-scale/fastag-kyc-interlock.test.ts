import { verifyFastagKycInterlock } from '../../modules/rental-scale/fastag-kyc-interlock';

describe('verifyFastagKycInterlock', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyFastagKycInterlock({ rfidTagReadable: false, walletFunded: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['FASTAG_UNREADABLE']);

    expect(verifyFastagKycInterlock({ rfidTagReadable: true, walletFunded: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyFastagKycInterlock({ rfidTagReadable: false, walletFunded: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
