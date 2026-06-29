import { prisma } from '../config/db';

export async function audit(action: string, entity: string, userId?: string, entityId?: string, metadata?: unknown) {
  await prisma.auditLog.create({
    data: {
      action,
      entity,
      userId,
      entityId,
      metadata: metadata ? JSON.stringify(metadata) : undefined
    }
  });
}
