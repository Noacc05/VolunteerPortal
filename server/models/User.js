// ---------------------------------------------------------------------------
// User model
// ---------------------------------------------------------------------------
// Wraps the `users` table. Passwords are hashed with bcrypt and never stored
// or returned in plaintext.  The `profile` column holds a JSON blob whose
// shape depends on the user's role:
//
//   volunteer    → { firstName, lastName, location, phone, aboutMe }
//   organization → { orgName, contactFirst, contactLast, location, mission,
//                     requirements }
// ---------------------------------------------------------------------------

const db = require('../db');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

class User {
  /** Construct from a raw database row (internal use). */
  constructor(row) {
    this.id        = row.id;
    this.email     = row.email;
    this.role      = row.role;
    this.profile   = JSON.parse(row.profile || '{}');
    this.createdAt = row.created_at;
  }

  /** Safe representation sent to the client (no password hash). */
  toJSON() {
    return {
      id:        this.id,
      email:     this.email,
      role:      this.role,
      profile:   this.profile,
      createdAt: this.createdAt,
    };
  }

  // --- Finders --------------------------------------------------------------

  static findById(id) {
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    return row ? new User(row) : null;
  }

  static findByEmail(email) {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    return row ? new User(row) : null;
  }

  // --- Auth -----------------------------------------------------------------

  /** Create a new user. Returns the saved User instance. */
  static async create({ email, password, role, profile = {} }) {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const stmt = db.prepare(
      'INSERT INTO users (email, password_hash, role, profile) VALUES (?, ?, ?, ?)'
    );
    const info = stmt.run(email, hash, role, JSON.stringify(profile));
    return User.findById(info.lastInsertRowid);
  }

  /** Verify credentials. Returns User on success, null on failure. */
  static async authenticate(email, password) {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row) return null;
    const ok = await bcrypt.compare(password, row.password_hash);
    return ok ? new User(row) : null;
  }

  // --- Profile updates ------------------------------------------------------

  static updateProfile(id, profile) {
    db.prepare('UPDATE users SET profile = ? WHERE id = ?')
      .run(JSON.stringify(profile), id);
    return User.findById(id);
  }
}

module.exports = User;
