import { register } from "../actions";
import "../auth-bg.css";
import Link from "next/link";

const ERRORS: Record<string, string> = {
  input: "ชื่อผู้ใช้ต้องมี 3–30 ตัว ใช้ A-Z, a-z, 0-9, _ หรือ . และรหัสผ่านอย่างน้อย 8 ตัว",
  taken: "ชื่อผู้ใช้นี้มีคนใช้แล้ว กรุณาเลือกชื่อใหม่",
  email: "รูปแบบอีเมลไม่ถูกต้อง",
  emailtaken: "อีเมลนี้ถูกใช้สมัครแล้ว",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error = "" } = await searchParams;

  return (
    <main className="auth-wrap">
      <section className="auth-visual auth-visual-register">
        <div className="auth-visual-top">
          <span className="auth-eyebrow">CREATE YOUR IDENTITY.</span>
          <span className="auth-edition">JOIN THE COMMUNITY / 002</span>
        </div>
        <div className="auth-visual-copy">
          <p className="auth-kicker">MAKE IT YOURS</p>
          <h2>Find your fit.<br /><em>Find your people.</em></h2>
          <p className="auth-visual-desc">พื้นที่ของคนรักแฟชั่น<br />แชร์ลุค สร้างแรงบันดาลใจ และเติบโตไปด้วยกัน</p>
        </div>
        <div className="auth-fashion-tags">
          <span>CREATE</span><span>DISCOVER</span><span>CONNECT</span>
        </div>
        <div className="auth-visual-foot">
          <span>outf!t — THE STYLE COMMUNITY</span><span>02 / 02</span>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-heading">
          <span className="auth-kicker">BECOME A MEMBER</span>
          <h1>สมัครสมาชิก<span>.</span></h1>
          <p>สร้างบัญชี แล้วเริ่มแชร์สไตล์ของคุณ</p>
        </div>
        {error && <p className="auth-error" role="alert">{ERRORS[error] ?? "สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่"}</p>}
        <form action={register} className="auth-form">
          <label htmlFor="register-username">ชื่อผู้ใช้</label>
          <input id="register-username" name="username" placeholder="ตั้งชื่อผู้ใช้ 3–30 ตัวอักษร" autoComplete="username" minLength={3} maxLength={30} pattern="[A-Za-z0-9_.]+" required />
          <small>ใช้ภาษาอังกฤษ ตัวเลข เครื่องหมาย _ หรือ . ได้</small>
          <label htmlFor="register-email">อีเมล (ไม่บังคับ)</label>
          <input id="register-email" name="email" type="email" placeholder="ใช้กู้รหัสผ่านภายหลัง ไม่ใส่ก็ได้" autoComplete="email" maxLength={190} />
          <label htmlFor="register-password">รหัสผ่าน</label>
          <input id="register-password" name="password" type="password" placeholder="ตั้งรหัสผ่านอย่างน้อย 8 ตัว" autoComplete="new-password" minLength={8} maxLength={100} required />
          <button type="submit">สร้างบัญชี outf!t <span>↗</span></button>
        </form>
        <div className="auth-switch">
          <span>มีบัญชีอยู่แล้ว?</span>
          <Link href="/login">เข้าสู่ระบบ <span>→</span></Link>
        </div>
        <p className="auth-terms">สมัครเพื่อโพสต์ลุค บันทึกสไตล์ และเข้าร่วม outf!t community</p>
      </section>
    </main>
  );
}
