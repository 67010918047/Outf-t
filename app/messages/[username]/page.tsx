import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ChatInput from "@/components/ChatInput";
import ChatScroll from "@/components/ChatScroll";
import RefreshOnce from "@/components/RefreshOnce";
import TypingIndicator from "@/components/TypingIndicator";
import { currentUser } from "@/lib/auth";
import { rows, run } from "@/lib/db";
import { sendMessage } from "../../message-actions";

export default async function Chat({ params }: { params: Promise<{ username: string }> }) {
  const me = await currentUser();
  if (!me) redirect("/login");
  const { username } = await params;
  const [other] = await rows("SELECT id, username, avatar FROM users WHERE username = ?", [decodeURIComponent(username)]);
  if (!other) notFound();
  if (other.id === me.id) redirect("/messages");
  const msgs = await rows(
    `SELECT * FROM (SELECT id, sender_id, body, created_at FROM messages
       WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?) ORDER BY id DESC LIMIT 200) t ORDER BY id ASC`,
    [me.id, other.id, other.id, me.id],
  );
  const [{ n: unread }] = await rows(
    "SELECT COUNT(*) AS n FROM messages WHERE receiver_id = ? AND sender_id = ? AND read_at IS NULL", [me.id, other.id]);
  await run("UPDATE messages SET read_at = NOW() WHERE receiver_id = ? AND sender_id = ? AND read_at IS NULL", [me.id, other.id]);
  return (
    <div className="dm-chat">
      <div className="dm-top">
      <Link href="/messages" className="dm-back" aria-label="กลับไปรายการแชต">←</Link>
      <Link href={`/u/${other.username}`} className="dm-head">
        {other.avatar ? <img className="notif-av" src={`/img/${other.avatar}`} alt="" /> : <span className="notif-av">{other.username[0].toUpperCase()}</span>}
        {other.username}
      </Link>
      </div>
      <ChatScroll count={msgs.length}>
        {!msgs.length && <p className="dm-empty">เริ่มทักทาย {other.username} ได้เลย</p>}
        {msgs.map((m) => (
          <div key={m.id} className={`bubble${m.sender_id === me.id ? " me" : ""}`}>
            {m.body}
            <small>{new Date(m.created_at).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}</small>
          </div>
        ))}
      </ChatScroll>
      <TypingIndicator from={other.username} />
      {unread > 0 && <RefreshOnce key={msgs.length} />}
      <form action={sendMessage} className="dm-form">
        <input type="hidden" name="to" value={other.id} />
        <ChatInput to={other.id} />
        <button>ส่ง</button>
      </form>
    </div>
  );
}
