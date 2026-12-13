"use server";
import { redirect } from "next/navigation";
import { currentUser, endAllSessions, hashPassword } from "@/lib/auth";
import { rows, run } from "@/lib/db";
import { consumeToken, recentToken } from "@/lib/tokens";
import { sendReset, sendVerification } from "@/lib/verify";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function saveEmail(f: FormData) {
  const me = await currentUser();
  if (!me) redirect("/login");
  const email = text(f, "email").toLowerCase();
  if (email.length > 190 || !EMAIL.test(email)) redirect("/account?error=email");
  if ((await rows("SELECT 1 FROM users WHERE email = ? AND id <> ?", [email, me.id])).length) redirect("/account?error=taken");
  if (email !== me.email) await run("UPDATE users SET email = ?, email_verified_at = NULL WHERE id = ?", [email, me.id]);
  await sendVerification(me.id, email);
  redirect("/account?sent=1");
}

export async function resendVerification() {
  const me = await currentUser();
  if (!me) redirect("/login");
  if (!me.email || me.verified) redirect("/account");
  if (await recentToken(me.id, "verify", 60)) redirect("/account?wait=1");
  await sendVerification(me.id, me.email);
  redirect("/account?sent=1");
}

export async function confirmEmail(f: FormData) {
  const userId = await consumeToken(text(f, "token"), "verify");
  if (!userId) redirect("/verify?error=1");
  await run("UPDATE users SET email_verified_at = NOW() WHERE id = ?", [userId]);
  redirect("/verify?done=1");
}

export async function requestReset(f: FormData) {
  const email = text(f, "email").toLowerCase();
  if (EMAIL.test(email) && email.length <= 190) {
    const [u] = await rows("SELECT id FROM users WHERE email = ?", [email]);
    // ตอบเหมือนกันเสมอ เพื่อไม่ให้ใครเดาได้ว่าอีเมลไหนมีบัญชี
    if (u && !(await recentToken(u.id, "reset", 60))) await sendReset(u.id, email);
  }
  redirect("/forgot?sent=1");
}

export async function resetPassword(f: FormData) {
  const token = text(f, "token"), pw = String(f.get("password") ?? ""), again = String(f.get("again") ?? "");
  if (!/^[a-f0-9]{64}$/.test(token)) redirect("/forgot?error=expired");
  if (pw.length < 8 || pw.length > 100 || pw !== again) redirect(`/reset?token=${token}&error=pw`);
  const userId = await consumeToken(token, "reset");
  if (!userId) redirect("/forgot?error=expired");
  await run("UPDATE users SET password_hash = ?, email_verified_at = COALESCE(email_verified_at, NOW()) WHERE id = ?", [hashPassword(pw), userId]);
  await endAllSessions(userId); // ออกจากระบบทุกเครื่อง
  redirect("/login?reset=1");
}
