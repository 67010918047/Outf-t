import Link from "next/link";
import { notFound } from "next/navigation";
import AvatarForm from "@/components/AvatarForm";
import BioEditor from "@/components/BioEditor";
import { currentUser } from "@/lib/auth";
import { rows } from "@/lib/db";
import { updateBio } from "../../bio-actions";
import { changeAvatar, toggleFollow } from "../../profile-actions";
import "../profile.css";

export default async function UserPage({ params, searchParams }: {
  params: Promise<{ username: string }>; searchParams: Promise<{ error?: string }>;
}) {
  const { username } = await params;
  const { error } = await searchParams;
  const [u] = await rows(
    `SELECT id, username, avatar, bio,
      (SELECT COUNT(*) FROM posts WHERE user_id = users.id) posts,
      (SELECT COUNT(*) FROM follows WHERE following_id = users.id) followers,
      (SELECT COUNT(*) FROM follows WHERE follower_id = users.id) following
     FROM users WHERE username = ?`, [decodeURIComponent(username)]);
  if (!u) notFound();
  const me = await currentUser();
  const own = me?.id === u.id;
  const following = me && !own
    ? (await rows("SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?", [me.id, u.id])).length > 0 : false;
  const posts = await rows("SELECT id, image, category FROM posts WHERE user_id = ? ORDER BY id DESC", [u.id]);
  const pic = u.avatar
    ? <img className="avatar" src={`/img/${u.avatar}`} alt={`รูปโปรไฟล์ของ ${u.username}`} />
    : <div className="avatar" aria-hidden>{u.username[0].toUpperCase()}</div>;
  return (
    <>
      <section className="pf">
        {own ? <AvatarForm action={changeAvatar}>{pic}</AvatarForm> : pic}
        <div>
          <h1>{u.username}</h1>
          <div className="stats">
            <span><b>{u.posts}</b>โพสต์</span>
            <span><b>{u.followers}</b>ผู้ติดตาม</span>
            <span><b>{u.following}</b>กำลังติดตาม</span>
          </div>
          {own ? <BioEditor bio={u.bio ?? ""} action={updateBio} /> : u.bio && <p className="bio">{u.bio}</p>}
          {error && <p className="error">ใช้รูป JPG หรือ PNG ไม่เกิน 5MB</p>}
          {!own && (
            <div className="pf-actions">
            <form action={toggleFollow}>
              <input type="hidden" name="id" value={u.id} />
              <button className={following ? "following" : undefined}>{following ? "กำลังติดตาม" : "ติดตาม"}</button>
            </form>
            <Link className="btn-msg" href={`/messages/${u.username}`}>ส่งข้อความ</Link>
            </div>
          )}
          {own && (
            <div className="pf-actions">
              <Link className="btn-msg" href="/settings">แก้ไขโปรไฟล์</Link>
              <Link href="/upload">โพสต์ลุคใหม่</Link>
            </div>
          )}
        </div>
      </section>
      <div className="feed pf-grid">
        {posts.map((p) => (
          <Link key={p.id} href={`/post/${p.id}`}><img src={`/img/${p.image}?w=480`} alt={`ลุค ${p.category}`} loading="lazy" /></Link>
        ))}
      </div>
      {!posts.length && <p>ยังไม่มีโพสต์</p>}
    </>
  );
}
