import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// ถ้าตั้ง BLOB_READ_WRITE_TOKEN จะเก็บรูปที่ Vercel Blob (สำหรับ Vercel) ถ้าไม่ตั้งจะเก็บในโฟลเดอร์ uploads เหมือนเดิม
const dir = path.join(process.cwd(), "uploads");
export const useBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;
export const blobUrl = (name: string) => `${(process.env.BLOB_BASE_URL ?? "").replace(/\/$/, "")}/img/${name}`;

export async function saveImage(name: string, data: Buffer) {
  if (useBlob()) {
    const { put } = await import("@vercel/blob");
    await put(`img/${name}`, data, { access: "public", addRandomSuffix: false, contentType: "image/jpeg" });
    return;
  }
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), data);
}
export async function deleteImage(name: string) {
  if (useBlob()) {
    const { del } = await import("@vercel/blob");
    await del(blobUrl(name)).catch(() => {});
    return;
  }
  await unlink(path.join(dir, name)).catch(() => {});
}
export const readLocalImage = (name: string) => readFile(path.join(dir, name));
