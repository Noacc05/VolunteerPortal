const express = require('express');
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.get('/mine', requireAuth, (req, res) => {
  const user = User.findById(req.session.userId);
  if (!user || user.role !== 'volunteer') return res.status(403).json({ error: 'Volunteer access required' });
  res.json(Application.findForVolunteer(user.id));
});

router.put('/:id/status', requireAuth, (req, res) => {
  const application = Application.findById(Number(req.params.id));
  if (!application) return res.status(404).json({ error: 'Application not found' });
  const opportunity = Opportunity.findById(application.opportunityId);
  const user = User.findById(req.session.userId);
  const ownsOpportunity = user?.role === 'organization' && opportunity && (
    opportunity.createdBy === user.id ||
    (user.profile?.orgName && opportunity.organization.toLowerCase() === user.profile.orgName.toLowerCase())
  );
  if (!ownsOpportunity && user?.role !== 'admin') return res.status(403).json({ error: 'You cannot review this application' });
  if (!['approved', 'denied'].includes(req.body.status)) return res.status(400).json({ error: 'Status must be approved or denied' });
  res.json(Application.setStatus(application.id, req.body.status));
});

module.exports = router;
