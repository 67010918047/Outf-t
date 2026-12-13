import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { rows, run } from "@/lib/db";

const when = (d: Date) => new Date(d).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });

export default async function Notifications() {
  const me = await currentUser();
  if (!me) redirect("/login");
  const [s] = await rows("SELECT notif_seen_at FROM users WHERE id = ?", [me.id]);
  const seen = s?.notif_seen_at ? new Date(s.notif_seen_at).getTime() : 0;
  const items = await rows(
    `SELECT 'follow' AS type, u.username, u.avatar, NULL AS post_id, NULL AS image, f.created_at AS created
       FROM follows f JOIN users u ON u.id = f.follower_id WHERE f.following_id = ?
     UNION ALL
     SELECT 'like', u.username, u.avatar, p.id, p.image, l.created_at
       FROM likes l JOIN posts p ON p.id = l.post_id JOIN users u ON u.id = l.user_id
       WHERE p.user_id = ? AND l.user_id <> ?
     ORDER BY created DESC LIMIT 50`,
    [me.id, me.id, me.id],
  );
  await run("UPDATE users SET notif_seen_at = NOW() WHERE id = ?", [me.id]);
  return (
    <section className="notifs">
      <h2>การแจ้งเตือน</h2>
      {!items.length && <p>ยังไม่มีการแจ้งเตือน</p>}
      {items.map((n, i) => (
        <div key={i} className={`notif${new Date(n.created).getTime() > seen ? " new" : ""}`}>
          {n.avatar
            ? <img className="notif-av" src={`/img/${n.avatar}`} alt="" />
            : <span className="notif-av">{n.username[0].toUpperCase()}</span>}
          <p>
            <Link href={`/u/${n.username}`}><b>{n.username}</b></Link>{" "}
            {n.type === "follow" ? "เริ่มติดตามคุณ" : "ถูกใจโพสต์ของคุณ"}
            <small>{when(n.created)}</small>
          </p>
          {n.type === "like" && (
            <Link href={`/post/${n.post_id}`}><img className="notif-thumb" src={`/img/${n.image}`} alt="โพสต์ที่ถูกใจ" /></Link>
          )}
        </div>
      ))}
    </section>
  );
}
