"use server";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { rows, run } from "@/lib/db";
import { isAdmin } from "@/lib/reports";

export async function addComment(f: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const id = Number(f.get("id")) || 0;
  const body = String(f.get("body") ?? "").trim().slice(0, 300);
  if (body && (await rows("SELECT 1 FROM posts WHERE id = ?", [id])).length)
    await run("INSERT INTO comments (post_id, user_id, body) VALUES (?, ?, ?)", [id, user.id, body]);
  redirect(`/post/${id}#comments`);
}

export async function deleteComment(f: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const cid = Number(f.get("cid")) || 0;
  const [c] = await rows(
    "SELECT c.post_id, c.user_id, p.user_id AS owner FROM comments c JOIN posts p ON p.id = c.post_id WHERE c.id = ?", [cid]);
  if (!c) redirect("/");
  // ลบได้เฉพาะเจ้าของคอมเมนต์ เจ้าของโพสต์ หรือแอดมิน
  if (c.user_id === user.id || c.owner === user.id || (await isAdmin(user.id))) await run("DELETE FROM comments WHERE id = ?", [cid]);
  redirect(`/post/${c.post_id}#comments`);
}
