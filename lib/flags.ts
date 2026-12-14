// ตั้ง REQUIRE_EMAIL_VERIFY=true เมื่ออยากเปิดบังคับยืนยันอีเมลก่อนโพสต์อีกครั้ง (ค่าเริ่มต้น: ปิด)
export const requireVerify = process.env.REQUIRE_EMAIL_VERIFY === "true";
