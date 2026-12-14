import { login } from "../actions";
import "../auth-bg.css";
import Link from "next/link";

const ERRORS: Record<string, string> = {
  wrong: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
  wait: "ลองผิดหลายครั้ง กรุณารอ 15 นาที",
  input: "กรุณาตรวจสอบชื่อผู้ใช้และรหัสผ่าน",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reset?: string }>;
}) {
  const { error = "", reset = "" } = await searchParams;

  return (
    <main className="auth-wrap">
      <section className="auth-visual auth-visual-login">
        <div className="auth-visual-top">
          <span className="auth-eyebrow">YOUR STYLE. YOUR STORY.</span>
          <span className="auth-edition">FASHION COMMUNITY / 001</span>
        </div>
        <div className="auth-visual-copy">
          <p className="auth-kicker">WELCOME BACK</p>
          <h2>Dress like<br /> <em>yourself.</em></h2>
          <p className="auth-visual-desc">ค้นพบลุคใหม่ แชร์สไตล์ของคุณ<br />และพบกับแฟชั่นที่ใช่ในแบบของตัวเอง</p>
        </div>
        <div className="auth-fashion-tags">
          <span>#Y2K</span><span>#STREETWEAR</span><span>#VINTAGE</span>
        </div>
        <div className="auth-visual-foot">
          <span>outf!t — THE STYLE COMMUNITY</span><span>01 / 02</span>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-heading">
          <span className="auth-kicker">MEMBER ACCESS</span>
          <h1>เข้าสู่ระบบ<span>.</span></h1>
          <p>กลับมาค้นพบสไตล์ที่เป็นคุณอีกครั้ง</p>
        </div>
        {error && <p className="auth-error" role="alert">{ERRORS[error] ?? "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง"}</p>}
        {reset && <p className="auth-ok" role="status">ตั้งรหัสผ่านใหม่แล้ว เข้าสู่ระบบได้เลย</p>}
        <form action={login} className="auth-form">
          <label htmlFor="login-username">ชื่อผู้ใช้</label>
          <input id="login-username" name="username" placeholder="กรอกชื่อผู้ใช้ของคุณ" autoComplete="username" required />
          <label htmlFor="login-password">รหัสผ่าน</label>
          <input id="login-password" name="password" type="password" placeholder="กรอกรหัสผ่าน" autoComplete="current-password" required />
          <Link href="/forgot" className="auth-forgot">ลืมรหัสผ่าน?</Link>
          <button type="submit">เข้าสู่ระบบ <span>↗</span></button>
        </form>
        <div className="auth-switch">
          <span>ยังไม่มีบัญชี outf!t?</span>
          <Link href="/register">สมัครสมาชิก <span>→</span></Link>
        </div>
        <p className="auth-terms">เมื่อเข้าสู่ระบบ คุณจะได้ร่วมเป็นส่วนหนึ่งของแฟชั่นคอมมูนิตี้ outf!t</p>
      </section>
    </main>
  );
}
