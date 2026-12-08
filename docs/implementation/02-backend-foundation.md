# Step 2 — Backend foundation

## Goal

Build a maintainable Express API foundation before adding business features.

## Files to create

| File | What it does | What it should do |
|---|---|---|
| `server/src/app.js` | Configures the Express application | Register security, parsing, CORS, logging, routes and error handling |
| `server/src/server.js` | Owns process startup | Load env, connect to MongoDB, create HTTP server and listen |
| `server/src/config/env.js` | Centralizes environment settings | Validate required variables and export typed/configured values |
| `server/src/config/db.js` | Manages MongoDB connection | Connect with Mongoose and fail clearly when connection cannot be established |
| `server/src/routes/index.js` | Combines API route modules | Mount feature routes under a versioned prefix such as /api/v1 |
| `server/src/routes/health.routes.js` | Exposes service health | Return API status and safe database readiness information |
| `server/src/middleware/not-found.js` | Handles unknown endpoints | Return a consistent 404 response |
| `server/src/middleware/error-handler.js` | Handles uncaught request errors | Return safe error messages and log diagnostic details server-side |
| `server/src/utils/ApiError.js` | Represents expected application errors | Carry HTTP status and safe message consistently |
| `server/src/utils/async-handler.js` | Wraps async route handlers | Forward rejected promises to Express error handling |

## Middleware order

1. Security headers (Helmet).
2. CORS allow-list for the frontend origin.
3. JSON and URL-encoded body parsing with sensible size limits.
4. Request logging.
5. API routes.
6. Not-found middleware.
7. Central error handler.

## Expected behaviour

- `GET /api/v1/health` returns a predictable JSON status.
- Unknown paths return HTTP 404.
- Invalid JSON and unexpected errors produce consistent error responses.
- The server does not expose stack traces or secrets to clients.
- CORS only permits configured origins.

## Completion checklist

- [ ] App configuration is separate from process startup.
- [ ] Database connection is isolated in config/db.js.
- [ ] Health endpoint works.
- [ ] 404 and error handling work.
- [ ] Environment variables are validated.
- [ ] Basic tests cover health and error responses.