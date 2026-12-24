"use server";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { rows, run } from "@/lib/db";
import { deleteImage } from "@/lib/storage";
import { isAdmin, REASONS } from "@/lib/reports";

export async function reportPost(f: FormData) {
  const me = await currentUser();
  if (!me) redirect("/login");
  const id = Number(f.get("id")) || 0, reason = String(f.get("reason") ?? "");
  const note = String(f.get("note") ?? "").trim().slice(0, 300);
  const [p] = await rows("SELECT user_id FROM posts WHERE id = ?", [id]);
  if (!p || p.user_id === me.id || !REASONS[reason]) redirect(`/post/${id}`);
  await run(
    "INSERT INTO reports (post_id, reporter_id, reason, note) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE reason = VALUES(reason), note = VALUES(note), status = 'open'",
    [id, me.id, reason, note],
  );
  redirect(`/report/${id}?done=1`);
}

async function needAdmin() {
  const me = await currentUser();
  if (!me || !(await isAdmin(me.id))) redirect("/");
}

export async function removeReportedPost(f: FormData) {
  await needAdmin();
  const id = Number(f.get("id")) || 0;
  const [p] = await rows("SELECT image FROM posts WHERE id = ?", [id]);
  if (p) {
    await run("DELETE FROM posts WHERE id = ?", [id]); // รายงานของโพสต์นี้ถูกลบตามไปด้วย
    await deleteImage(p.image);
  }
  redirect("/admin/reports");
}

// แอดมินลบโพสต์ใดก็ได้จากหน้าโพสต์
export async function adminDeletePost(f: FormData) {
  await needAdmin();
  const id = Number(f.get("id")) || 0;
  const [p] = await rows("SELECT image FROM posts WHERE id = ?", [id]);
  if (p) {
    await run("DELETE FROM posts WHERE id = ?", [id]);
    await deleteImage(p.image);
  }
  redirect("/");
}

export async function dismissReports(f: FormData) {
  await needAdmin();
  await run("UPDATE reports SET status = 'dismissed' WHERE post_id = ?", [Number(f.get("id")) || 0]);
  redirect("/admin/reports");
}
