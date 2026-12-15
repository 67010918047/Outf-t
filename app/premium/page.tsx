import { currentUser } from "@/lib/auth";
import { rows } from "@/lib/db";
import { FEATURES, PLANS, perDay, saving } from "@/lib/premium";
import { buyPlan } from "./actions";
import "./premium.css";

export default async function Premium({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const me = await currentUser();
  const { ok, error } = await searchParams;
  const demo = process.env.PREMIUM_DEMO === "true";
  let until: Date | null = null;
  if (me) {
    const [r] = await rows("SELECT MAX(expires_at) AS e FROM subscriptions WHERE user_id = ?", [me.id]);
    if (r?.e && new Date(r.e).getTime() > Date.now()) until = new Date(r.e);
  }
  return (
    <div className="pm">
      <div className="pm-head">
        <svg className="pm-crown" viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="#f0b429" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" /></svg>
        <h1>Unlock More with <em>outf!t</em> Premium</h1>
        <p>เปิดประสบการณ์แฟชั่นที่มากกว่า เลือกแพ็กเกจที่เหมาะกับคุณ</p>
      </div>

      {until && <p className="pm-note ok" role="status">Premium ของคุณใช้งานได้ถึง {until.toLocaleDateString("th-TH", { dateStyle: "long" })}</p>}
      {ok && <p className="pm-note ok" role="status">สมัครสำเร็จ (โหมดทดลอง ยังไม่ได้ตัดเงินจริง)</p>}
      {error === "closed" && <p className="pm-note err" role="alert">ระบบชำระเงินยังไม่เปิดให้บริการ</p>}
      {error === "plan" && <p className="pm-note err" role="alert">ไม่พบแพ็กเกจที่เลือก</p>}

      <div className="pm-grid">
        {PLANS.map((p) => (
          <section key={p.id} className={`pm-card${p.popular ? " pop" : ""}`}>
            {p.popular && <span className="pm-badge">ยอดนิยม</span>}
            <h2>{p.name}</h2>
            <p className="pm-price">฿{p.price}<small> / {p.days} วัน</small></p>
            <p className="pm-sub">
              เฉลี่ยวันละ ฿{perDay(p)}{saving(p) > 0 && <> · <b>ประหยัด {saving(p)}%</b></>}
            </p>
            <form action={buyPlan}>
              <input type="hidden" name="plan" value={p.id} />
              <button disabled={!demo}>{demo ? p.cta : "เร็ว ๆ นี้"}</button>
            </form>
            <ul>{FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
          </section>
        ))}
      </div>
      <p className="pm-foot">
        {demo ? "ขณะนี้เป็นโหมดทดลอง การสมัครยังไม่ตัดเงินจริง" : "ราคารวมภาษีแล้ว ยกเลิกได้ทุกเมื่อ ไม่ต่ออายุอัตโนมัติ"}
      </p>
    </div>
  );
}
