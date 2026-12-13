import Link from "next/link";
import { confirmEmail } from "../account-actions";

export default async function Verify({ searchParams }: { searchParams: Promise<{ token?: string; done?: string; error?: string }> }) {
  const { token = "", done, error } = await searchParams;
  return (
    <div className="box">
      <h2>ยืนยันอีเมล</h2>
      {done && <><p className="ok">ยืนยันอีเมลเรียบร้อยแล้ว</p><Link href="/">ไปหน้าแรก</Link></>}
      {error && <p className="error">ลิงก์ไม่ถูกต้องหรือหมดอายุ <Link href="/account">ขอลิงก์ใหม่</Link></p>}
      {!done && !error && (token ? (
        <form action={confirmEmail} className="box" style={{ margin: 0 }}>
          <input type="hidden" name="token" value={token} />
          <button>กดเพื่อยืนยันอีเมลของฉัน</button>
        </form>
      ) : <p className="error">ไม่พบลิงก์ยืนยัน</p>)}
    </div>
  );
}
