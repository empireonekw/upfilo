import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/**
 * One SQLite file holds accounts and orders. That suits development and a
 * single server with a permanent disk. Hosts without one (Vercel, for example)
 * need PostgreSQL: change this folder's SQL and `database` in auth.ts.
 */
const SCHEMA = 2;
const holder = globalThis as unknown as { upfiloDb?: DatabaseSync; upfiloSchema?: number };

export const dataDir = () => (process.env.DATABASE_PATH ? path.dirname(process.env.DATABASE_PATH) : path.join(/*turbopackIgnore: true*/ process.cwd(), ".data"));

export function getDb(): DatabaseSync {
  if (!holder.upfiloDb) {
    const file = process.env.DATABASE_PATH || path.join(dataDir(), "upfilo.db");
    mkdirSync(path.dirname(file), { recursive: true });
    holder.upfiloDb = new DatabaseSync(file);
  }
  if (holder.upfiloSchema !== SCHEMA) {
    prepare(holder.upfiloDb);
    holder.upfiloSchema = SCHEMA;
  }
  return holder.upfiloDb;
}

/** Creates missing tables and columns. It never removes any. */
function prepare(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS orders (
      reference TEXT PRIMARY KEY, user_id TEXT, created_at TEXT NOT NULL, total REAL NOT NULL, data TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS orders_user ON orders (user_id, created_at);
    CREATE TABLE IF NOT EXISTS companies (
      id TEXT PRIMARY KEY, user_id TEXT, created_at TEXT NOT NULL, name TEXT NOT NULL, entity TEXT NOT NULL, state TEXT NOT NULL,
      formed_here INTEGER NOT NULL, status TEXT NOT NULL, formed_on TEXT, state_id TEXT, ein TEXT, address TEXT,
      agent_name TEXT, agent_address TEXT, agent_renews TEXT
    );
    CREATE INDEX IF NOT EXISTS companies_user ON companies (user_id);
    CREATE TABLE IF NOT EXISTS order_events (
      id INTEGER PRIMARY KEY, reference TEXT NOT NULL, created_at TEXT NOT NULL, status TEXT NOT NULL, note TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS order_events_ref ON order_events (reference);
    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY, company_id TEXT, source TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL,
      mime TEXT NOT NULL, size INTEGER NOT NULL, created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS documents_company ON documents (company_id);
    CREATE TABLE IF NOT EXISTS mail (
      id TEXT PRIMARY KEY, company_id TEXT NOT NULL, subject TEXT NOT NULL, sender TEXT NOT NULL, note TEXT NOT NULL,
      received_on TEXT NOT NULL, read_at TEXT, document_id TEXT
    );
    CREATE INDEX IF NOT EXISTS mail_company ON mail (company_id);
    CREATE TABLE IF NOT EXISTS drafts (user_id TEXT PRIMARY KEY, updated_at TEXT NOT NULL, step INTEGER NOT NULL, data TEXT NOT NULL);
  `);
  const have = new Set(db.prepare("PRAGMA table_info(orders)").all().map((c) => String(c.name)));
  for (const [name, type] of [["kind", "TEXT NOT NULL DEFAULT 'formation'"], ["status", "TEXT NOT NULL DEFAULT 'received'"], ["company_id", "TEXT"]])
    if (!have.has(name)) db.exec(`ALTER TABLE orders ADD COLUMN ${name} ${type}`);
  // Orders placed before companies existed get one now.
  db.exec(`
    BEGIN IMMEDIATE;
    INSERT OR IGNORE INTO companies (id, user_id, created_at, name, entity, state, formed_here, status)
      SELECT 'co_' || reference, user_id, created_at, trim(json_extract(data, '$.name') || ' ' || json_extract(data, '$.designator')),
             coalesce(json_extract(data, '$.entity'), 'llc'), json_extract(data, '$.state'), 1, 'forming'
      FROM orders WHERE company_id IS NULL AND kind = 'formation';
    UPDATE orders SET company_id = 'co_' || reference WHERE company_id IS NULL AND kind = 'formation';
    COMMIT;
  `);
}

export function inTransaction<T>(work: () => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
