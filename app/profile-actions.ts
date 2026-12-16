"use server";
import { randomBytes } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { deleteImage, saveImage } from "@/lib/storage";
import { currentUser } from "@/lib/auth";
import { rows, run } from "@/lib/db";

const dir = path.join(process.cwd(), "uploads");

export async function changeAvatar(f: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const file = f.get("avatar");
  const back = `/u/${user.username}`;
  if (!(file instanceof File) || !file.size || file.size > 4_000_000) redirect(`${back}?error=avatar`);
  const name = `${randomBytes(16).toString("hex")}.jpg`;
  await mkdir(dir, { recursive: true });
  try {
    await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 25_000_000 })
      .rotate().resize(320, 320, { fit: "cover" }).jpeg({ quality: 85 }).toBuffer().then((b) => saveImage(name, b));
  } catch {
    redirect(`${back}?error=avatar`);
  }
  const [old] = await rows("SELECT avatar FROM users WHERE id = ?", [user.id]);
  await run("UPDATE users SET avatar = ? WHERE id = ?", [name, user.id]);
  if (old?.avatar) await deleteImage(old.avatar);
  redirect(back);
}

export async function toggleFollow(f: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const target = Number(f.get("id")) || 0;
  const [t] = await rows("SELECT username FROM users WHERE id = ?", [target]);
  if (!t || target === user.id) redirect("/");
  const r = await run("DELETE FROM follows WHERE follower_id = ? AND following_id = ?", [user.id, target]);
  if (!r.affectedRows) await run("INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)", [user.id, target]);
  redirect(`/u/${t.username}`);
}
