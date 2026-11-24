// ---------------------------------------------------------------------------
// Opportunity model
// ---------------------------------------------------------------------------
// Wraps the `opportunities` table in SQLite, following the same architectural
// pattern as the User model.
// ---------------------------------------------------------------------------

const db = require('../db');

class Opportunity {
  /** Construct from a raw database row (internal use). */
  constructor(row) {
    this.id              = row.id;
    this.title           = row.title;
    this.organization    = row.organization;
    this.location        = row.location || '';
    this.schedule        = row.schedule || '';
    this.date            = row.date || '';
    this.startTime       = row.start_time || row.startTime || '';
    this.endTime         = row.end_time || row.endTime || '';
    this.isRepeating     = Boolean(row.is_repeating ?? row.isRepeating);
    this.repeatFrequency = row.repeat_frequency || row.repeatFrequency || null;
    this.age             = row.age || '';
    this.accessibility   = row.accessibility || '';
    this.description     = row.description || '';
    this.requirements    = row.requirements || '';
    this.tag             = row.tag || '';
    this.tags            = typeof row.tags === 'string' ? JSON.parse(row.tags || '[]') : (row.tags || []);
    this.createdBy       = row.created_by || row.createdBy || null;
    this.createdAt       = row.created_at;
  }

  /** Safe JSON representation sent to the client. */
  toJSON() {
    return {
      id:              this.id,
      title:           this.title,
      organization:    this.organization,
      location:        this.location,
      schedule:        this.schedule,
      date:            this.date,
      startTime:       this.startTime,
      endTime:         this.endTime,
      isRepeating:     this.isRepeating,
      repeatFrequency: this.repeatFrequency,
      age:             this.age,
      accessibility:   this.accessibility,
      description:     this.description,
      requirements:    this.requirements,
      tag:             this.tag,
      tags:            this.tags,
      createdBy:       this.createdBy,
      createdAt:       this.createdAt,
    };
  }

  // --- Finders --------------------------------------------------------------

  static findAll() {
    const rows = db.prepare('SELECT * FROM opportunities ORDER BY id DESC').all();
    return rows.map((row) => new Opportunity(row));
  }

  static findById(id) {
    const row = db.prepare('SELECT * FROM opportunities WHERE id = ?').get(id);
    return row ? new Opportunity(row) : null;
  }

  static findByCreatedBy(userId) {
    const rows = db.prepare('SELECT * FROM opportunities WHERE created_by = ? ORDER BY id DESC').all(userId);
    return rows.map((row) => new Opportunity(row));
  }

  static findByOrganization(orgName) {
    const rows = db.prepare('SELECT * FROM opportunities WHERE LOWER(organization) = LOWER(?) ORDER BY id DESC').all(orgName);
    return rows.map((row) => new Opportunity(row));
  }

  // --- Create, Update, Delete ----------------------------------------------

  static create(data) {
    const {
      title,
      organization,
      location = '',
      schedule = '',
      date = '',
      startTime = '',
      endTime = '',
      isRepeating = false,
      repeatFrequency = null,
      age = '',
      accessibility = '',
      description = '',
      requirements = '',
      tag = '',
      tags = [],
      createdBy = null,
    } = data;

    const tagsJson = Array.isArray(tags) ? JSON.stringify(tags) : (typeof tags === 'string' ? tags : '[]');
    const primaryTag = tag || (Array.isArray(tags) && tags[0]) || '';

    const stmt = db.prepare(`
      INSERT INTO opportunities (
        title, organization, location, schedule, date, start_time, end_time,
        is_repeating, repeat_frequency, age, accessibility, description,
        requirements, tag, tags, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = stmt.run(
      title,
      organization,
      location,
      schedule,
      date,
      startTime,
      endTime,
      isRepeating ? 1 : 0,
      repeatFrequency,
      age,
      accessibility,
      description,
      requirements,
      primaryTag,
      tagsJson,
      createdBy
    );

    return Opportunity.findById(info.lastInsertRowid);
  }

  static update(id, data) {
    const existing = Opportunity.findById(id);
    if (!existing) return null;

    const title           = data.title !== undefined ? data.title : existing.title;
    const organization    = data.organization !== undefined ? data.organization : existing.organization;
    const location        = data.location !== undefined ? data.location : existing.location;
    const schedule        = data.schedule !== undefined ? data.schedule : existing.schedule;
    const date            = data.date !== undefined ? data.date : existing.date;
    const startTime       = data.startTime !== undefined ? data.startTime : existing.startTime;
    const endTime         = data.endTime !== undefined ? data.endTime : existing.endTime;
    const isRepeating     = data.isRepeating !== undefined ? (data.isRepeating ? 1 : 0) : (existing.isRepeating ? 1 : 0);
    const repeatFrequency = data.repeatFrequency !== undefined ? data.repeatFrequency : existing.repeatFrequency;
    const age             = data.age !== undefined ? data.age : existing.age;
    const accessibility   = data.accessibility !== undefined ? data.accessibility : existing.accessibility;
    const description     = data.description !== undefined ? data.description : existing.description;
    const requirements    = data.requirements !== undefined ? data.requirements : existing.requirements;
    const tags            = data.tags !== undefined ? data.tags : existing.tags;
    const tagsJson        = Array.isArray(tags) ? JSON.stringify(tags) : (typeof tags === 'string' ? tags : '[]');
    const tag             = data.tag !== undefined ? data.tag : (Array.isArray(tags) && tags[0]) || existing.tag;

    const stmt = db.prepare(`
      UPDATE opportunities SET
        title = ?,
        organization = ?,
        location = ?,
        schedule = ?,
        date = ?,
        start_time = ?,
        end_time = ?,
        is_repeating = ?,
        repeat_frequency = ?,
        age = ?,
        accessibility = ?,
        description = ?,
        requirements = ?,
        tag = ?,
        tags = ?
      WHERE id = ?
    `);

    stmt.run(
      title,
      organization,
      location,
      schedule,
      date,
      startTime,
      endTime,
      isRepeating,
      repeatFrequency,
      age,
      accessibility,
      description,
      requirements,
      tag,
      tagsJson,
      id
    );

    return Opportunity.findById(id);
  }

  static delete(id) {
    const stmt = db.prepare('DELETE FROM opportunities WHERE id = ?');
    const info = stmt.run(id);
    return info.changes > 0;
  }

  static deleteForOrganization(userId, organizationName) {
    if (organizationName) {
      return db.prepare(`
        DELETE FROM opportunities
        WHERE created_by = ? OR LOWER(organization) = LOWER(?)
      `).run(userId, organizationName).changes;
    }
    return db.prepare('DELETE FROM opportunities WHERE created_by = ?').run(userId).changes;
  }
}

module.exports = Opportunity;
