import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalPool = globalThis as unknown as { shopPool?: Pool };
const pool = globalPool.shopPool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 8 });
globalPool.shopPool = pool;

export const db = drizzle(pool, { schema });
export type Db = typeof db;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export * from "./schema";
