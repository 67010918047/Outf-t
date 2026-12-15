"use server";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { run } from "@/lib/db";
import { PLANS } from "@/lib/premium";

export async function buyPlan(f: FormData) {
  const me = await currentUser();
  if (!me) redirect("/login");
  const plan = PLANS.find((p) => p.id === String(f.get("plan") ?? ""));
  if (!plan) redirect("/premium?error=plan");
  // โหมดทดลอง: ยังไม่ได้ต่อระบบชำระเงินจริง จึงเปิดให้สมัครได้เฉพาะเมื่อตั้ง PREMIUM_DEMO=true
  if (process.env.PREMIUM_DEMO !== "true") redirect("/premium?error=closed");
  // ต่อจากวันหมดอายุเดิมถ้ายังใช้งานอยู่
  await run(
    `INSERT INTO subscriptions (user_id, days, price, expires_at)
     SELECT ?, ?, ?, DATE_ADD(GREATEST(NOW(), COALESCE(MAX(expires_at), NOW())), INTERVAL ${plan.days} DAY)
     FROM subscriptions WHERE user_id = ?`,
    [me.id, plan.days, plan.price, me.id],
  );
  redirect("/premium?ok=1");
}
