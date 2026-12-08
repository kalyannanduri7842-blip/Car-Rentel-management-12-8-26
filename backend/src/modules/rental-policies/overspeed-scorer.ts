export interface OverspeedAssessment {
  severity: 'NONE' | 'WARNING' | 'MODERATE_VIOLATION' | 'CRITICAL_GOVERNOR_BREACH';
  penaltyInr: number;
  suspendFutureBookings: boolean;
}

/**
 * Assesses speed-governor breaches across enterprise rental fleet thresholds.
 */
export function assessOverspeedEvent(peakSpeedKmh: number, sustainedMinutes: number): OverspeedAssessment {
  if (peakSpeedKmh < 0 || sustainedMinutes < 0) throw new Error('Speed and duration must be non-negative');
  if (peakSpeedKmh <= 100) {
    return { severity: 'NONE', penaltyInr: 0, suspendFutureBookings: false };
  }
  if (peakSpeedKmh <= 115) {
    return { severity: 'WARNING', penaltyInr: 0, suspendFutureBookings: false };
  }
  if (peakSpeedKmh <= 130) {
    return { severity: 'MODERATE_VIOLATION', penaltyInr: sustainedMinutes >= 5 ? 1000 : 500, suspendFutureBookings: false };
  }
  return { severity: 'CRITICAL_GOVERNOR_BREACH', penaltyInr: 2500, suspendFutureBookings: true };
}
