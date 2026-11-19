# Volunteer Opportunities Platform

A web app for connecting volunteers with organizations and their opportunities. The project uses a Vite frontend, an Express API, and a local SQLite database.

## Features

- Browse and filter volunteer opportunities and view opportunity details.
- Create volunteer or organization accounts and manage profiles.
- Organizations can post and manage opportunities and review applicants.
- Volunteers can save opportunities, apply, and track their applications.
- Administrators can manage user accounts and review opportunities.
- Session-based login with bcrypt password hashing.

## Requirements

- Node.js 20.19+ or 22.12+ (required by Vite 8).
- npm.

## Install and run

From the repository root:

```sh
npm install
```

Start the API and frontend in separate terminals:

```sh
npm run server
```

```sh
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`). Vite proxies `/api` requests to the Express server on port 3001. The server creates `data/app.db` and its schema automatically on startup; the `data/` directory is local application data and should be backed up if needed.

Set `PORT` to change the API port. Set `SESSION_SECRET` to a long, random value for any shared or hosted deployment. The Vite development proxy currently targets port 3001.

## Default administrator

The server creates this account on first startup if it does not already exist:

| Email | Password |
| --- | --- |
| `admin@uwguelph.org` | `admin123` |

Change this password before exposing a deployment to other people. The startup initializer does not reset the password when the account already exists.

## Build and tests

Create a production frontend build with:

```sh
npm run build
```

There is currently no automated test suite configured. `npm test` is a placeholder that exits with an error. For a basic manual check, run both services, create volunteer and organization accounts, sign in as each, and exercise opportunity browsing, posting, applying, and admin account management.

## Hosting ideas

For a future hosted deployment, the frontend can be served as static assets by a platform such as Cloudflare Pages, Netlify, or Vercel, while the Express API runs on a Node-capable service such as Render, Railway, Fly.io, or a university-managed server. Configure the frontend/API routing so `/api` reaches the backend, and use HTTPS, a strong `SESSION_SECRET`, and persistent storage for the SQLite database. SQLite requires a durable disk and a single-writer deployment model; for multiple API instances or higher traffic, consider migrating to a managed database such as PostgreSQL. These are potential options and have not been configured for this project.

## Project structure

- `src/` — browser application, pages, components, and styles.
- `server/` — Express API, authentication, database, and models.
- `data/app.db` — SQLite database created at runtime (not committed).
