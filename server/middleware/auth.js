// ---------------------------------------------------------------------------
// Auth middleware — attaches to any route that requires a logged-in user
// ---------------------------------------------------------------------------

function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  next();
}

function requireAdmin(req, res, next) {
  const User = require('../models/User');
  const user = req.session?.userId && User.findById(req.session.userId);
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  if (user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
}

module.exports = { requireAuth, requireAdmin };
