const db = require('../db');

class Application {
  static submit(volunteerId, opportunityId, applicationData) {
    db.prepare(`
      INSERT INTO applications (volunteer_id, opportunity_id, application_data, status, updated_at)
      VALUES (?, ?, ?, 'submitted', datetime('now'))
      ON CONFLICT(volunteer_id, opportunity_id) DO UPDATE SET
        application_data = excluded.application_data,
        status = 'submitted',
        updated_at = datetime('now')
    `).run(volunteerId, opportunityId, JSON.stringify(applicationData || {}));
    return Application.findByVolunteerAndOpportunity(volunteerId, opportunityId);
  }

  static findByVolunteerAndOpportunity(volunteerId, opportunityId) {
    const row = db.prepare('SELECT * FROM applications WHERE volunteer_id = ? AND opportunity_id = ?')
      .get(volunteerId, opportunityId);
    return row ? Application.toJSON(row) : null;
  }

  static findById(id) {
    const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(id);
    return row ? Application.toJSON(row) : null;
  }

  static findForOpportunity(opportunityId) {
    return db.prepare(`
      SELECT a.*, u.email, u.profile
      FROM applications a JOIN users u ON u.id = a.volunteer_id
      WHERE a.opportunity_id = ? ORDER BY a.created_at DESC, a.id DESC
    `).all(opportunityId).map((row) => ({
      ...Application.toJSON(row),
      email: row.email,
      profile: JSON.parse(row.profile || '{}'),
    }));
  }

  static findForVolunteer(volunteerId) {
    return db.prepare(`
      SELECT a.*, o.title, o.organization, o.location
      FROM applications a JOIN opportunities o ON o.id = a.opportunity_id
      WHERE a.volunteer_id = ? ORDER BY a.created_at DESC, a.id DESC
    `).all(volunteerId).map((row) => ({
      ...Application.toJSON(row),
      opportunity: { id: row.opportunity_id, title: row.title, organization: row.organization, location: row.location },
    }));
  }

  static setStatus(id, status) {
    db.prepare("UPDATE applications SET status = ?, updated_at = datetime('now') WHERE id = ?")
      .run(status, id);
    return Application.findById(id);
  }

  static delete(volunteerId, opportunityId) {
    return db.prepare('DELETE FROM applications WHERE volunteer_id = ? AND opportunity_id = ?')
      .run(volunteerId, opportunityId).changes > 0;
  }

  static deleteForVolunteer(volunteerId) {
    return db.prepare('DELETE FROM applications WHERE volunteer_id = ?').run(volunteerId).changes;
  }

  static toJSON(row) {
    return {
      id: row.id,
      volunteerId: row.volunteer_id,
      opportunityId: row.opportunity_id,
      applicationData: JSON.parse(row.application_data || '{}'),
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

module.exports = Application;
