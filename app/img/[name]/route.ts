import { blobUrl, readLocalImage, useBlob } from "@/lib/storage";

const CACHE = "public, max-age=31536000, immutable"; // ชื่อไฟล์สุ่มและไม่เปลี่ยนเนื้อหา

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-f0-9]{32}\.jpg$/.test(name)) return new Response(null, { status: 404 });
  if (useBlob()) return new Response(null, { status: 302, headers: { Location: blobUrl(name), "Cache-Control": CACHE } });
  try {
    const data = await readLocalImage(name);
    return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": CACHE } });
  } catch {
    return new Response(null, { status: 404 });
  }
}
