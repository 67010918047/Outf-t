USE outfit_web;
ALTER TABLE users ADD COLUMN email VARCHAR(190) NULL UNIQUE,
  ADD COLUMN email_verified_at TIMESTAMP NULL,
  ADD COLUMN is_admin TINYINT(1) NOT NULL DEFAULT 0;
CREATE TABLE email_tokens (token_hash CHAR(64) PRIMARY KEY, user_id INT NOT NULL, type VARCHAR(10) NOT NULL,
  expires_at DATETIME NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX(user_id, type),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE reports (id INT AUTO_INCREMENT PRIMARY KEY, post_id INT NOT NULL, reporter_id INT NOT NULL, reason VARCHAR(20) NOT NULL,
  note VARCHAR(300) NOT NULL DEFAULT '', status VARCHAR(10) NOT NULL DEFAULT 'open', created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (post_id, reporter_id), INDEX (status),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE, FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE);
-- ตั้งตัวเองเป็นแอดมิน (แก้ชื่อผู้ใช้ให้ตรง แล้วรันบรรทัดนี้):
-- UPDATE users SET is_admin = 1 WHERE username = 'godyouknow';
