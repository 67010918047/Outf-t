import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { rows } from "@/lib/db";
import { isAdmin, REASONS } from "@/lib/reports";
import "../../report/report.css";
import { dismissReports, removeReportedPost } from "../../report-actions";

export default async function AdminReports() {
  const me = await currentUser();
  if (!me || !(await isAdmin(me.id))) notFound();
  const list = await rows(
    `SELECT p.id, p.image, p.caption, u.username, COUNT(*) AS n, GROUP_CONCAT(DISTINCT r.reason) AS reasons
     FROM reports r JOIN posts p ON p.id = r.post_id JOIN users u ON u.id = p.user_id
     WHERE r.status = 'open' GROUP BY p.id, p.image, p.caption, u.username ORDER BY n DESC, p.id DESC LIMIT 50`);
  return (
    <div className="admin-list">
      <h2>โพสต์ที่ถูกรายงาน</h2>
      {!list.length && <p>ไม่มีรายงานที่รอตรวจสอบ</p>}
      {list.map((r) => (
        <div key={r.id} className="admin-card">
          <Link href={`/post/${r.id}`}><img src={`/img/${r.image}`} alt="โพสต์ที่ถูกรายงาน" /></Link>
          <div>
            <b>{r.username}</b> · ถูกรายงาน {r.n} ครั้ง
            <p>{String(r.reasons).split(",").map((k) => REASONS[k] ?? k).join(", ")}</p>
            {r.caption && <p>“{r.caption}”</p>}
            <div className="row">
              <form action={removeReportedPost}><input type="hidden" name="id" value={r.id} /><button>ลบโพสต์</button></form>
              <form action={dismissReports}><input type="hidden" name="id" value={r.id} /><button className="ghost">ไม่พบการละเมิด</button></form>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
