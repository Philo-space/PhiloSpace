import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import { logger } from './utils/logger';

neonConfig.webSocketConstructor = ws;

// DATABASE_URL is optional — the app runs in fully local / BYOK mode without it.
// Set DATABASE_URL only if you want to enable optional server-side persistence features.
export let db: ReturnType<typeof drizzle> | null = null;
export let pool: Pool | null = null;

if (process.env.DATABASE_URL) {
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzle({ client: pool, schema });
  logger.info('Database connection established');
} else {
  logger.info('DATABASE_URL not set — running in local-only mode (no server-side persistence)');
}

