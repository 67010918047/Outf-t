import { appUrl, sendMail } from "./mail";
import { createToken } from "./tokens";

export async function sendVerification(userId: number, email: string) {
  const t = await createToken(userId, "verify", 60 * 24);
  try {
    await sendMail(email, "ยืนยันอีเมล outf!t", `กดลิงก์เพื่อยืนยันอีเมล (ใช้ได้ 24 ชั่วโมง):\n${appUrl()}/verify?token=${t}\n\nถ้าคุณไม่ได้สมัคร outf!t ให้เพิกเฉยอีเมลนี้`);
  } catch (e) {
    console.error("ส่งอีเมลไม่สำเร็จ", e);
  }
}
export async function sendReset(userId: number, email: string) {
  const t = await createToken(userId, "reset", 60);
  try {
    await sendMail(email, "ตั้งรหัสผ่านใหม่ outf!t", `กดลิงก์เพื่อตั้งรหัสผ่านใหม่ (ใช้ได้ 1 ชั่วโมง):\n${appUrl()}/reset?token=${t}\n\nถ้าคุณไม่ได้ขอ ให้เพิกเฉยอีเมลนี้ รหัสผ่านเดิมยังใช้ได้`);
  } catch (e) {
    console.error("ส่งอีเมลไม่สำเร็จ", e);
  }
}
