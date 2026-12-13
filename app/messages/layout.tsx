import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { rows } from "@/lib/db";
import { ago } from "@/lib/time";
import "./messages.css";

export default async function MessagesLayout({ children }: { children: React.ReactNode }) {
  const me = await currentUser();
  if (!me) redirect("/login");
  const chats = await rows(
    `SELECT u.username, u.avatar, m.body, m.created_at, m.sender_id,
       (SELECT COUNT(*) FROM messages x WHERE x.receiver_id = ? AND x.sender_id = u.id AND x.read_at IS NULL) AS unread
     FROM (SELECT CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END AS pid, MAX(id) AS last_id
           FROM messages WHERE sender_id = ? OR receiver_id = ? GROUP BY pid) c
     JOIN messages m ON m.id = c.last_id JOIN users u ON u.id = c.pid ORDER BY m.id DESC LIMIT 50`,
    [me.id, me.id, me.id, me.id],
  );
  return (
    <div className="dm">
      <aside className="dm-list">
        <h2>Messages</h2>
        {!chats.length && <p className="dm-empty">ยังไม่มีข้อความ เข้าไปที่โปรไฟล์ของใครสักคนแล้วกด “ส่งข้อความ”</p>}
        {chats.map((c) => (
          <Link key={c.username} href={`/messages/${c.username}`} className={`dm-item${c.unread ? " unread" : ""}`}>
            {c.avatar ? <img className="notif-av" src={`/img/${c.avatar}`} alt="" /> : <span className="notif-av">{c.username[0].toUpperCase()}</span>}
            <div>
              <b>{c.username}</b>
              <small>{c.sender_id === me.id ? "คุณ: " : ""}{c.body} · {ago(c.created_at)}</small>
            </div>
            {c.unread > 0 && <span className="dm-dot" aria-label="ยังไม่ได้อ่าน" />}
          </Link>
        ))}
      </aside>
      <section>{children}</section>
    </div>
  );
}
