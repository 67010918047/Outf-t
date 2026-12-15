import Link from "next/link";
import HomeBanner from "@/components/HomeBanner";
import { CATS, rows } from "@/lib/db";
import "./home.css";

export default async function Feed({ searchParams }: { searchParams: Promise<{ cat?: string; q?: string }> }) {
  const { cat = "", q: rawQ = "" } = await searchParams;
  const q = rawQ.trim().slice(0, 50);
  const valid = CATS.includes(cat);
  const where: string[] = [];
  const params: string[] = [];
  if (valid) { where.push("p.category = ?"); params.push(cat); }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
    where.push("(u.username LIKE ? OR p.caption LIKE ? OR p.category LIKE ?)");
    params.push(like, like, like);
  }
  const posts = await rows(
    `SELECT p.id, p.image, p.category, u.username FROM posts p JOIN users u ON u.id = p.user_id
     ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY p.id DESC LIMIT 60`,
    params,
  );
  const href = (c: string) => {
    const sp = new URLSearchParams();
    if (c) sp.set("cat", c);
    if (q) sp.set("q", q);
    const s = sp.toString();
    return s ? `/?${s}` : "/";
  };
  return (
    <>
      <form className="home-search" action="/" role="search">
        {valid && <input type="hidden" name="cat" value={cat} />}
        <input type="search" name="q" defaultValue={q} maxLength={50} placeholder="ค้นหาชื่อผู้ใช้ สไตล์ หรือคำบรรยาย" aria-label="ค้นหา" />
        <button>ค้นหา</button>
      </form>
      <HomeBanner />
      <nav>
        <Link href={href("")} aria-current={!valid ? "page" : undefined}>All</Link>
        {CATS.map((c) => <Link key={c} href={href(c)} aria-current={c === cat ? "page" : undefined}>{c}</Link>)}
      </nav>
      {q && (
        <p className="home-note">
          พบ {posts.length} โพสต์สำหรับ “{q}”
          <Link href={valid ? `/?cat=${cat}` : "/"}>ล้างการค้นหา</Link>
        </p>
      )}
      <div className="feed">
        {posts.map((p) => (
          <Link key={p.id} href={`/post/${p.id}`}>
            <img src={`/img/${p.image}`} alt={`ลุค ${p.category}`} loading="lazy" />
            {p.username}
          </Link>
        ))}
      </div>
      {!posts.length && <p>{q ? "ไม่พบโพสต์ที่ตรงกับคำค้นหา" : "ยังไม่มีโพสต์ เป็นคนแรกที่โพสต์ลุคได้เลย"}</p>}
    </>
  );
}
