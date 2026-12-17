// Shared D1 setup. Pages Functions call this before they read or write.

export const CREATE_SUBSCRIBERS_SQL = `CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  status TEXT NOT NULL DEFAULT 'active',
  unsubscribe_token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  unsubscribed_at TEXT
)`;

export async function ensureSubscribers(db) {
  await db.prepare(CREATE_SUBSCRIBERS_SQL).run();
}
