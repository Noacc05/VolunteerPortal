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
    role          TEXT    NOT NULL CHECK(role IN ('volunteer', 'organization')),
    profile       TEXT    NOT NULL DEFAULT '{}',
    created_at    TEXT    DEFAULT (datetime('now'))
  );
`);

module.exports = db;
