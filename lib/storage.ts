import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// Vercel Blob ใช้เมื่อกำหนด BLOB_READ_WRITE_TOKEN; Railway ใช้ persistent volume ผ่าน UPLOAD_DIR
// Railway Volume ต้อง mount ที่ /app/uploads และกำหนด UPLOAD_DIR=/app/uploads
// เครื่อง local ใช้โฟลเดอร์ uploads ใน project ตามเดิม
export const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
export const useBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;
export const blobUrl = (name: string) => `${(process.env.BLOB_BASE_URL ?? "").replace(/\/$/, "")}/img/${name}`;

export async function saveImage(name: string, data: Buffer) {
  if (useBlob()) {
    const { put } = await import("@vercel/blob");
    await put(`img/${name}`, data, { access: "public", addRandomSuffix: false, contentType: "image/jpeg" });
    return;
  }
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, name), data);
}
export async function deleteImage(name: string) {
  if (useBlob()) {
    const { del } = await import("@vercel/blob");
    await del(blobUrl(name)).catch(() => {});
    return;
  }
  await unlink(path.join(uploadDir, name)).catch(() => {});
}
export const readLocalImage = (name: string) => readFile(path.join(uploadDir, name));
