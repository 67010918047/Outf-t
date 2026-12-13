"use server";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { run } from "@/lib/db";

export async function updateBio(f: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const bio = String(f.get("bio") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 150);
  await run("UPDATE users SET bio = ? WHERE id = ?", [bio || null, user.id]);
  redirect(`/u/${user.username}`);
}
