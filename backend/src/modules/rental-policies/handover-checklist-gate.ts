export interface HandoverEvidence {
  exteriorPhotoCount: number;
  odometerPhotoPresent: boolean;
  rcAndInsuranceDocsVerified: boolean;
  spareWheelPresent: boolean;
}

export interface HandoverGateResult {
  readyToRelease: boolean;
  missingRequirements: string[];
}

/**
 * Validates checkout evidence completeness before unlocking vehicle handover signature.
 */
export function validateHandoverChecklist(evidence: HandoverEvidence): HandoverGateResult {
  const missingRequirements: string[] = [];
  if (evidence.exteriorPhotoCount < 4) missingRequirements.push('MIN_4_EXTERIOR_PHOTOS');
  if (!evidence.odometerPhotoPresent) missingRequirements.push('ODOMETER_PHOTO');
  if (!evidence.rcAndInsuranceDocsVerified) missingRequirements.push('VEHICLE_DOCS');
  if (!evidence.spareWheelPresent) missingRequirements.push('SPARE_WHEEL');
  return {
    readyToRelease: missingRequirements.length === 0,
    missingRequirements,
  };
}
