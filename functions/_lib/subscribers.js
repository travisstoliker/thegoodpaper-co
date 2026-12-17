// Shared D1 setup. Pages Functions call this before they read or write.

export const CREATE_SUBSCRIBERS_SQL = `CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  status TEXT NOT NULL DEFAULT 'active',
  unsubscribe_token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  unsubscribed_at TEXT
)`;

export const CREATE_SIGNUP_RATE_LIMITS_SQL = `CREATE TABLE IF NOT EXISTS signup_rate_limits (
  ip TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (ip, window_start)
)`;

export async function ensureSubscribers(db) {
  await db.prepare(CREATE_SUBSCRIBERS_SQL).run();
}

export async function ensureSignupRateLimits(db) {
  await db.prepare(CREATE_SIGNUP_RATE_LIMITS_SQL).run();
}
