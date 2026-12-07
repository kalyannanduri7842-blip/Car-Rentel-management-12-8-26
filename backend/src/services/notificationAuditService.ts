import { AuditLog, Notification } from '../models';
import { emitSocket } from '../sockets/socketManager';

export async function recordAudit(params: {
  actorId?: string;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
}) {
  await AuditLog.create(params);
}

export async function notifyUser(params: {
  userId: string;
  title: string;
  message: string;
  type: string;
  referenceId?: string;
}) {
  const n = await Notification.create(params);
  emitSocket(`user:${params.userId}`, 'notification:new', n.toObject());
}
