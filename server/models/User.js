// ---------------------------------------------------------------------------
// User model
// ---------------------------------------------------------------------------
// Accounts are persisted in data/users.json. Passwords are stored as bcrypt
// hashes and are never returned to the client or written as plaintext.
// ---------------------------------------------------------------------------

const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

const SALT_ROUNDS = 10;
const dataDir = path.join(__dirname, '..', '..', 'data');
const usersFile = path.join(dataDir, 'users.json');

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, '[]\n', 'utf8');

function readUsers() {
  try {
    const text = fs.readFileSync(usersFile, 'utf8').replace(/^\uFEFF/, '');
    const value = JSON.parse(text);
    return Array.isArray(value) ? value : [];
  } catch (err) {
    if (err instanceof SyntaxError) {
      throw new Error('The account data file is invalid');
    }
    throw err;
  }
}

function writeUsers(users) {
  const tempFile = `${usersFile}.tmp`;
  fs.writeFileSync(tempFile, `${JSON.stringify(users, null, 2)}\n`, 'utf8');
  fs.renameSync(tempFile, usersFile);
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

class User {
  /** Construct from a stored account record (internal use). */
  constructor(record) {
    this.id        = record.id;
    this.email     = record.email;
    this.role      = record.role;
    this.profile   = record.profile || {};
    this.saved     = record.saved || [];
    this.applied   = record.applied || [];
    this.createdAt = record.createdAt;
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
    const numericId = Number(id);
    const record = readUsers().find((user) => Number(user.id) === numericId);
    return record ? new User(record) : null;
  }

  static findByEmail(email) {
    const normalized = normalizeEmail(email);
    const record = readUsers().find((user) => normalizeEmail(user.email) === normalized);
    return record ? new User(record) : null;
  }

  static findAll() {
    return readUsers()
      .filter((user) => ['volunteer', 'organization'].includes(user.role))
      .sort((a, b) => Number(b.id) - Number(a.id))
      .map((record) => new User(record));
  }

  static delete(id) {
    const numericId = Number(id);
    const users = readUsers();
    const record = users.find((user) => Number(user.id) === numericId);
    if (!record || record.role === 'admin') return false;
    writeUsers(users.filter((user) => Number(user.id) !== numericId));
    return true;
  }

  static updateAccount(id, { email, profile, role }) {
    const users = readUsers();
    const numericId = Number(id);
    const record = users.find((user) => Number(user.id) === numericId);
    if (!record) return null;
    if (email !== undefined) record.email = normalizeEmail(email);
    if (profile !== undefined) record.profile = profile;
    if (role !== undefined) record.role = role;
    writeUsers(users);
    return User.findById(id);
  }

  static async updatePassword(id, password) {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const users = readUsers();
    const record = users.find((user) => Number(user.id) === Number(id));
    if (!record) return null;
    record.passwordHash = hash;
    writeUsers(users);
    return User.findById(id);
  }

  // --- Auth -----------------------------------------------------------------

  /** Create a new user. Returns the saved User instance. */
  static async create({ email, password, role, profile = {} }) {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const users = readUsers();
    const nextId = users.reduce((max, user) => Math.max(max, Number(user.id) || 0), 0) + 1;
    const record = {
      id: nextId,
      email: normalizeEmail(email),
      passwordHash: hash,
      role,
      profile,
      saved: [],
      applied: [],
      createdAt: new Date().toISOString(),
    };
    users.push(record);
    writeUsers(users);
    return new User(record);
  }

  /** Verify credentials. Returns User on success, null on failure. */
  static async authenticate(email, password) {
    const record = readUsers().find((user) => normalizeEmail(user.email) === normalizeEmail(email));
    if (!record) return null;
    const ok = await bcrypt.compare(password, record.passwordHash);
    return ok ? new User(record) : null;
  }

  // --- Profile & Saved/Applied updates --------------------------------------

  static updateProfile(id, profile) {
    const users = readUsers();
    const record = users.find((user) => Number(user.id) === Number(id));
    if (!record) return null;
    record.profile = profile;
    writeUsers(users);
    return User.findById(id);
  }

  static updateSaved(userId, savedArray) {
    const cleanArray = Array.from(new Set(savedArray.map(Number))).filter(Boolean);
    const users = readUsers();
    const record = users.find((user) => Number(user.id) === Number(userId));
    if (!record) return null;
    record.saved = cleanArray;
    writeUsers(users);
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
    const users = readUsers();
    const record = users.find((user) => Number(user.id) === Number(userId));
    if (!record) return null;
    record.applied = cleanArray;
    writeUsers(users);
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
