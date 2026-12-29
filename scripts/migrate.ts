import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { connection } from "../src/db/connection";

async function main() {
  const pool = new Pool(connection());
  await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  await pool.end();
  console.log("Database is up to date.");
}
main().catch((e) => { console.error("Database step failed:", e?.cause?.message ?? e?.message ?? e); process.exit(1); });
