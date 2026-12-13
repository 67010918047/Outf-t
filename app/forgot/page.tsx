import Link from "next/link";
import { requestReset } from "../account-actions";

export default async function Forgot({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const { sent, error } = await searchParams;
  return (
    <main className="auth-wrap auth-single">
      <section className="auth-form-side">
        <div className="auth-form-heading">
          <span className="auth-kicker">RESET PASSWORD</span>
          <h1>ลืมรหัสผ่าน<span>?</span></h1>
          <p>กรอกอีเมลที่ใช้สมัคร เราจะส่งลิงก์ตั้งรหัสผ่านใหม่ให้</p>
        </div>
        {sent && <p className="auth-ok" role="status">ถ้ามีอีเมลนี้ในระบบ เราได้ส่งลิงก์ตั้งรหัสผ่านใหม่ให้แล้ว (ใช้ได้ 1 ชั่วโมง)</p>}
        {error && <p className="auth-error" role="alert">ลิงก์หมดอายุหรือไม่ถูกต้อง กรุณาขอใหม่</p>}
        <form action={requestReset} className="auth-form">
          <label htmlFor="fe">อีเมล</label>
          <input id="fe" name="email" type="email" autoComplete="email" maxLength={190} required />
          <button>ส่งลิงก์ตั้งรหัสผ่านใหม่ <span>↗</span></button>
        </form>
        <div className="auth-switch"><Link href="/login">← กลับไปเข้าสู่ระบบ</Link></div>
      </section>
    </main>
  );
}
