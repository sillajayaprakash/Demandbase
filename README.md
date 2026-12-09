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
