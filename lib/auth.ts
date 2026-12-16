import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { rows, run } from "./db";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export function hashPassword(pw: string, salt = randomBytes(16).toString("hex")) {
  return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`;
}
export function checkPassword(pw: string, stored: string) {
  return timingSafeEqual(Buffer.from(hashPassword(pw, stored.split(":")[0])), Buffer.from(stored));
}
export async function startSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  await run("INSERT INTO sessions VALUES (?, ?, NOW() + INTERVAL 7 DAY)", [sha(token), userId]);
  (await cookies()).set("sid", token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 604800,
    secure: process.env.COOKIE_SECURE === "true",
  });
}
export async function endSession() {
  const jar = await cookies();
  await run("DELETE FROM sessions WHERE token_hash = ?", [sha(jar.get("sid")?.value ?? "")]);
  jar.delete("sid");
}
export async function endAllSessions(userId: number) {
  await run("DELETE FROM sessions WHERE user_id = ?", [userId]);
}
async function loadUser() {
  const token = (await cookies()).get("sid")?.value;
  if (!token) return null;
  const [u] = await rows(
    `SELECT u.id, u.username, u.avatar, u.email, u.email_verified_at, u.is_admin FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > NOW()`,
    [sha(token)],
  );
  return u
    ? { id: u.id as number, username: u.username as string, avatar: (u.avatar as string | null) ?? null, email: (u.email as string | null) ?? null, verified: !!u.email_verified_at, isAdmin: !!u.is_admin }
    : null;
}

// ใน 1 คำขอ ถามฐานข้อมูลเรื่องผู้ใช้ครั้งเดียว (เมนูและหน้าเว็บเรียกซ้ำได้โดยไม่ต้องถามอีก)
export const currentUser = cache(loadUser);
