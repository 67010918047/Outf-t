USE outfit_web;
-- ถ้าบรรทัดนี้ขึ้น error #1060 Duplicate column name 'is_admin' แปลว่ามีคอลัมน์อยู่แล้ว ข้ามไปได้เลย
ALTER TABLE users ADD COLUMN is_admin TINYINT(1) NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS reports (id INT AUTO_INCREMENT PRIMARY KEY, post_id INT NOT NULL, reporter_id INT NOT NULL, reason VARCHAR(20) NOT NULL,
  note VARCHAR(300) NOT NULL DEFAULT '', status VARCHAR(10) NOT NULL DEFAULT 'open', created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (post_id, reporter_id), INDEX (status),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE, FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE);
-- ตั้งตัวเองเป็นแอดมิน (แก้ชื่อผู้ใช้ให้ตรง):
-- UPDATE users SET is_admin = 1 WHERE username = 'godyouknow';
