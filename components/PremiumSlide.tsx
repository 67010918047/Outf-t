import Link from "next/link";

const BENEFITS = ["เปิดไลฟ์สดได้", "ดูสถิติการไลฟ์", "ฟีเจอร์ค้นหาแบบพิเศษ", "รับเหรียญและสิทธิพิเศษ"];
const Star = ({ cls }: { cls: string }) => (
  <svg className={`ps-star ${cls}`} viewBox="-24 -24 48 48" aria-hidden="true"><path d="M0-22Q0 0 22 0Q0 0 0 22Q0 0-22 0Q0 0 0-22Z" fill="#f6e3a8" /></svg>
);

export default function PremiumSlide() {
  return (
    <section className="ps" aria-label="outf!t Premium">
      <div className="ps-ring r1" /><div className="ps-ring r2" />
      <Star cls="s1" /><Star cls="s2" /><Star cls="s3" />
      <div className="ps-copy">
        <p className="ps-eyebrow"><i />OUTF!T PREMIUM<i /></p>
        <h2 className="ps-title">Unlock More with <em>outf!t</em> <span className="ps-gold">Premium</span></h2>
        <p className="ps-sub">เปิดประสบการณ์แฟชั่นที่มากกว่า</p>
        <ul className="ps-chips">{BENEFITS.map((b) => <li key={b}>{b}</li>)}</ul>
        <div className="ps-cta">
          <Link href="/premium" className="ps-btn">สมัครเลย</Link>
          <span>เริ่มต้น ฿49 / 7 วัน</span>
        </div>
      </div>
      <svg className="ps-crown" viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <linearGradient id="psg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbe9b0" /><stop offset=".5" stopColor="#e2aa2e" /><stop offset="1" stopColor="#b8851f" />
          </linearGradient>
        </defs>
        <path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" fill="url(#psg)" fillOpacity=".14" stroke="url(#psg)" strokeWidth=".7" strokeLinejoin="round" />
        <path d="M5 21h14" stroke="url(#psg)" strokeWidth=".7" strokeLinecap="round" />
        <circle cx="3" cy="8" r=".8" fill="url(#psg)" /><circle cx="12" cy="4.6" r=".8" fill="url(#psg)" /><circle cx="21" cy="8" r=".8" fill="url(#psg)" />
      </svg>
    </section>
  );
}
