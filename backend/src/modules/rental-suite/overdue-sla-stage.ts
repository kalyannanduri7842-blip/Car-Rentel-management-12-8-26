export type EscalationStage = 'ON_TIME' | 'GRACE' | 'REMINDER' | 'ESCALATED' | 'IMMOBILIZE';

/**
 * Classifies unreturned vehicle delay duration into automated escalation stages.
 */
export function resolveOverdueEscalation(overdueMinutes: number): EscalationStage {
  if (overdueMinutes <= 0) return 'ON_TIME';
  if (overdueMinutes <= 30) return 'GRACE';
  if (overdueMinutes <= 180) return 'REMINDER';
  if (overdueMinutes <= 720) return 'ESCALATED';
  return 'IMMOBILIZE';
}
