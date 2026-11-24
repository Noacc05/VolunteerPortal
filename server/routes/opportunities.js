// ---------------------------------------------------------------------------
// /api/opportunities routes — list, create (post), update, delete, save, apply
// ---------------------------------------------------------------------------

const express = require('express');
const Opportunity = require('../models/Opportunity');
const User = require('../models/User');
const Application = require('../models/Application');
const { publishChange } = require('../changeFeed');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// ---- GET /api/opportunities — list all opportunities ----------------------
router.get('/', (req, res) => {
  try {
    const { mine } = req.query;
    if (mine && req.session.userId) {
      const user = User.findById(req.session.userId);
      const orgName = user?.profile?.orgName;
      let items = Opportunity.findByCreatedBy(req.session.userId);
      if (items.length === 0 && orgName) {
        items = Opportunity.findByOrganization(orgName);
      }
      return res.json(items.map((o) => o.toJSON()));
    }

    const items = Opportunity.findAll();
    res.json(items.map((o) => o.toJSON()));
  } catch (err) {
    console.error('Fetch opportunities error:', err);
    res.status(500).json({ error: 'Failed to fetch opportunities' });
  }
});

// ---- GET /api/opportunities/:id — single opportunity ----------------------
router.get('/:id', (req, res) => {
  try {
    const item = Opportunity.findById(Number(req.params.id));
    if (!item) return res.status(404).json({ error: 'Opportunity not found' });
    res.json(item.toJSON());
  } catch (err) {
    console.error('Fetch opportunity error:', err);
    res.status(500).json({ error: 'Failed to fetch opportunity' });
  }
});

// ---- GET /api/opportunities/:id/applications — applicants for an org post --
router.get('/:id/applications', requireAuth, (req, res) => {
  const item = Opportunity.findById(Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Opportunity not found' });
  const user = User.findById(req.session.userId);
  const ownsItem = user?.role === 'organization' && (
    item.createdBy === user.id ||
    (user.profile?.orgName && item.organization.toLowerCase() === user.profile.orgName.toLowerCase())
  );
  if (!ownsItem && user?.role !== 'admin') return res.status(403).json({ error: 'You cannot view applications for this opportunity' });
  res.json(Application.findForOpportunity(item.id));
});

// ---- POST /api/opportunities — post / create new opportunity --------------
router.post('/', requireAuth, (req, res) => {
  try {
    const user = User.findById(req.session.userId);
    if (!user || !['organization', 'admin'].includes(user.role)) return res.status(403).json({ error: 'Organization access required' });
    const {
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
      tags,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Opportunity title is required' });
    }

    // Default organization name to user's profile orgName if available
    const orgTitle =
      organization ||
      user?.profile?.orgName ||
      (user?.role === 'organization' ? 'Organization' : 'Community Partner');

    const created = Opportunity.create({
      title: title.trim(),
      organization: orgTitle,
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
      tags,
      createdBy: req.session.userId,
    });

    publishChange();
    res.status(201).json(created.toJSON());
  } catch (err) {
    console.error('Create opportunity error:', err);
    res.status(500).json({ error: 'Failed to create opportunity' });
  }
});

// ---- PUT /api/opportunities/:id — update existing opportunity -------------
router.put('/:id', requireAuth, (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = Opportunity.findById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }
    const actor = User.findById(req.session.userId);
    if (actor?.role !== 'admin' && existing.createdBy !== req.session.userId) return res.status(403).json({ error: 'You cannot edit this opportunity' });

    const updated = Opportunity.update(id, req.body);
    publishChange();
    res.json(updated.toJSON());
  } catch (err) {
    console.error('Update opportunity error:', err);
    res.status(500).json({ error: 'Failed to update opportunity' });
  }
});

// ---- DELETE /api/opportunities/:id — delete opportunity -------------------
router.delete('/:id', requireAuth, (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = Opportunity.findById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }
    const actor = User.findById(req.session.userId);
    if (actor?.role !== 'admin' && existing.createdBy !== req.session.userId) return res.status(403).json({ error: 'You cannot delete this opportunity' });

    Opportunity.delete(id);
    publishChange();
    res.json({ message: 'Opportunity deleted', id });
  } catch (err) {
    console.error('Delete opportunity error:', err);
    res.status(500).json({ error: 'Failed to delete opportunity' });
  }
});

// ---- POST /api/opportunities/:id/save — toggle save opportunity for user ---
router.post('/:id/save', requireAuth, (req, res) => {
  try {
    const opId = Number(req.params.id);
    const user = User.toggleSaved(req.session.userId, opId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ saved: user.saved });
  } catch (err) {
    console.error('Save opportunity error:', err);
    res.status(500).json({ error: 'Failed to update saved opportunities' });
  }
});

// ---- POST /api/opportunities/:id/apply — apply to opportunity -------------
router.post('/:id/apply', requireAuth, (req, res) => {
  try {
    const opId = Number(req.params.id);
    const actor = User.findById(req.session.userId);
    if (!actor || actor.role !== 'volunteer') return res.status(403).json({ error: 'Only volunteers can apply' });
    if (!Opportunity.findById(opId)) return res.status(404).json({ error: 'Opportunity not found' });
    const user = User.addApplied(req.session.userId, opId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    Application.submit(user.id, opId, req.body.applicationData || {});
    res.json({ applied: user.applied });
  } catch (err) {
    console.error('Apply opportunity error:', err);
    res.status(500).json({ error: 'Failed to update applied opportunities' });
  }
});

// ---- DELETE /api/opportunities/:id/apply — remove application -------------
router.delete('/:id/apply', requireAuth, (req, res) => {
  try {
    const opId = Number(req.params.id);
    Application.delete(req.session.userId, opId);
    const user = User.removeApplied(req.session.userId, opId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ applied: user.applied });
  } catch (err) {
    console.error('Delete application error:', err);
    res.status(500).json({ error: 'Failed to remove application' });
  }
});

module.exports = router;
