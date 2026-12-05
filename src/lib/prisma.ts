import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const globalForPrisma = globalThis as unknown as { prismaNeon?: PrismaClient };
function createPrisma() {
 const connectionString = process.env.DATABASE_URL;
 if (!connectionString) throw new Error("DATABASE_URL não configurada.");
 return new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
}
export const prisma = globalForPrisma.prismaNeon ?? createPrisma();
if (process.env.NODE_ENV !== "production") globalForPrisma.prismaNeon = prisma;
