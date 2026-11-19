// ---------------------------------------------------------------------------
// Database setup — SQLite via better-sqlite3
// ---------------------------------------------------------------------------
// Calling require('./db') anywhere in the server code returns a ready-to-use
// database handle. The schema is created automatically on first run.
// ---------------------------------------------------------------------------

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Store the database file in /data (git-ignored)
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'app.db'));

// WAL mode gives better read/write concurrency
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ---- Schema ----------------------------------------------------------------

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT    UNIQUE NOT NULL,
    password_hash TEXT    NOT NULL,
    role          TEXT    NOT NULL CHECK(role IN ('volunteer', 'organization', 'admin')),
    profile       TEXT    NOT NULL DEFAULT '{}',
    saved         TEXT    NOT NULL DEFAULT '[]',
    applied       TEXT    NOT NULL DEFAULT '[]',
    created_at    TEXT    DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS opportunities (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    title            TEXT NOT NULL,
    organization     TEXT NOT NULL,
    location         TEXT DEFAULT '',
    schedule         TEXT DEFAULT '',
    date             TEXT DEFAULT '',
    start_time       TEXT DEFAULT '',
    end_time         TEXT DEFAULT '',
    is_repeating     INTEGER DEFAULT 0,
    repeat_frequency TEXT DEFAULT NULL,
    age              TEXT DEFAULT '',
    accessibility    TEXT DEFAULT '',
    description      TEXT DEFAULT '',
    requirements     TEXT DEFAULT '',
    tag              TEXT DEFAULT '',
    tags             TEXT NOT NULL DEFAULT '[]',
    created_by       INTEGER DEFAULT NULL,
    created_at       TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
  );
`);

// Migration: Ensure 'saved' and 'applied' columns exist if users table was created previously
const userColumns = db.pragma('table_info(users)').map((col) => col.name);
if (!userColumns.includes('saved')) {
  db.exec("ALTER TABLE users ADD COLUMN saved TEXT NOT NULL DEFAULT '[]'");
}
if (!userColumns.includes('applied')) {
  db.exec("ALTER TABLE users ADD COLUMN applied TEXT NOT NULL DEFAULT '[]'");
}

module.exports = db;
