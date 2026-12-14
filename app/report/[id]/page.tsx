import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { rows } from "@/lib/db";
import { REASONS } from "@/lib/reports";
import { reportPost } from "../../report-actions";
import "../report.css";

export default async function Report({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ done?: string }> }) {
  const me = await currentUser();
  if (!me) redirect("/login");
  const id = Number((await params).id) || 0;
  const { done } = await searchParams;
  const [p] = await rows("SELECT id, image, user_id FROM posts WHERE id = ?", [id]);
  if (!p) notFound();
  if (p.user_id === me.id) redirect(`/post/${id}`);
  return (
    <div className="box">
      <h2>รายงานโพสต์</h2>
      <img src={`/img/${p.image}`} alt="โพสต์ที่รายงาน" style={{ maxWidth: 200 }} />
      {done ? (
        <><p className="ok">ขอบคุณ เราได้รับรายงานแล้วและจะตรวจสอบโดยเร็ว</p><Link href="/">กลับหน้าแรก</Link></>
      ) : (
        <form action={reportPost} className="box" style={{ margin: 0, maxWidth: "none" }}>
          <input type="hidden" name="id" value={id} />
          <select name="reason" required defaultValue="">
            <option value="" disabled>เลือกเหตุผล</option>
            {Object.entries(REASONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <textarea name="note" maxLength={300} placeholder="รายละเอียดเพิ่มเติม (ไม่บังคับ)" />
          <button>ส่งรายงาน</button>
        </form>
      )}
    </div>
  );
}
