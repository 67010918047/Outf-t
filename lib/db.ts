import mysql, { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";

const g = globalThis as unknown as { pool?: Pool };
const pool = (g.pool ??= mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASS ?? "",
  database: process.env.DB_NAME ?? "outfit_web",
  charset: "utf8mb4",
  // MySQL 9 ใช้การยืนยันตัวตนแบบ caching_sha2_password ซึ่งต้องขอกุญแจจากเซิร์ฟเวอร์ ถ้าเชื่อมต่อแบบไม่เข้ารหัส
  // เปิดได้เมื่อต่อผ่านเครือข่ายภายในของ Railway (.railway.internal) หรือสั่งด้วย DB_ALLOW_PUBLIC_KEY=true
  ...((process.env.DB_ALLOW_PUBLIC_KEY === "true" || (process.env.DB_HOST ?? "").endsWith(".railway.internal"))
    ? ({ allowPublicKeyRetrieval: true } as object)
    : {}),
  connectionLimit: Number(process.env.DB_POOL ?? 5),
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : undefined,
}));

export async function rows(sql: string, p: (string | number)[] = []) {
  return (await pool.execute<RowDataPacket[]>(sql, p))[0];
}
export async function run(sql: string, p: (string | number)[] = []) {
  return (await pool.execute<ResultSetHeader>(sql, p))[0];
}
export const CATS = ["Y2K", "Streetwear", "Vintage", "Minimal", "Grunge", "Casual", "Bohemian", "Athleisure", "Preppy", "Avant Garde"];
