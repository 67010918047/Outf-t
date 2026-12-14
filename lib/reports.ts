import { rows } from "./db";

export const REASONS: Record<string, string> = {
  spam: "สแปมหรือโฆษณา",
  inappropriate: "เนื้อหาไม่เหมาะสม",
  copyright: "ใช้รูปของคนอื่นโดยไม่ได้รับอนุญาต",
  harassment: "คุกคามหรือกลั่นแกล้ง",
  other: "อื่น ๆ",
};

export async function isAdmin(userId: number) {
  const [r] = await rows("SELECT is_admin FROM users WHERE id = ?", [userId]);
  return !!r?.is_admin;
}
