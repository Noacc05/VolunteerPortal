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

  CREATE TABLE IF NOT EXISTS applications (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    volunteer_id     INTEGER NOT NULL,
    opportunity_id   INTEGER NOT NULL,
    application_data TEXT NOT NULL DEFAULT '{}',
    status           TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted', 'approved', 'denied')),
    created_at       TEXT DEFAULT (datetime('now')),
    updated_at       TEXT DEFAULT (datetime('now')),
    UNIQUE(volunteer_id, opportunity_id),
    FOREIGN KEY (volunteer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE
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

// Existing installations may have been created before admin was a supported
// role. SQLite cannot alter a CHECK constraint, so rebuild users while keeping
// every stored account field and id intact.
const usersSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'").get()?.sql || '';
if (!usersSchema.includes("'admin'")) {
  db.pragma('foreign_keys = OFF');
  const migrateUsers = db.transaction(() => {
    db.exec(`
      CREATE TABLE users_new (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        email         TEXT    UNIQUE NOT NULL,
        password_hash TEXT    NOT NULL,
        role          TEXT    NOT NULL CHECK(role IN ('volunteer', 'organization', 'admin')),
        profile       TEXT    NOT NULL DEFAULT '{}',
        saved         TEXT    NOT NULL DEFAULT '[]',
        applied       TEXT    NOT NULL DEFAULT '[]',
        created_at    TEXT    DEFAULT (datetime('now'))
      );
      INSERT INTO users_new (id, email, password_hash, role, profile, saved, applied, created_at)
        SELECT id, email, password_hash, role, profile, saved, applied, created_at FROM users;
      DROP TABLE users;
      ALTER TABLE users_new RENAME TO users;
    `);
  });
  migrateUsers();
  db.pragma('foreign_keys = ON');
}

// Backfill old applied IDs. Materialize rows before writing to avoid holding
// an active SQLite iterator open during the transaction.
const legacyApplicants = db.prepare('SELECT id, profile, applied FROM users WHERE role = ?').all('volunteer');
const opportunityExists = db.prepare('SELECT 1 FROM opportunities WHERE id = ?');
const addLegacyApplication = db.prepare(`
  INSERT OR IGNORE INTO applications (volunteer_id, opportunity_id, application_data)
  VALUES (?, ?, ?)
`);
const backfillApplications = db.transaction(() => {
  for (const user of legacyApplicants) {
    const profile = JSON.parse(user.profile || '{}');
    for (const opportunityId of JSON.parse(user.applied || '[]')) {
      const id = Number(opportunityId);
      if (!opportunityExists.get(id)) continue;
      addLegacyApplication.run(user.id, id, JSON.stringify({
        applicantName: [profile.firstName, profile.lastName].filter(Boolean).join(' '),
        applicantEmail: '',
        applicantLocation: profile.location || '',
        applicantPhone: profile.phone || '',
        interest: '',
        experience: profile.aboutMe || '',
        availability: '',
      }));
    }
  }
});
backfillApplications();

// The Feeza merge moved accounts into users.json while opportunities and
// applications remained in SQLite. Return to one store and intentionally
// discard those split-store accounts. This runs once; future signups persist
// normally in SQLite. Deleting old users also removes their application rows
// through the users foreign key, while leaving opportunities in place.
db.exec(`CREATE TABLE IF NOT EXISTS app_migrations (
  name TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
)`);
const resetSplitAccountStore = db.transaction(() => {
  const done = db.prepare('SELECT 1 FROM app_migrations WHERE name = ?').get('reset_split_account_store');
  if (done) return false;
  db.prepare("DELETE FROM users WHERE LOWER(email) != 'admin@uwguelph.org'").run();
  db.prepare('INSERT INTO app_migrations (name) VALUES (?)').run('reset_split_account_store');
  return true;
});
const resetAccounts = resetSplitAccountStore();
if (resetAccounts) {
  const usersFile = path.join(dataDir, 'users.json');
  if (fs.existsSync(usersFile)) fs.unlinkSync(usersFile);
}

module.exports = db;
