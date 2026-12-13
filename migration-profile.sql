USE outfit_web;
ALTER TABLE users ADD COLUMN avatar VARCHAR(50) NULL;
CREATE TABLE follows (follower_id INT NOT NULL, following_id INT NOT NULL, PRIMARY KEY (follower_id, following_id),
  FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE);
