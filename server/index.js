// ---------------------------------------------------------------------------
// Express API server — entry point
// ---------------------------------------------------------------------------
// Start with:  node server/index.js   (or `npm run server`)
// Runs on port 3001 by default; Vite proxies /api/* here during dev.
// ---------------------------------------------------------------------------

const express = require('express');
const session = require('express-session');
const authRoutes = require('./routes/auth');
const opportunityRoutes = require('./routes/opportunities');
const adminRoutes = require('./routes/admin');
const applicationRoutes = require('./routes/applications');
const organizationRoutes = require('./routes/organizations');
const changeFeed = require('./changeFeed');

// Initialize database (creates tables & runs migrations on first run)
require('./db');
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 3001;

// ---- Middleware ------------------------------------------------------------
app.use(express.json({ limit: '3mb' }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,                       // set true behind HTTPS
      maxAge: 7 * 24 * 60 * 60 * 1000,    // 1 week
    },
  })
);

// ---- Routes ----------------------------------------------------------------
app.get('/api/changes', changeFeed.connect);
app.use('/api/auth', authRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/organizations', organizationRoutes);

// Ensure a default administrator exists on first startup. Existing accounts
// are left untouched so a changed password is not reset on every restart.
async function start() {
  if (!User.findByEmail('admin@uwguelph.org')) {
    await User.create({
      email: 'admin@uwguelph.org',
      password: 'admin123',
      role: 'admin',
    });
  }

  app.listen(PORT, () => {
    console.log(`API server running → http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to initialize server:', err);
  process.exit(1);
});
