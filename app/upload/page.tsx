import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { CATS } from "@/lib/db";
import { createPost } from "../actions";

export default async function Upload({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await currentUser();
  if (!me) redirect("/login");
  if (!me.verified) redirect("/account?need=1");
  const { error } = await searchParams;
  return (
    <form action={createPost} className="box">
      <h2>โพสต์ลุคของคุณ</h2>
      {error && <p className="error">ใช้รูป JPG หรือ PNG ไม่เกิน 5MB</p>}
      <input type="file" name="image" accept="image/jpeg,image/png" required />
      <select name="category">{CATS.map((c) => <option key={c}>{c}</option>)}</select>
      <textarea name="caption" maxLength={500} placeholder="คำบรรยาย" />
      <button>โพสต์</button>
    </form>
  );
}
