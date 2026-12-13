import { rows } from "./db";

// จำนวนแชตที่มีข้อความยังไม่ได้อ่าน (นับเป็นคน ไม่ใช่จำนวนข้อความ แบบเดียวกับ IG)
export async function unreadChats(userId: number) {
  const [r] = await rows("SELECT COUNT(DISTINCT sender_id) AS n FROM messages WHERE receiver_id = ? AND read_at IS NULL", [userId]);
  return Number(r.n);
}
