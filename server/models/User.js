// ---------------------------------------------------------------------------
// User model
// ---------------------------------------------------------------------------
// Wraps the `users` table. Passwords are hashed with bcrypt and never stored
// or returned in plaintext. The `profile` column holds a JSON blob whose
// shape depends on the user's role:
//
//   volunteer    → { firstName, lastName, location, phone, aboutMe }
//   organization → { orgName, contactFirst, contactLast, location, mission,
//                     requirements }
//
// `saved` and `applied` store JSON arrays of opportunity IDs associated with
// the user account.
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
    this.profile   = typeof row.profile === 'string' ? JSON.parse(row.profile || '{}') : (row.profile || {});
    this.saved     = typeof row.saved === 'string' ? JSON.parse(row.saved || '[]') : (row.saved || []);
    this.applied   = typeof row.applied === 'string' ? JSON.parse(row.applied || '[]') : (row.applied || []);
    this.createdAt = row.created_at;
  }

  /** Safe representation sent to the client (no password hash). */
  toJSON() {
    return {
      id:        this.id,
      email:     this.email,
      role:      this.role,
      profile:   this.profile,
      saved:     this.saved,
      applied:   this.applied,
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

  static findAll() {
    return db.prepare("SELECT * FROM users WHERE role IN ('volunteer', 'organization') ORDER BY id DESC")
      .all().map((row) => new User(row));
  }

  static delete(id) {
    return db.prepare("DELETE FROM users WHERE id = ? AND role != 'admin'").run(id).changes > 0;
  }

  static updateAccount(id, { email, profile, role }) {
    if (email !== undefined) db.prepare('UPDATE users SET email = ? WHERE id = ?').run(email, id);
    if (profile !== undefined) db.prepare('UPDATE users SET profile = ? WHERE id = ?').run(JSON.stringify(profile), id);
    if (role !== undefined) db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    return User.findById(id);
  }

  static async updatePassword(id, password) {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, id);
    return User.findById(id);
  }

  // --- Auth -----------------------------------------------------------------

  /** Create a new user. Returns the saved User instance. */
  static async create({ email, password, role, profile = {} }) {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const stmt = db.prepare(
      'INSERT INTO users (email, password_hash, role, profile, saved, applied) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const info = stmt.run(email, hash, role, JSON.stringify(profile), '[]', '[]');
    return User.findById(info.lastInsertRowid);
  }

  /** Verify credentials. Returns User on success, null on failure. */
  static async authenticate(email, password) {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row) return null;
    const ok = await bcrypt.compare(password, row.password_hash);
    return ok ? new User(row) : null;
  }

  // --- Profile & Saved/Applied updates --------------------------------------

  static updateProfile(id, profile) {
    db.prepare('UPDATE users SET profile = ? WHERE id = ?')
      .run(JSON.stringify(profile), id);
    return User.findById(id);
  }

  static updateSaved(userId, savedArray) {
    const cleanArray = Array.from(new Set(savedArray.map(Number))).filter(Boolean);
    db.prepare('UPDATE users SET saved = ? WHERE id = ?')
      .run(JSON.stringify(cleanArray), userId);
    return User.findById(userId);
  }

  static toggleSaved(userId, opportunityId) {
    const user = User.findById(userId);
    if (!user) return null;
    const opId = Number(opportunityId);
    let saved = user.saved || [];
    if (saved.includes(opId)) {
      saved = saved.filter((id) => id !== opId);
    } else {
      saved = [...saved, opId];
    }
    return User.updateSaved(userId, saved);
  }

  static updateApplied(userId, appliedArray) {
    const cleanArray = Array.from(new Set(appliedArray.map(Number))).filter(Boolean);
    db.prepare('UPDATE users SET applied = ? WHERE id = ?')
      .run(JSON.stringify(cleanArray), userId);
    return User.findById(userId);
  }

  static addApplied(userId, opportunityId) {
    const user = User.findById(userId);
    if (!user) return null;
    const opId = Number(opportunityId);
    let applied = user.applied || [];
    if (!applied.includes(opId)) {
      applied = [...applied, opId];
    }
    return User.updateApplied(userId, applied);
  }

  static removeApplied(userId, opportunityId) {
    const user = User.findById(userId);
    if (!user) return null;
    const opId = Number(opportunityId);
    let applied = (user.applied || []).filter((id) => id !== opId);
    return User.updateApplied(userId, applied);
  }
}

module.exports = User;
