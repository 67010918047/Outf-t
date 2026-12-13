import mysql, { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";

const g = globalThis as unknown as { pool?: Pool };
const pool = (g.pool ??= mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASS ?? "",
  database: process.env.DB_NAME ?? "outfit_web",
  charset: "utf8mb4",
}));

export async function rows(sql: string, p: (string | number)[] = []) {
  return (await pool.execute<RowDataPacket[]>(sql, p))[0];
}
export async function run(sql: string, p: (string | number)[] = []) {
  return (await pool.execute<ResultSetHeader>(sql, p))[0];
}
export const CATS = ["Y2K", "Streetwear", "Vintage", "Minimal", "Grunge", "Casual"];
