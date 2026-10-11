import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  const isPooled =
    (connectionString || '').includes('pgbouncer=true') ||
    (connectionString || '').includes(':6543');
  const pool = new Pool({
    connectionString,
    ...(isPooled ? { max: 1 } : {}),
  });
  const adapter = new PrismaPg(pool, isPooled ? { preparedStatements: false } : undefined);
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
