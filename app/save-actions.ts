"use server";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { rows, run } from "@/lib/db";

export async function toggleSave(f: FormData) {
  const me = await currentUser();
  if (!me) redirect("/login");
  const id = Number(f.get("id")) || 0;
  const back = f.get("back") === "wishlist" ? "/wishlist" : `/post/${id}`;
  if (!(await rows("SELECT 1 FROM posts WHERE id = ?", [id])).length) redirect("/wishlist");
  const r = await run("DELETE FROM saves WHERE user_id = ? AND post_id = ?", [me.id, id]);
  if (!r.affectedRows) await run("INSERT IGNORE INTO saves (user_id, post_id) VALUES (?, ?)", [me.id, id]);
  redirect(back);
}
