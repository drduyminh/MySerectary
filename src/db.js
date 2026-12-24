/* Cloudflare D1 (SQLite). Bảng được tạo tự động ở lần chạy đầu, không cần chạy migration tay. */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    name TEXT,
    picture TEXT,
    refresh_token TEXT,
    tz TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS docs (
    user_id TEXT NOT NULL,
    col TEXT NOT NULL,
    id TEXT NOT NULL,
    data TEXT NOT NULL,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, col, id)
  )`,
  `CREATE TABLE IF NOT EXISTS usage (
    user_id TEXT NOT NULL,
    day TEXT NOT NULL,
    n INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, day)
  )`,
];

let ready = null;
export function init(db) {
  if (!db) throw new Error('Chưa gắn cơ sở dữ liệu D1 (binding DB)');
  if (!ready) ready = db.batch(SCHEMA.map((s) => db.prepare(s))).catch((e) => { ready = null; throw e; });
  return ready;
}

export async function upsertUser(db, u) {
  await db.prepare(
    `INSERT INTO users (id, email, name, picture, refresh_token, tz) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
     ON CONFLICT (id) DO UPDATE SET email = excluded.email, name = excluded.name, picture = excluded.picture,
       refresh_token = COALESCE(excluded.refresh_token, users.refresh_token)`
  ).bind(u.id, u.email, u.name || '', u.picture || '', u.refresh_token || null, u.tz || 'Asia/Ho_Chi_Minh').run();
}

export async function getUser(db, id) {
  return (await db.prepare('SELECT * FROM users WHERE id = ?1').bind(id).first()) || null;
}

const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };

export async function listDocs(db, userId, col) {
  const r = await db.prepare('SELECT id, data FROM docs WHERE user_id = ?1 AND col = ?2 ORDER BY id').bind(userId, col).all();
  return (r.results || []).map((x) => ({ id: x.id, data: parse(x.data) }));
}

/* Nhiều collection trong một truy vấn: { tên: [{ id, data }] }, collection trống vẫn có mảng rỗng */
export async function listCols(db, userId, cols) {
  const out = Object.fromEntries(cols.map((c) => [c, []]));
  const marks = cols.map((_, i) => '?' + (i + 2)).join(', ');
  const r = await db.prepare(`SELECT col, id, data FROM docs WHERE user_id = ?1 AND col IN (${marks}) ORDER BY col, id`).bind(userId, ...cols).all();
  for (const x of r.results || []) out[x.col].push({ id: x.id, data: parse(x.data) });
  return out;
}

export async function getDoc(db, userId, col, id) {
  const r = await db.prepare('SELECT data FROM docs WHERE user_id = ?1 AND col = ?2 AND id = ?3').bind(userId, col, id).first();
  return r ? parse(r.data) : null;
}

export async function setDoc(db, userId, col, id, data) {
  await db.prepare(
    `INSERT INTO docs (user_id, col, id, data, updated_at) VALUES (?1, ?2, ?3, ?4, CURRENT_TIMESTAMP)
     ON CONFLICT (user_id, col, id) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP`
  ).bind(userId, col, id, JSON.stringify(data)).run();
}

export async function delDoc(db, userId, col, id) {
  await db.prepare('DELETE FROM docs WHERE user_id = ?1 AND col = ?2 AND id = ?3').bind(userId, col, id).run();
}

export async function bumpUsage(db, userId, limit) {
  const day = new Date().toISOString().slice(0, 10);
  const r = await db.prepare(
    `INSERT INTO usage (user_id, day, n) VALUES (?1, ?2, 1)
     ON CONFLICT (user_id, day) DO UPDATE SET n = usage.n + 1 RETURNING n`
  ).bind(userId, day).first();
  return r.n <= limit;
}

export async function deleteUser(db, userId) {
  await db.batch([
    db.prepare('DELETE FROM docs WHERE user_id = ?1').bind(userId),
    db.prepare('DELETE FROM usage WHERE user_id = ?1').bind(userId),
    db.prepare('DELETE FROM users WHERE id = ?1').bind(userId),
  ]);
}
