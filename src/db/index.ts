import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import { join } from 'path';

const dbPath = join(process.cwd(), 'data', 'blog.db');

// Ensure data directory exists
import { mkdirSync } from 'fs';
mkdirSync(join(process.cwd(), 'data'), { recursive: true });

const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

// Initialize tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    nickname TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    description TEXT,
    tags TEXT,
    cover_image TEXT,
    draft INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS uploads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    path TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );
`);

// Add view_count column if not exists
try {
  sqlite.exec("ALTER TABLE posts ADD COLUMN view_count INTEGER DEFAULT 0");
} catch (e: any) {
  if (!e.message?.includes('duplicate column name')) console.warn('[DB] view_count column:', e.message);
}

// Seed default admin if not exists
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const existingAdmin = sqlite.prepare('SELECT id FROM users WHERE username = ?').get('admin');
if (!existingAdmin) {
  const hashed = bcrypt.hashSync('changyexundeng2026', 12);
  sqlite.prepare(
    'INSERT INTO users (username, password, nickname, created_at) VALUES (?, ?, ?, ?)'
  ).run('admin', hashed, '巡夜子', Math.floor(Date.now() / 1000));
  console.log('[DB] Default admin created: admin / changyexundeng2026');
}

// Seed default settings if not exist
const defaultSettings = [
  ['site_title', '长夜巡灯'],
  ['site_subtitle', '记录生活中的点滴'],
  ['site_description', '长夜巡灯 - 巡夜子的个人博客'],
  ['posts_per_page', '10'],
  ['allow_comments', 'true'],
];
for (const [key, value] of defaultSettings) {
  const exists = sqlite.prepare('SELECT key FROM settings WHERE key = ?').get(key);
  if (!exists) {
    sqlite.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(key, value);
  }
}

export { sqlite };
