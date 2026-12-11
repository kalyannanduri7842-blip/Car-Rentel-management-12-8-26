import { verifyDashcamSdRecording } from '../../modules/rental-scale/dashcam-sd-recording';

describe('verifyDashcamSdRecording', () => {
  it('blocks clearance when mandatory checks fail and permits explicit override', () => {
    const failed = verifyDashcamSdRecording({ dashcamPowered: false, sdCardWritable: true });
    expect(failed.cleared).toBe(false);
    expect(failed.blockers).toEqual(['DASHCAM_OFFLINE']);

    expect(verifyDashcamSdRecording({ dashcamPowered: true, sdCardWritable: true })).toEqual({ cleared: true, blockers: [] });
    expect(verifyDashcamSdRecording({ dashcamPowered: false, sdCardWritable: false, overrideAuthorized: true }).cleared).toBe(true);
  });
});
