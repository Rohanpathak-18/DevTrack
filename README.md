# DevTrack

A personal learning workspace with a React/Vite frontend and modular Express/Mongoose backend.

## Features

- Multi-user signup/login with bcrypt and HTTP-only JWT cookies.
- Seeded shared technical library and private learning progress.
- Dashboard, learning list, roadmaps, planner, focus timer, notes, revisions, analytics, achievements, profile, preferences, JSON export.
- Responsive navigation and persistent light/dark theme. Private records are scoped to the authenticated user.
- Daily profile badges unlock after every planned task for a day is completed, or after more than 60 minutes of completed study sessions in one day.

## Setup

1. Install Node.js 20+ and run `npm install` at the repository root.
2. Copy `backend/.env.example` to `backend/.env`; configure MongoDB and a long random JWT secret.
3. Copy `frontend/.env.example` to `frontend/.env` if the API URL differs from its default.
4. Run `npm run seed -w backend` to populate the learning library.
5. Run `npm run dev` at the root. Visit http://localhost:5173.

## Environment

Backend: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV`. Frontend: `VITE_API_URL`.

## API

`/api/auth` signup/login/logout/me/profile/password. `/api/categories`, `/api/topics`, `/api/topics/:id` shared library. Authenticated `/api/progress`, `/api/roadmaps`, `/api/plans`, `/api/sessions`, `/api/notes`, `/api/revisions` CRUD. Authenticated `/api/dashboard`, `/api/analytics`, `/api/export`, and `/api/achievements` (badge catalog and personal unlock state).

Forgot-password email is unavailable until a mail provider is configured; signed-in password changes are supported. MongoDB is required for persistence.
