import { currentUser } from "@/lib/auth";
import { publish } from "@/lib/realtime";

export const dynamic = "force-dynamic";
const last = new Map<number, number>();

export async function POST(req: Request) {
  const me = await currentUser();
  if (!me) return new Response(null, { status: 401 });
  const body = await req.json().catch(() => null);
  const to = Number(body?.to) || 0;
  const now = Date.now();
  // จำกัดไม่เกิน 1 ครั้งต่อวินาทีต่อผู้ใช้
  if (!to || to === me.id || now - (last.get(me.id) ?? 0) < 1000) return new Response(null, { status: 204 });
  last.set(me.id, now);
  publish(to, { type: "typing", from: me.username });
  return new Response(null, { status: 204 });
}
