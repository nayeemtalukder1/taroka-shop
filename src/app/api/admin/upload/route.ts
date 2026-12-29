import { db, media } from "@/db";
import { getUser } from "@/lib/auth";
import { siteUrl } from "@/lib/sslcommerz";

function sniff(b: Buffer) {
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}
export async function POST(req: Request) {
  if ((await getUser())?.role !== "admin") return Response.json({ error: "Not allowed" }, { status: 403 });
  if (req.headers.get("origin") !== new URL(siteUrl()).origin) return Response.json({ error: "Wrong origin" }, { status: 403 });
  if (Number(req.headers.get("content-length") ?? 0) > 3.5 * 1024 * 1024) return Response.json({ error: "Too large" }, { status: 413 });
  const file = (await req.formData()).get("file");
  if (!(file instanceof File) || file.size > 3 * 1024 * 1024) return Response.json({ error: "Too large" }, { status: 413 });
  const data = Buffer.from(await file.arrayBuffer()), mime = sniff(data);
  if (!mime) return Response.json({ error: "Not an image" }, { status: 415 });
  const [row] = await db.insert(media).values({ mime, data }).returning({ id: media.id });
  return Response.json({ url: `/media/${row.id}` });
}
