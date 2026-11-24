const express = require('express');
const User = require('../models/User');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const db = require('../db');
const { publishChange } = require('../changeFeed');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireAdmin);

router.get('/users', (_req, res) => res.json(User.findAll().map((user) => user.toJSON())));
router.put('/users/:id', (req, res) => {
  try {
    const user = User.findById(Number(req.params.id));
    if (!user || !['volunteer', 'organization'].includes(user.role)) return res.status(404).json({ error: 'Account not found' });
    const role = req.body.role;
    if (role !== undefined && (user.role !== 'volunteer' || !['volunteer', 'admin'].includes(role))) {
      return res.status(400).json({ error: 'Only volunteer accounts can be assigned or removed from the admin role' });
    }
    const updated = User.updateAccount(user.id, {
      email: req.body.email,
      profile: req.body.profile,
      role,
    });
    if (user.role === 'organization') publishChange();
    res.json(updated.toJSON());
  } catch (err) {
    res.status(400).json({ error: err.code === 'SQLITE_CONSTRAINT_UNIQUE' ? 'Email is already in use' : 'Could not update account' });
  }
});
router.delete('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const user = User.findById(id);
  if (!user || !['volunteer', 'organization'].includes(user.role)) {
    return res.status(404).json({ error: 'Account not found' });
  }

  const deleteAccount = db.transaction(() => {
    if (user.role === 'organization') {
      Opportunity.deleteForOrganization(id, user.profile?.orgName);
    } else if (user.role === 'volunteer') {
      Application.deleteForVolunteer(id);
    }
    return User.delete(id);
  });

  if (!deleteAccount()) return res.status(404).json({ error: 'Account not found' });
  if (user.role === 'organization') publishChange();
  res.json({ message: 'Account deleted' });
});
router.get('/opportunities', (_req, res) => res.json(Opportunity.findAll().map((item) => item.toJSON())));
module.exports = router;
