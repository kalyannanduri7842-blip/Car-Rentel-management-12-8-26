export interface DashcamSdRecordingInput {
  dashcamPowered: boolean;
  sdCardWritable: boolean;
  overrideAuthorized?: boolean;
}

/**
 * Ensures fleet dashcam records cleanly before chauffeur dispatch.
 */
export function verifyDashcamSdRecording(input: DashcamSdRecordingInput): { cleared: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (!input.dashcamPowered) blockers.push('DASHCAM_OFFLINE');
  if (!input.sdCardWritable) blockers.push('SD_STORAGE_FAULT');
  if (blockers.length === 0) return { cleared: true, blockers: [] };
  return { cleared: Boolean(input.overrideAuthorized), blockers };
}
