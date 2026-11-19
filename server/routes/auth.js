// ---------------------------------------------------------------------------
// /api/auth routes — signup, login, logout, get/update current user
// ---------------------------------------------------------------------------

const express = require('express');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// ---- POST /api/auth/signup ------------------------------------------------
router.post('/signup', async (req, res) => {
  try {
    const { email, password, role, profile } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ error: 'Email, password, and role are required' });
    }
    if (!['volunteer', 'organization'].includes(role)) {
      return res.status(400).json({ error: 'Role must be "volunteer" or "organization"' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    if (User.findByEmail(email)) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const user = await User.create({ email, password, role, profile });
    req.session.userId = user.id;
    res.status(201).json(user.toJSON());
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ---- POST /api/auth/login -------------------------------------------------
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.authenticate(email, password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    req.session.userId = user.id;
    res.json(user.toJSON());
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ---- POST /api/auth/logout ------------------------------------------------
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: 'Could not log out' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

// ---- GET /api/auth/me — current user --------------------------------------
router.get('/me', requireAuth, (req, res) => {
  const user = User.findById(req.session.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user.toJSON());
});

// ---- PUT /api/auth/me — update profile ------------------------------------
router.put('/me', requireAuth, (req, res) => {
  const { profile } = req.body;
  if (!profile || typeof profile !== 'object') {
    return res.status(400).json({ error: 'Profile object is required' });
  }
  const user = User.updateProfile(req.session.userId, profile);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user.toJSON());
});

module.exports = router;
