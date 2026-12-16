import Link from "next/link";
import { redirect } from "next/navigation";
import AvatarForm from "@/components/AvatarForm";
import { currentUser } from "@/lib/auth";
import { rows } from "@/lib/db";
import { changePassword, removeAvatar, saveProfile, uploadAvatar } from "./actions";
import "../u/profile.css";
import "./settings.css";

const OK: Record<string, string> = {
  profile: "บันทึกโปรไฟล์แล้ว", avatar: "เปลี่ยนรูปโปรไฟล์แล้ว", removed: "ลบรูปโปรไฟล์แล้ว", password: "เปลี่ยนรหัสผ่านแล้ว",
};
const ERR: Record<string, string> = {
  username: "ชื่อผู้ใช้ต้องมี 3-30 ตัว ใช้ A-Z, a-z, 0-9, _ หรือ . เท่านั้น",
  taken: "ชื่อผู้ใช้นี้มีคนใช้แล้ว",
  avatar: "ใช้รูป JPG หรือ PNG ไม่เกิน 4MB",
  current: "รหัสผ่านปัจจุบันไม่ถูกต้อง",
  newpw: "รหัสผ่านใหม่ต้องยาว 8-100 ตัวและกรอกให้ตรงกันทั้งสองช่อง",
  wait: "ลองผิดหลายครั้ง กรุณารอ 15 นาที",
};

export default async function Settings({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const me = await currentUser();
  if (!me) redirect("/login");
  const { ok = "", error = "" } = await searchParams;
  const [u] = await rows("SELECT username, bio, avatar FROM users WHERE id = ?", [me.id]);
  const pic = u.avatar
    ? <img className="avatar" src={`/img/${u.avatar}`} alt="รูปโปรไฟล์ของคุณ" />
    : <div className="avatar" aria-hidden>{u.username[0].toUpperCase()}</div>;
  return (
    <div className="st">
      <h1>แก้ไขโปรไฟล์</h1>
      {OK[ok] && <p className="ok" role="status">{OK[ok]}</p>}
      {ERR[error] && <p className="error" role="alert">{ERR[error]}</p>}

      <section className="st-card">
        <h2>รูปโปรไฟล์</h2>
        <div className="st-row">
          <AvatarForm action={uploadAvatar}>{pic}</AvatarForm>
          <div className="st-col">
            <p className="st-note">กดที่รูปเพื่อเลือกรูปใหม่ (JPG หรือ PNG ไม่เกิน 4MB)</p>
            {u.avatar && <form action={removeAvatar}><button className="ghost">ลบรูปโปรไฟล์</button></form>}
          </div>
        </div>
      </section>

      <form action={saveProfile} className="st-card">
        <h2>ข้อมูลโปรไฟล์</h2>
        <label htmlFor="un">ชื่อผู้ใช้</label>
        <input id="un" name="username" defaultValue={u.username} minLength={3} maxLength={30} pattern="[A-Za-z0-9_.]{3,30}" required />
        <p className="st-note">ลิงก์โปรไฟล์ของคุณจะเปลี่ยนตามชื่อใหม่ด้วย</p>
        <label htmlFor="bio">ไบโอ</label>
        <textarea id="bio" name="bio" defaultValue={u.bio ?? ""} maxLength={150} rows={3} placeholder="เขียนอะไรเกี่ยวกับสไตล์ของคุณ" />
        <p className="st-note">สูงสุด 150 ตัวอักษร</p>
        <button>บันทึก</button>
      </form>

      <form action={changePassword} className="st-card">
        <h2>เปลี่ยนรหัสผ่าน</h2>
        <label htmlFor="cp">รหัสผ่านปัจจุบัน</label>
        <input id="cp" name="current" type="password" autoComplete="current-password" required />
        <label htmlFor="np">รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)</label>
        <input id="np" name="next" type="password" autoComplete="new-password" minLength={8} maxLength={100} required />
        <label htmlFor="ag">ยืนยันรหัสผ่านใหม่</label>
        <input id="ag" name="again" type="password" autoComplete="new-password" minLength={8} maxLength={100} required />
        <p className="st-note">เมื่อเปลี่ยนแล้ว อุปกรณ์อื่นที่ล็อกอินอยู่จะถูกออกจากระบบ</p>
        <button>เปลี่ยนรหัสผ่าน</button>
      </form>

      <section className="st-card">
        <h2>อีเมล</h2>
        <p>{me.email ?? "ยังไม่ได้เพิ่มอีเมล"}</p>
        <Link href="/account" className="btn-msg" style={{ alignSelf: "flex-start" }}>จัดการอีเมล</Link>
      </section>
      <Link href={`/u/${me.username}`} className="st-note">← กลับไปหน้าโปรไฟล์</Link>
    </div>
  );
}
