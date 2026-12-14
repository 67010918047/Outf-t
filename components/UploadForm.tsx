"use client";
import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { createPost } from "@/app/actions";

const MAX = 4_000_000;

function Publish({ ready }: { ready: boolean }) {
  const { pending } = useFormStatus();
  return <button className="up-publish" disabled={!ready || pending}>{pending ? "กำลังเผยแพร่..." : "เผยแพร่"}</button>;
}

export default function UploadForm({ cats, serverError }: { cats: string[]; serverError: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState(serverError ? "อัปโหลดไม่สำเร็จ ใช้รูป JPG หรือ PNG ไม่เกิน 4MB" : "");
  const [drag, setDrag] = useState(false);
  const [len, setLen] = useState(0);

  function pick(f: File | undefined) {
    if (!f) return;
    if (!["image/jpeg", "image/png"].includes(f.type) || f.size > MAX) {
      setError("ใช้รูป JPG หรือ PNG ไม่เกิน 4MB");
      if (input.current) input.current.value = "";
      setPreview(null);
      return;
    }
    setError("");
    setPreview((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(f); });
  }

  return (
    <form action={createPost} className="up-form">
      <div className="up-bar">
        <h1>สร้างโพสต์</h1>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="up-grid">
        <div
          className={`up-drop${drag ? " drag" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault(); setDrag(false);
            const f = e.dataTransfer.files[0];
            if (f && input.current) { const dt = new DataTransfer(); dt.items.add(f); input.current.files = dt.files; pick(f); }
          }}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <><img src={preview} alt="ตัวอย่างรูปที่เลือก" /><span className="up-change">เปลี่ยนรูป</span></>
          ) : (
            <>
              <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>
              <b>อัปโหลดรูปลุคของคุณ</b>
              <span>คลิกหรือลากรูปมาวางที่นี่</span>
              <small>JPG, PNG สูงสุด 4MB</small>
            </>
          )}
          <input ref={input} type="file" name="image" accept="image/jpeg,image/png" required aria-label="เลือกรูป" onChange={(e) => pick(e.target.files?.[0])} />
        </div>

        <div>
          <div className="up-field">
            <label htmlFor="caption">คำบรรยาย</label>
            <textarea id="caption" name="caption" maxLength={500} placeholder="เล่าเรื่องลุคนี้ เช่น เสื้อผ้าที่ใส่ หรือแรงบันดาลใจ" onChange={(e) => setLen(e.target.value.length)} />
            <div className="up-count">{len}/500</div>
          </div>
          <fieldset className="up-field">
            <legend>หมวดหมู่</legend>
            <div className="up-chips">
              {cats.map((c, i) => (
                <label key={c} className="up-chip">
                  <input type="radio" name="category" value={c} defaultChecked={i === 0} required />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <Publish ready={!!preview} />
        </div>
      </div>
    </form>
  );
}
