"use client";
import { useState } from "react";

export default function BioEditor({ bio, action }: { bio: string; action: (f: FormData) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(bio);
  if (!editing) {
    return (
      <div className="bio">
        {bio ? <p>{bio}</p> : <p className="bio-empty">ยังไม่มีไบโอ</p>}
        <button type="button" className="following" onClick={() => { setText(bio); setEditing(true); }}>แก้ไขไบโอ</button>
      </div>
    );
  }
  return (
    <form className="bio" action={async (f) => { setEditing(false); await action(f); }}>
      <textarea name="bio" value={text} onChange={(e) => setText(e.target.value)} maxLength={150} rows={3}
        placeholder="เขียนอะไรเกี่ยวกับสไตล์ของคุณ" autoFocus />
      <small>{text.length}/150</small>
      <div>
        <button>บันทึก</button>{" "}
        <button type="button" className="following" onClick={() => setEditing(false)}>ยกเลิก</button>
      </div>
    </form>
  );
}
