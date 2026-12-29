import type { PoolConfig } from "pg";

/** Turns DATABASE_URL into connection options, with a plain message when it is wrong. */
export function connection(raw = process.env.DATABASE_URL): PoolConfig {
  const value = raw?.trim();
  if (!value) throw new Error("DATABASE_URL is not set. Add it to the environment variables.");
  if (/\[?YOUR-PASSWORD\]?/i.test(value)) throw new Error("DATABASE_URL still says YOUR-PASSWORD. Put the real database password there.");
  let url: URL;
  try { url = new URL(value); } catch {
    throw new Error("DATABASE_URL cannot be read. If the password has characters such as @ # / ? %, use one with only letters and numbers.");
  }
  if (!/^postgres(ql)?:$/.test(url.protocol)) throw new Error("DATABASE_URL must start with postgresql://");
  if (["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname)) {
    if (process.env.VERCEL) throw new Error("DATABASE_URL points at localhost. Use the address of the online database.");
    return { connectionString: value };
  }
  for (const k of ["sslmode", "sslrootcert", "pgbouncer"]) url.searchParams.delete(k);
  // Supabase signs with its own authority. Set DATABASE_CA to its certificate to verify the
  // server as well; without it the connection is encrypted but the server is not verified.
  const ca = process.env.DATABASE_CA?.replace(/\\n/g, "\n");
  const supabase = /\.supabase\.(com|co)$/.test(url.hostname);
  return { connectionString: url.href, ssl: ca ? { ca } : { rejectUnauthorized: !supabase } };
}
