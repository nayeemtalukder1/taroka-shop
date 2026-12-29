import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { connection } from "./connection";
import * as schema from "./schema";

const globalPool = globalThis as unknown as { shopPool?: Pool };
// Building the site imports this file before any query runs, so a missing address must not throw here.
const pool = globalPool.shopPool ?? new Pool({ ...(process.env.DATABASE_URL ? connection() : {}), max: 5 });
globalPool.shopPool = pool;

export const db = drizzle(pool, { schema });
export type Db = typeof db;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export * from "./schema";
