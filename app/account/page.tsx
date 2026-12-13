import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { resendVerification, saveEmail } from "../account-actions";

const MSG: Record<string, [string, boolean]> = {
  sent: ["ส่งลิงก์ยืนยันแล้ว กรุณาตรวจอีเมล (ถ้ารันในเครื่อง ลิงก์จะแสดงใน Terminal)", true],
  wait: ["เพิ่งส่งไปไม่นาน กรุณารอ 1 นาทีแล้วลองใหม่", false],
  need: ["ต้องยืนยันอีเมลก่อนจึงจะโพสต์ลุคได้", false],
  email: ["รูปแบบอีเมลไม่ถูกต้อง", false],
  taken: ["อีเมลนี้ถูกใช้กับบัญชีอื่นแล้ว", false],
};

export default async function Account({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const me = await currentUser();
  if (!me) redirect("/login");
  const sp = await searchParams;
  const key = ["error", "need", "sent", "wait"].map((k) => (k === "error" ? sp.error : sp[k] ? k : "")).find((k) => k && MSG[k]);
  return (
    <div className="box">
      <h2>บัญชีของฉัน</h2>
      <p>ชื่อผู้ใช้: {me.username}</p>
      {key && <p className={MSG[key][1] ? "ok" : "error"}>{MSG[key][0]}</p>}
      <p>อีเมล: {me.email ?? "ยังไม่ได้เพิ่ม"} {me.email && (me.verified ? <b className="ok">✓ ยืนยันแล้ว</b> : <b className="error">ยังไม่ได้ยืนยัน</b>)}</p>
      <form action={saveEmail} className="box" style={{ margin: 0, maxWidth: "none" }}>
        <input type="email" name="email" defaultValue={me.email ?? ""} placeholder="อีเมลของคุณ" maxLength={190} required />
        <button>{me.email ? "เปลี่ยนอีเมลและส่งลิงก์ยืนยัน" : "เพิ่มอีเมลและส่งลิงก์ยืนยัน"}</button>
      </form>
      {me.email && !me.verified && (
        <form action={resendVerification}><button className="ghost">ส่งลิงก์ยืนยันอีกครั้ง</button></form>
      )}
    </div>
  );
}
