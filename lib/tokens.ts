import { createHash, randomBytes } from "node:crypto";
import { rows, run } from "./db";

type Kind = "verify" | "reset";
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export async function createToken(userId: number, type: Kind, minutes: number) {
  const raw = randomBytes(32).toString("hex");
  await run("DELETE FROM email_tokens WHERE user_id = ? AND type = ?", [userId, type]);
  await run(`INSERT INTO email_tokens (token_hash, user_id, type, expires_at) VALUES (?, ?, ?, NOW() + INTERVAL ${Math.floor(minutes)} MINUTE)`, [sha(raw), userId, type]);
  return raw;
}
export async function recentToken(userId: number, type: Kind, seconds: number) {
  return (await rows(`SELECT 1 FROM email_tokens WHERE user_id = ? AND type = ? AND created_at > NOW() - INTERVAL ${Math.floor(seconds)} SECOND`, [userId, type])).length > 0;
}
export async function consumeToken(raw: string, type: Kind) {
  if (!/^[a-f0-9]{64}$/.test(raw)) return null;
  const [r] = await rows("SELECT user_id FROM email_tokens WHERE token_hash = ? AND type = ? AND expires_at > NOW()", [sha(raw), type]);
  if (!r) return null;
  await run("DELETE FROM email_tokens WHERE token_hash = ?", [sha(raw)]);
  return r.user_id as number;
}
