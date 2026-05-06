import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import logger from "../utils/logger.js";

/**
 * Prisma database client singleton with pg driver adapter.
 * Prisma v7 requires a driver adapter for direct database connections.
 */

/** @type {PrismaClient} */
let prisma;

if (!globalThis.__prisma) {
  // Create a pg Pool for the adapter
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes("sslmode=require")
      ? { rejectUnauthorized: false }
      : undefined,
  });

  const adapter = new PrismaPg(pool);

  globalThis.__prisma = new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? [
            { emit: "event", level: "query" },
            { emit: "event", level: "error" },
            { emit: "event", level: "warn" },
          ]
        : [{ emit: "event", level: "error" }],
  });

  // Log queries in development
  if (process.env.NODE_ENV === "development") {
    globalThis.__prisma.$on("query", (e) => {
      logger.debug(`Prisma Query (${e.duration}ms)`, { query: e.query });
    });
  }

  globalThis.__prisma.$on("error", (e) => {
    logger.error("Prisma Error", { message: e.message });
  });
}

prisma = globalThis.__prisma;

export default prisma;
