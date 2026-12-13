import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";

// Neon serverless driver adapter: works on Cloudflare Workers (no raw TCP /
// native query-engine binary) and on Node (Render/local) alike, as long as
// DATABASE_URL points at Neon. WebSocket is global in Workers and Node >= 22.
neonConfig.webSocketConstructor = WebSocket;

const g = globalThis as any;

function createClient(): PrismaClient {
  const connectionString =
    process.env.DATABASE_URL ||
    "postgresql://user:password@localhost:5432/db?sslmode=require";
  const adapter = new PrismaNeon({ connectionString });
  return new PrismaClient({ adapter });
}

export const db: PrismaClient = g.__db || createClient();
if (process.env.NODE_ENV !== "production") g.__db = db;

export const parseArr = (s: string): string[] => {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
};
