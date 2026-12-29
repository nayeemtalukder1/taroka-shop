import { eq } from "drizzle-orm";
import { db, settings, type Db, type Tx } from "@/db";
import { defaultSettings, type ShopSettings } from "./settings-shape";

export async function getSettings(conn: Db | Tx = db): Promise<ShopSettings> {
  const [row] = await conn.select().from(settings).where(eq(settings.key, "shop"));
  return { ...defaultSettings, ...((row?.value as Partial<ShopSettings>) ?? {}) };
}
