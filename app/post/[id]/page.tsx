import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { rows } from "@/lib/db";
import ConfirmButton from "@/components/ConfirmButton";
import { isAdmin } from "@/lib/reports";
import { deletePost, toggleLike } from "../../actions";
import { adminDeletePost } from "../../report-actions";
import { addComment, deleteComment } from "../../comment-actions";
import { toggleSave } from "../../save-actions";
import "../post.css";

const Avatar = ({ name, file }: { name: string; file: string | null }) =>
  file ? <img className="notif-av" src={`/img/${file}`} alt="" /> : <span className="notif-av">{name[0].toUpperCase()}</span>;

export default async function Post({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id) || 0;
  const [p] = await rows(
    `SELECT p.*, u.username, u.avatar, (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) likes
     FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?`, [id]);
  if (!p) notFound();
  const user = await currentUser();
  const admin = user ? await isAdmin(user.id) : false;
  const liked = user ? (await rows("SELECT 1 FROM likes WHERE user_id = ? AND post_id = ?", [user.id, id])).length > 0 : false;
  const saved = user ? (await rows("SELECT 1 FROM saves WHERE user_id = ? AND post_id = ?", [user.id, id])).length > 0 : false;
  const comments = await rows(
    `SELECT c.id, c.user_id, c.body, c.created_at, u.username, u.avatar
     FROM comments c JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.id ASC LIMIT 100`, [id]);
  return (
    <article className="post-layout">
      <img src={`/img/${p.image}`} alt={`ลุคของ ${p.username}`} />
      <aside className="post-side">
        <Link href={`/u/${p.username}`} className="post-author"><Avatar name={p.username} file={p.avatar} />{p.username}</Link>
        {p.caption && <p>{p.caption}</p>}
        <p>#{p.category}</p>
        <div className="post-actions">
          <form action={toggleLike}>
            <input type="hidden" name="id" value={id} />
            <button className={liked ? "liked" : "ghost"}>♥ {p.likes}</button>
          </form>
          <form action={toggleSave}>
            <input type="hidden" name="id" value={id} />
            <button className={`save-btn${saved ? " on" : ""}`} aria-label={saved ? "ยกเลิกการบันทึก" : "บันทึกโพสต์"} aria-pressed={saved} title={saved ? "บันทึกแล้ว" : "บันทึก"}>
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
            </button>
          </form>
          {user?.id === p.user_id && (
            <form action={deletePost}><input type="hidden" name="id" value={id} /><button className="ghost">ลบโพสต์</button></form>
          )}
          {admin && user?.id !== p.user_id && (
            <form action={adminDeletePost}>
              <input type="hidden" name="id" value={id} />
              <ConfirmButton className="ghost" message="ลบโพสต์นี้ถาวรในฐานะแอดมิน?">ลบโพสต์ (แอดมิน)</ConfirmButton>
            </form>
          )}
          {user?.id !== p.user_id && <Link className="report-link" href={`/report/${id}`}>รายงาน</Link>}
        </div>
        <h3 id="comments">ความคิดเห็น ({comments.length})</h3>
        <div className="cm-list">
          {!comments.length && <p>ยังไม่มีความคิดเห็น</p>}
          {comments.map((c) => (
            <div key={c.id} className="cm">
              <Avatar name={c.username} file={c.avatar} />
              <p>
                <Link href={`/u/${c.username}`}><b>{c.username}</b></Link> {c.body}
                <small>{new Date(c.created_at).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" })}</small>
              </p>
              {user && (user.id === c.user_id || user.id === p.user_id || admin) && (
                <form action={deleteComment}><input type="hidden" name="cid" value={c.id} /><button className="ghost">ลบ</button></form>
              )}
            </div>
          ))}
        </div>
        {user ? (
          <form action={addComment} className="cm-form">
            <input type="hidden" name="id" value={id} />
            <input name="body" maxLength={300} placeholder="เขียนความคิดเห็น..." required />
            <button>ส่ง</button>
          </form>
        ) : <p><Link href="/login">เข้าสู่ระบบ</Link> เพื่อกดถูกใจและแสดงความคิดเห็น</p>}
      </aside>
    </article>
  );
}
