"use client";
import { Children, useCallback, useEffect, useRef, useState } from "react";

const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function BannerCarousel({ children }: { children: React.ReactNode }) {
  const slides = Children.toArray(children);
  const n = slides.length;
  const track = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const [idx, setIdx] = useState(0);

  const go = useCallback((i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: ((i + n) % n) * el.clientWidth, behavior: "smooth" });
  }, [n]);

  // เลื่อนอัตโนมัติทุก 6 วินาที (หยุดเมื่อเอาเมาส์ไปวาง และไม่ทำงานถ้าระบบตั้งค่าลดการเคลื่อนไหว)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      const el = track.current;
      if (!el || paused.current || document.hidden) return;
      go(Math.round(el.scrollLeft / el.clientWidth) + 1);
    }, 6000);
    return () => clearInterval(t);
  }, [go]);

  return (
    <div
      className="bn" role="region" aria-roledescription="carousel" aria-label="แบนเนอร์"
      onMouseEnter={() => { paused.current = true; }} onMouseLeave={() => { paused.current = false; }}
      onFocus={() => { paused.current = true; }} onBlur={() => { paused.current = false; }}
    >
      <div className="bn-track" ref={track} onScroll={(e) => setIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {slides.map((s, i) => (
          <div key={i} className="bn-slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} จาก ${n}`}>{s}</div>
        ))}
      </div>
      <button type="button" className="bn-arrow prev" aria-label="สไลด์ก่อนหน้า" onClick={() => go(idx - 1)}><Chevron d="M15 5l-7 7 7 7" /></button>
      <button type="button" className="bn-arrow next" aria-label="สไลด์ถัดไป" onClick={() => go(idx + 1)}><Chevron d="M9 5l7 7-7 7" /></button>
      <div className="bn-dots">
        {slides.map((_, i) => (
          <button key={i} type="button" className="bn-dot" aria-label={`ไปสไลด์ที่ ${i + 1}`} aria-current={i === idx ? "true" : undefined} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  );
}
