# Step 02 — Repository and MERN setup

## What this step is
The initial technical setup for the frontend and backend.

## What it does
It creates a repeatable development environment so the team can run React and Express locally, install dependencies and share consistent commands.

## What it should do
- Keep frontend and backend code in separate folders.
- Start the React development server.
- Start the Node/Express server.
- Load configuration from environment variables.
- Provide safe example environment files.
- Ignore dependencies, build output and secrets in Git.

## Suggested structure
```text
MarketPulse/
  frontend/
  backend/
  docs/
  .gitignore
  README.md
```

## Implementation order
1. Confirm the default branch and create a feature branch for setup.
2. Create the React app inside `frontend/`.
3. Initialize Node project inside `backend/`.
4. Install Express and the minimum required development dependencies.
5. Add root documentation describing prerequisites and startup commands.
6. Add `.gitignore` entries for `node_modules/`, build folders, logs and real `.env` files.
7. Add `backend/.env.example` with placeholder variable names only.
8. Add a basic backend health endpoint such as `GET /api/health`.
9. Verify both applications start independently.

## Suggested files
- `frontend/package.json` and frontend source entry files
- `backend/package.json`
- `backend/src/app.js`
- `backend/src/server.js`
- `backend/.env.example`
- `.gitignore`
- `README.md`

## Expected behaviour
Opening the frontend development URL should show a simple starter page. Calling the health endpoint should return a small JSON response confirming the API process is running. The health endpoint must not reveal credentials or internal configuration.

## Acceptance checks
- [ ] Frontend installs and starts.
- [ ] Backend installs and starts.
- [ ] Health endpoint returns success.
- [ ] Environment variables are read from local configuration.
- [ ] Real secrets are not committed.
- [ ] README explains prerequisites and both startup commands.

## Next step
Build the shared React navigation and page structure in Step 03.
