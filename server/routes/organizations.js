const express = require('express');
const User = require('../models/User');
const Opportunity = require('../models/Opportunity');

const router = express.Router();

// Public directory data only: never expose account email or authentication data.
router.get('/', (_req, res) => {
  const opportunities = Opportunity.findAll();
  const organizations = User.findAll()
    .filter((user) => user.role === 'organization')
    .map((user) => {
      const name = user.profile?.orgName || 'Organization';
      const activeOpportunityCount = opportunities.filter((item) =>
        (item.createdBy && item.createdBy === user.id) ||
        (item.organization && item.organization.toLowerCase() === name.toLowerCase())
      ).length;
      return {
        id: user.id,
        name,
        mission: user.profile?.mission || '',
        logo: user.profile?.avatar || '',
        activeOpportunityCount,
      };
    });
  res.json(organizations);
});

module.exports = router;
