"use server";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { rows, run } from "@/lib/db";
import { publish } from "@/lib/realtime";

export async function sendMessage(f: FormData) {
  const me = await currentUser();
  if (!me) redirect("/login");
  const to = Number(f.get("to")) || 0;
  const body = String(f.get("body") ?? "").trim().slice(0, 1000);
  const [t] = await rows("SELECT username FROM users WHERE id = ?", [to]);
  if (!t || to === me.id) redirect("/messages");
  if (body) {
    await run("INSERT INTO messages (sender_id, receiver_id, body) VALUES (?, ?, ?)", [me.id, to, body]);
    publish(to, { type: "message", from: me.username });
    publish(me.id, { type: "message", from: me.username }); // แท็บอื่นของเราเอง
  }
  redirect(`/messages/${t.username}`);
}
