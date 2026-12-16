# ขึ้นเว็บ outf!t บน Railway (โฮสต์ที่รัน Node.js ตลอดเวลา)

1. push โค้ดขึ้น GitHub (ต้องมี package.json และ package-lock.json ที่มี mysql2, sharp, nodemailer)
2. railway.com > New Project > Deploy from GitHub repo > เลือก repo
3. ในโปรเจกต์ กด + New > Database > MySQL
4. เปิดบริการเว็บ > Variables ใส่ค่า (อ้างอิงตัวแปรของ MySQL ได้):
   DB_HOST=${{MySQL.MYSQLHOST}}  DB_PORT=${{MySQL.MYSQLPORT}}  DB_USER=${{MySQL.MYSQLUSER}}
   DB_PASS=${{MySQL.MYSQLPASSWORD}}  DB_NAME=${{MySQL.MYSQLDATABASE}}
   COOKIE_SECURE=true  APP_URL=https://โดเมนของคุณ  SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS / MAIL_FROM
5. บริการเว็บ > Settings > Volumes > Add Volume ตั้ง Mount Path เป็น `/app/uploads` (สำคัญมาก: เก็บรูปถาวร)
6. บริการเว็บ > Variables เพิ่ม `UPLOAD_DIR=/app/uploads` แล้ว Redeploy เพื่อให้ระบบอ่าน/เขียนรูปใน Volume เดียวกัน
7. Settings > Networking > Generate Domain
8. เอา schema-production.sql ไปรันกับ MySQL (ต่อด้วย DBeaver/HeidiSQL ผ่านค่า Public Network ของ MySQL ใน Railway)
9. สมัครสมาชิกในเว็บ แล้วรัน: UPDATE users SET is_admin = 1 WHERE username = 'ชื่อคุณ';
