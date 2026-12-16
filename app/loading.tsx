import "./loading.css";

const H = [260, 340, 300, 380, 280, 360, 320, 300];

// แสดงทันทีขณะรอหน้าใหม่ ให้รู้สึกว่าเว็บตอบสนองเร็วขึ้น
export default function Loading() {
  return (
    <div role="status" aria-label="กำลังโหลด">
      <div className="rl-bar" />
      <div className="sk-grid">
        {H.map((h, i) => <div key={i} className="sk" style={{ height: h }} />)}
      </div>
    </div>
  );
}
