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

// Initialize database (creates tables & runs migrations on first run)
require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

// ---- Middleware ------------------------------------------------------------
app.use(express.json());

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
app.use('/api/auth', authRoutes);
app.use('/api/opportunities', opportunityRoutes);

// ---- Start -----------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`API server running → http://localhost:${PORT}`);
});
