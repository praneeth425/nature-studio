import { createClient, type Client, type InValue, type ResultSet, type Transaction } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";
import { seedDatabase } from "./seed";

/*
 * All database access goes through this file.
 *
 *  - Locally it uses a SQLite file (data/nature-studio.db), so no account is needed.
 *  - Online (Vercel) it uses Turso, hosted SQLite: set TURSO_DATABASE_URL and
 *    TURSO_AUTH_TOKEN. Same SQL either way.
 */

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  phone TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  art TEXT NOT NULL DEFAULT 'monstera',
  sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  botanical TEXT,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  price INTEGER NOT NULL CHECK (price >= 0),
  compare_at INTEGER,
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  short TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  light TEXT,
  water TEXT,
  care_level TEXT,
  pet_friendly INTEGER NOT NULL DEFAULT 0,
  size TEXT,
  art TEXT NOT NULL DEFAULT 'monstera',
  pot_color TEXT NOT NULL DEFAULT '#c8693f',
  accent TEXT,
  image_url TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS coupons (
  code TEXT PRIMARY KEY COLLATE NOCASE,
  kind TEXT NOT NULL CHECK (kind IN ('percent','flat')),
  value INTEGER NOT NULL,
  min_subtotal INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  access_token TEXT NOT NULL,
  user_id INTEGER REFERENCES users(id),
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address1 TEXT NOT NULL,
  address2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  shipping INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  coupon TEXT,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  payment_ref TEXT,
  provider_order_id TEXT,
  status TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0)
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published','hidden')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (product_id, user_id)
);

CREATE TABLE IF NOT EXISTS wishlist (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id, status);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
`;

export type SqlArg = InValue;

/** Anything that can run SQL: the client itself, or an open transaction. */
type Executor = Pick<Client, "execute"> | Pick<Transaction, "execute">;

export interface Queries {
  all<T>(sql: string, ...args: SqlArg[]): Promise<T[]>;
  get<T>(sql: string, ...args: SqlArg[]): Promise<T | undefined>;
  run(sql: string, ...args: SqlArg[]): Promise<{ changes: number; lastInsertRowid: number }>;
}

function toObjects<T>(rs: ResultSet): T[] {
  return rs.rows.map((row) => {
    const o: Record<string, unknown> = {};
    rs.columns.forEach((c, i) => (o[c] = row[i]));
    return o as T;
  });
}

function queries(e: Executor): Queries {
  return {
    async all<T>(sql: string, ...args: SqlArg[]) {
      return toObjects<T>(await e.execute({ sql, args }));
    },
    async get<T>(sql: string, ...args: SqlArg[]) {
      return toObjects<T>(await e.execute({ sql, args }))[0];
    },
    async run(sql: string, ...args: SqlArg[]) {
      const rs = await e.execute({ sql, args });
      return { changes: rs.rowsAffected, lastInsertRowid: Number(rs.lastInsertRowid ?? 0) };
    },
  };
}

const g = globalThis as unknown as { __nsClient?: Client; __nsReady?: Promise<void> };

function makeClient(): Client {
  const remote = process.env.TURSO_DATABASE_URL;
  if (remote) return createClient({ url: remote, authToken: process.env.TURSO_AUTH_TOKEN });
  const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "nature-studio.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return createClient({ url: "file:" + file.replace(/\\/g, "/") });
}

/** The client, with tables created and sample data loaded (once per server start). */
async function client(): Promise<Client> {
  if (!g.__nsClient) g.__nsClient = makeClient();
  const c = g.__nsClient;
  if (!g.__nsReady) {
    g.__nsReady = (async () => {
      if (!process.env.TURSO_DATABASE_URL) await c.execute("PRAGMA foreign_keys = ON");
      await c.executeMultiple(SCHEMA);
      await seedDatabase(c);
    })().catch((err) => {
      g.__nsReady = undefined; // retry on the next request
      throw err;
    });
  }
  await g.__nsReady;
  return c;
}

const lazy: Executor = { execute: async (stmt: Parameters<Client["execute"]>[0]) => (await client()).execute(stmt) } as Executor;
const base = queries(lazy);

export const all = base.all;
export const get = base.get;
export const run = base.run;

/**
 * Runs `fn` in one database transaction: everything it writes is saved
 * together, or (if it throws) none of it is. Use the `q` it is given.
 */
export async function tx<T>(fn: (q: Queries) => Promise<T>): Promise<T> {
  const t = await (await client()).transaction("write");
  try {
    const result = await fn(queries(t));
    await t.commit();
    return result;
  } catch (err) {
    await t.rollback().catch(() => {});
    throw err;
  } finally {
    t.close();
  }
}
