import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { rows } from "@/lib/db";
import { toggleSave } from "../save-actions";
import "./wishlist.css";

export default async function Wishlist() {
  const me = await currentUser();
  if (!me) redirect("/login");
  const posts = await rows(
    `SELECT p.id, p.image, p.category, u.username FROM saves s
     JOIN posts p ON p.id = s.post_id JOIN users u ON u.id = p.user_id
     WHERE s.user_id = ? ORDER BY s.created_at DESC LIMIT 100`,
    [me.id],
  );
  return (
    <>
      <div className="wl-head">
        <h1>Wishlist</h1>
        <p>{posts.length} โพสต์ที่บันทึกไว้ (เห็นเฉพาะคุณ)</p>
      </div>
      {!posts.length && (
        <div className="wl-empty">
          <p>ยังไม่มีโพสต์ที่บันทึกไว้</p>
          <p>กดปุ่ม “บันทึก” ในหน้าโพสต์ที่ชอบ แล้วจะมาอยู่ที่นี่</p>
          <Link href="/" className="post-cta">ไปดูโพสต์</Link>
        </div>
      )}
      <div className="feed">
        {posts.map((p) => (
          <div key={p.id} className="wl-item">
            <Link href={`/post/${p.id}`}>
              <img src={`/img/${p.image}`} alt={`ลุค ${p.category}`} loading="lazy" />
              {p.username}
            </Link>
            <form action={toggleSave}>
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="back" value="wishlist" />
              <button className="ghost">นำออก</button>
            </form>
          </div>
        ))}
      </div>
    </>
  );
}
