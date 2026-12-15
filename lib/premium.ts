export type Plan = { id: string; days: number; price: number; name: string; cta: string; popular?: boolean };

// ราคาอยู่ที่ฝั่งเซิร์ฟเวอร์เท่านั้น ไม่รับราคาจากหน้าเว็บ
export const PLANS: Plan[] = [
  { id: "7", days: 7, price: 49, name: "7 วัน", cta: "ทดลองใช้" },
  { id: "30", days: 30, price: 129, name: "30 วัน", cta: "สมัครเลย", popular: true },
  { id: "90", days: 90, price: 299, name: "90 วัน", cta: "สมัครเลย" },
];

export const FEATURES = ["เปิดไลฟ์สดได้", "ดูสถิติการไลฟ์", "ฟีเจอร์ค้นหาแบบพิเศษ", "รับเหรียญและสิทธิพิเศษอื่น ๆ"];

const base = PLANS[0].price / PLANS[0].days;
export const perDay = (p: Plan) => (p.price / p.days).toFixed(1);
export const saving = (p: Plan) => Math.round((1 - p.price / (base * p.days)) * 100);
