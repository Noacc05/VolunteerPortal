// User accounts, saved opportunities, and legacy applied IDs share SQLite
// with opportunities and applications so their foreign-key relationships stay
// stable across restarts.
const db = require('../db');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;
const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

class User {
  constructor(row) {
    this.id = row.id;
    this.email = row.email;
    this.role = row.role;
    this.profile = typeof row.profile === 'string' ? JSON.parse(row.profile || '{}') : (row.profile || {});
    this.saved = typeof row.saved === 'string' ? JSON.parse(row.saved || '[]') : (row.saved || []);
    this.applied = typeof row.applied === 'string' ? JSON.parse(row.applied || '[]') : (row.applied || []);
    this.createdAt = row.created_at;
  }

  toJSON() {
    return { id: this.id, email: this.email, role: this.role, profile: this.profile,
      saved: this.saved, applied: this.applied, createdAt: this.createdAt };
  }

  static findById(id) {
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    return row ? new User(row) : null;
  }

  static findByEmail(email) {
    const row = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(normalizeEmail(email));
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
    if (email !== undefined) db.prepare('UPDATE users SET email = ? WHERE id = ?').run(normalizeEmail(email), id);
    if (profile !== undefined) db.prepare('UPDATE users SET profile = ? WHERE id = ?').run(JSON.stringify(profile), id);
    if (role !== undefined) db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    return User.findById(id);
  }

  static async updatePassword(id, password) {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, id);
    return User.findById(id);
  }

  static async create({ email, password, role, profile = {} }) {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const result = db.prepare('INSERT INTO users (email, password_hash, role, profile, saved, applied) VALUES (?, ?, ?, ?, ?, ?)')
      .run(normalizeEmail(email), hash, role, JSON.stringify(profile), '[]', '[]');
    return User.findById(result.lastInsertRowid);
  }

  static async authenticate(email, password) {
    const row = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(normalizeEmail(email));
    if (!row || !(await bcrypt.compare(password, row.password_hash))) return null;
    return new User(row);
  }

  static updateProfile(id, profile) {
    db.prepare('UPDATE users SET profile = ? WHERE id = ?').run(JSON.stringify(profile), id);
    return User.findById(id);
  }

  static updateSaved(id, values) {
    const clean = Array.from(new Set(values.map(Number))).filter(Number.isFinite);
    db.prepare('UPDATE users SET saved = ? WHERE id = ?').run(JSON.stringify(clean), id);
    return User.findById(id);
  }

  static toggleSaved(userId, opportunityId) {
    const user = User.findById(userId);
    if (!user) return null;
    const id = Number(opportunityId);
    return User.updateSaved(userId, user.saved.includes(id) ? user.saved.filter((item) => item !== id) : [...user.saved, id]);
  }

  static updateApplied(id, values) {
    const clean = Array.from(new Set(values.map(Number))).filter(Number.isFinite);
    db.prepare('UPDATE users SET applied = ? WHERE id = ?').run(JSON.stringify(clean), id);
    return User.findById(id);
  }

  static addApplied(userId, opportunityId) {
    const user = User.findById(userId);
    if (!user) return null;
    return User.updateApplied(userId, [...user.applied, Number(opportunityId)]);
  }

  static removeApplied(userId, opportunityId) {
    const user = User.findById(userId);
    if (!user) return null;
    return User.updateApplied(userId, user.applied.filter((id) => id !== Number(opportunityId)));
  }
}

module.exports = User;
