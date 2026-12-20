// SQLite 连接与建表。数据库文件默认在 server/data/mioo.db（见 .env 的 DATABASE_PATH）。
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const dbPath = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(__dirname, '..', 'data', 'mioo.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS admin (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  username TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  must_change_password INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS faqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author TEXT NOT NULL,
  scene TEXT NOT NULL DEFAULT '',
  rating INTEGER NOT NULL DEFAULT 5,
  content TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS gift_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  card_type TEXT NOT NULL,
  size TEXT NOT NULL,
  bundle TEXT NOT NULL,
  amount INTEGER NOT NULL,
  to_name TEXT NOT NULL DEFAULT '',
  from_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  send_at TEXT NOT NULL DEFAULT '',
  pay_method TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'created',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE TABLE IF NOT EXISTS image_slots (
  slot TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  file TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment',
  provider TEXT NOT NULL,
  amount INTEGER NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  provider_trade_no TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  paid_at TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_provider_trade_no
  ON orders(provider, provider_trade_no)
  WHERE provider_trade_no <> '';
CREATE TABLE IF NOT EXISTS ai_accounts (
  client_id TEXT PRIMARY KEY,
  credits INTEGER NOT NULL DEFAULT 0,
  total_generated INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE TABLE IF NOT EXISTS ai_generations (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  status TEXT NOT NULL,
  prompt TEXT NOT NULL,
  model TEXT NOT NULL,
  credits_cost INTEGER NOT NULL,
  result_file TEXT NOT NULL DEFAULT '',
  revised_prompt TEXT NOT NULL DEFAULT '',
  error TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);
CREATE INDEX IF NOT EXISTS idx_ai_generations_client ON ai_generations(client_id, created_at DESC);
`);

try { db.exec("ALTER TABLE gift_orders ADD COLUMN payment_order_id TEXT NOT NULL DEFAULT ''"); } catch {}
try { db.exec("ALTER TABLE gift_orders ADD COLUMN phone TEXT NOT NULL DEFAULT ''"); } catch {}
try { db.exec("ALTER TABLE orders ADD COLUMN production_status TEXT NOT NULL DEFAULT 'pending_production'"); } catch {}
try { db.exec("ALTER TABLE orders ADD COLUMN tracking_no TEXT NOT NULL DEFAULT ''"); } catch {}
try { db.exec("ALTER TABLE orders ADD COLUMN mock_token TEXT NOT NULL DEFAULT ''"); } catch {}
try { db.exec("ALTER TABLE orders ADD COLUMN is_mock INTEGER NOT NULL DEFAULT 0"); } catch {}
// 历史模拟单回填标记：发过模拟凭证的订单都算模拟单。
try { db.exec("UPDATE orders SET is_mock = 1 WHERE mock_token <> '' AND is_mock = 0"); } catch {}
// orders.amount 统一为分：历史礼品单存的是元，一次性乘 100（settings 标记，防重复执行）。
try {
  const migrated = db.prepare("SELECT value FROM settings WHERE key = 'orders_amount_fen_migrated'").get();
  if (!migrated) {
    db.exec("UPDATE orders SET amount = amount * 100 WHERE kind = 'gift' AND amount < 10000");
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('orders_amount_fen_migrated', '1')").run();
  }
} catch {}

module.exports = db;
