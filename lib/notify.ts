import { rows } from "./db";

const SEEN = "COALESCE((SELECT notif_seen_at FROM users WHERE id = ?), '1970-01-02')";

export async function unreadCount(userId: number) {
  const [r] = await rows(
    `SELECT
      (SELECT COUNT(*) FROM follows WHERE following_id = ? AND created_at > ${SEEN}) +
      (SELECT COUNT(*) FROM likes l JOIN posts p ON p.id = l.post_id
        WHERE p.user_id = ? AND l.user_id <> ? AND l.created_at > ${SEEN}) AS n`,
    [userId, userId, userId, userId, userId],
  );
  return Number(r.n);
}
