import Link from "next/link";
import { resetPassword } from "../account-actions";

export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const { token = "", error } = await searchParams;
  const ok = /^[a-f0-9]{64}$/.test(token);
  return (
    <main className="auth-wrap auth-single">
      <section className="auth-form-side">
        <div className="auth-form-heading">
          <span className="auth-kicker">NEW PASSWORD</span>
          <h1>ตั้งรหัสผ่านใหม่<span>.</span></h1>
        </div>
        {error && <p className="auth-error" role="alert">รหัสผ่านต้องยาว 8-100 ตัวและกรอกให้ตรงกันทั้งสองช่อง</p>}
        {ok ? (
          <form action={resetPassword} className="auth-form">
            <input type="hidden" name="token" value={token} />
            <label htmlFor="rp">รหัสผ่านใหม่</label>
            <input id="rp" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={100} required />
            <label htmlFor="ra">ยืนยันรหัสผ่านใหม่</label>
            <input id="ra" name="again" type="password" autoComplete="new-password" minLength={8} maxLength={100} required />
            <button>บันทึกรหัสผ่านใหม่ <span>↗</span></button>
          </form>
        ) : <p className="auth-error">ลิงก์ไม่ถูกต้อง <Link href="/forgot">ขอลิงก์ใหม่</Link></p>}
      </section>
    </main>
  );
}
