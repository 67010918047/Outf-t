"use server";
import { randomBytes } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { CATS, rows, run } from "@/lib/db";
import { requireVerify } from "@/lib/flags";
import { deleteImage, saveImage } from "@/lib/storage";
import { sendVerification } from "@/lib/verify";
import { checkPassword, currentUser, endSession, hashPassword, startSession } from "@/lib/auth";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const dir = path.join(process.cwd(), "uploads");

async function needUser() {
  return (await currentUser()) ?? redirect("/login");
}

export async function register(f: FormData) {
  const name = text(f, "username"), email = text(f, "email").toLowerCase(), pw = String(f.get("password") ?? "");
  if (!/^[A-Za-z0-9_.]{3,30}$/.test(name) || pw.length < 8 || pw.length > 100) redirect("/register?error=input");
  // อีเมลไม่บังคับ: ถ้ากรอกต้องถูกรูปแบบและไม่ซ้ำ
  if (email && (email.length > 190 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) redirect("/register?error=email");
  if ((await rows("SELECT 1 FROM users WHERE username = ?", [name])).length) redirect("/register?error=taken");
  if (email && (await rows("SELECT 1 FROM users WHERE email = ?", [email])).length) redirect("/register?error=emailtaken");
  const r = email
    ? await run("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)", [name, email, hashPassword(pw)])
    : await run("INSERT INTO users (username, password_hash) VALUES (?, ?)", [name, hashPassword(pw)]);
  if (email) await sendVerification(r.insertId, email);
  await startSession(r.insertId);
  redirect("/");
}

export async function login(f: FormData) {
  const name = text(f, "username").slice(0, 30), pw = String(f.get("password") ?? "").slice(0, 100);
  const [t] = await rows("SELECT COUNT(*) n FROM login_attempts WHERE username = ? AND at > NOW() - INTERVAL 15 MINUTE", [name]);
  if (t.n >= 5) redirect("/login?error=wait");
  const [u] = await rows("SELECT id, password_hash FROM users WHERE username = ?", [name]);
  if (!u || !checkPassword(pw, u.password_hash)) {
    await run("INSERT INTO login_attempts (username) VALUES (?)", [name]);
    redirect("/login?error=wrong");
  }
  await startSession(u.id);
  redirect("/");
}

export async function logout() {
  await endSession();
  redirect("/");
}

export async function createPost(f: FormData) {
  const user = await needUser();
  if (requireVerify && !user.verified) redirect("/account?need=1");
  const file = f.get("image"), cat = text(f, "category");
  if (!(file instanceof File) || !file.size || file.size > 4_000_000 || !CATS.includes(cat)) redirect("/upload?error=1");
  const name = `${randomBytes(16).toString("hex")}.jpg`;
  await mkdir(dir, { recursive: true });
  let ok = true;
  try {
    // บันทึกใหม่เป็น JPG: ตรวจว่าเป็นรูปจริง ย่อขนาด และตัดข้อมูล GPS ออก
    const img = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 25_000_000 });
    await img.rotate().resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer().then((b) => saveImage(name, b));
  } catch {
    ok = false;
  }
  if (!ok) redirect("/upload?error=1");
  await run("INSERT INTO posts (user_id, image, caption, category) VALUES (?, ?, ?, ?)", [user.id, name, text(f, "caption").slice(0, 500), cat]);
  redirect("/");
}

export async function toggleLike(f: FormData) {
  const user = await needUser(), id = Number(f.get("id")) || 0;
  const r = await run("DELETE FROM likes WHERE user_id = ? AND post_id = ?", [user.id, id]);
  if (!r.affectedRows) await run("INSERT IGNORE INTO likes (user_id, post_id) VALUES (?, ?)", [user.id, id]);
  redirect(`/post/${id}`);
}

export async function deletePost(f: FormData) {
  const user = await needUser(), id = Number(f.get("id")) || 0;
  const [p] = await rows("SELECT image FROM posts WHERE id = ? AND user_id = ?", [id, user.id]);
  if (p) {
    await run("DELETE FROM posts WHERE id = ?", [id]);
    await deleteImage(p.image);
  }
  redirect("/");
}
