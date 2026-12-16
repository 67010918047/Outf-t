"use server";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { checkPassword, currentUser, endAllSessions, hashPassword, startSession } from "@/lib/auth";
import { rows, run } from "@/lib/db";
import { deleteImage, saveImage } from "@/lib/storage";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
async function needMe() {
  return (await currentUser()) ?? redirect("/login");
}

export async function saveProfile(f: FormData) {
  const me = await needMe();
  const name = text(f, "username"), bio = text(f, "bio").replace(/\r\n/g, "\n").slice(0, 150);
  if (!/^[A-Za-z0-9_.]{3,30}$/.test(name)) redirect("/settings?error=username");
  if ((await rows("SELECT 1 FROM users WHERE username = ? AND id <> ?", [name, me.id])).length) redirect("/settings?error=taken");
  try {
    await run("UPDATE users SET username = ?, bio = ? WHERE id = ?", [name, bio, me.id]);
  } catch {
    redirect("/settings?error=taken");
  }
  redirect("/settings?ok=profile");
}

export async function uploadAvatar(f: FormData) {
  const me = await needMe();
  const file = f.get("avatar");
  if (!(file instanceof File) || !file.size || file.size > 4_000_000) redirect("/settings?error=avatar");
  const name = `${randomBytes(16).toString("hex")}.jpg`;
  try {
    const buf = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 25_000_000 })
      .rotate().resize(320, 320, { fit: "cover" }).jpeg({ quality: 85 }).toBuffer();
    await saveImage(name, buf);
  } catch {
    redirect("/settings?error=avatar");
  }
  const [old] = await rows("SELECT avatar FROM users WHERE id = ?", [me.id]);
  await run("UPDATE users SET avatar = ? WHERE id = ?", [name, me.id]);
  if (old?.avatar) await deleteImage(old.avatar);
  redirect("/settings?ok=avatar");
}

export async function removeAvatar() {
  const me = await needMe();
  const [old] = await rows("SELECT avatar FROM users WHERE id = ?", [me.id]);
  await run("UPDATE users SET avatar = NULL WHERE id = ?", [me.id]);
  if (old?.avatar) await deleteImage(old.avatar);
  redirect("/settings?ok=removed");
}

export async function changePassword(f: FormData) {
  const me = await needMe();
  const cur = String(f.get("current") ?? ""), next = String(f.get("next") ?? ""), again = String(f.get("again") ?? "");
  if (next.length < 8 || next.length > 100 || next !== again) redirect("/settings?error=newpw");
  const [t] = await rows("SELECT COUNT(*) n FROM login_attempts WHERE username = ? AND at > NOW() - INTERVAL 15 MINUTE", [me.username]);
  if (t.n >= 5) redirect("/settings?error=wait");
  const [u] = await rows("SELECT password_hash FROM users WHERE id = ?", [me.id]);
  if (!u || !checkPassword(cur.slice(0, 100), u.password_hash)) {
    await run("INSERT INTO login_attempts (username) VALUES (?)", [me.username]);
    redirect("/settings?error=current");
  }
  await run("UPDATE users SET password_hash = ? WHERE id = ?", [hashPassword(next), me.id]);
  await endAllSessions(me.id); // ออกจากระบบทุกเครื่อง แล้วเข้าสู่ระบบเครื่องนี้ใหม่
  await startSession(me.id);
  redirect("/settings?ok=password");
}
