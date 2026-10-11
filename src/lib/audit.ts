import { prisma } from "./db";

export async function logAudit(
  userId: string,
  action: string,
  entity: string,
  entityId: string,
  details?: any
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        details: details ? JSON.stringify(details) : null,
      },
    });
  } catch (error) {
    console.error("Failed to write audit log:", error);
  }
}
