# ขึ้น Vercel
1) npm install @vercel/blob nodemailer mysql2 sharp  แล้ว push package.json + package-lock.json ขึ้น GitHub
2) สร้าง MySQL ออนไลน์ที่รองรับ SSL (เช่น Aiven หรือ Railway MySQL) แล้วรัน schema-production.sql
3) vercel.com > Add New > Project > เลือก repo (Framework: Next.js)
4) Storage > Create > Blob > เชื่อมกับโปรเจกต์ (ได้ BLOB_READ_WRITE_TOKEN อัตโนมัติ) แล้วคัดลอก "Base URL" ของ Blob store
5) Settings > Environment Variables:
   DB_HOST DB_PORT DB_USER DB_PASS DB_NAME  DB_SSL=true  DB_POOL=5
   BLOB_BASE_URL=https://xxxx.public.blob.vercel-storage.com   (ไม่ต้องมี / ท้าย)
   NEXT_PUBLIC_REALTIME=poll   COOKIE_SECURE=true   APP_URL=https://โดเมนของคุณ
   SMTP_HOST SMTP_PORT SMTP_USER SMTP_PASS MAIL_FROM
6) Deployments > Redeploy (ตัวแปร NEXT_PUBLIC_ มีผลตอน build)
7) สมัครสมาชิก แล้วรัน UPDATE users SET is_admin = 1 WHERE username = 'ชื่อคุณ';
