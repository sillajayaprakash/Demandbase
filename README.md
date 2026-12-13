# MarketPulse

An educational B2B Sales and Marketing Intelligence Platform inspired by Demandbase, built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

## Project Structure

```text
Demandbase/
├── client/          # React.js frontend (Vite)
├── server/          # Node.js + Express.js backend API
├── docs/            # Architecture, requirements, and implementation guides
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local instance or MongoDB Atlas connection string, used starting in Step 05)

## Environment Setup

1. Copy `server/.env.example` to `server/.env` and update values as needed.
2. Copy `client/.env.example` to `client/.env` and update values as needed.
3. Never commit `.env` files to Git.

## Running Locally

### Backend (`server/`)

```bash
cd server
npm install
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

### Frontend (`client/`)

```bash
cd client
npm install
npm run dev
```

Frontend dev server: `http://localhost:5173`

## Running Tests & Production Build

### Backend Tests
```bash
node --test server/tests/*.test.js
```

### Frontend Production Build
```bash
npm run build --prefix client
```

## API Overview

All private endpoints require `Authorization: Bearer <token>`.

- **Health**: `GET /api/health`
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/change-password`
- **Companies**: `GET /api/companies`, `GET /api/companies/:id`, `GET /api/companies/:id/intent`, `POST /api/companies`, `PUT /api/companies/:id`, `DELETE /api/companies/:id`
- **Contacts**: `GET /api/contacts`, `GET /api/contacts/:id`, `POST /api/contacts`, `PUT /api/contacts/:id`, `DELETE /api/contacts/:id`
- **Leads**: `GET /api/leads`, `GET /api/leads/:id`, `POST /api/leads`, `PUT /api/leads/:id`, `PATCH /api/leads/:id/status`, `DELETE /api/leads/:id`
- **Activities**: `POST /api/activities/track` (public), `GET /api/activities`, `GET /api/activities/:companyId`
- **Campaigns**: `GET /api/campaigns`, `GET /api/campaigns/:id`, `POST /api/campaigns`, `PUT /api/campaigns/:id`, `DELETE /api/campaigns/:id`, `POST /api/campaigns/audience-preview`, `POST /api/campaigns/:id/accounts`, `DELETE /api/campaigns/:id/accounts/:companyId`
- **Tasks**: `GET /api/tasks`, `GET /api/tasks/:id`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`
- **Notifications**: `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
- **Analytics**: `GET /api/analytics/dashboard`

## Deployment & Handover Notes

- Set production environment variables (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` on the backend; `VITE_API_URL` on the frontend).
- Never commit `.env` files or secrets.
- Deploy the Express API (e.g., Render/Railway) and the Vite React build (`client/dist`) to a static host (e.g., Vercel/Netlify), ensuring `CLIENT_URL` matches the deployed frontend origin.
