# Step 1 — Project setup

## Goal

Create the repository structure, install the tools, configure local development, and prove that React, Express and MongoDB can run together.

## Files and folders to create

| File | What it does | What it should do |
|---|---|---|
| `package.json` (root) | Defines shared scripts and workspace commands | Run client and server development commands consistently |
| `.gitignore` | Excludes generated and secret files | Ignore node_modules, build output, logs and all real .env files |
| `.editorconfig` | Keeps editor formatting consistent | Set common indentation and line-ending rules |
| `README.md` | Explains how to start the project | Document prerequisites, install steps and run commands |
| `server/package.json` | Defines backend dependencies and scripts | Provide dev, start and test scripts |
| `server/.env.example` | Documents required backend settings | List placeholder values for PORT, MONGODB_URI, JWT_SECRET and CLIENT_URL |
| `server/src/server.js` | Starts the HTTP server | Load configuration, connect to MongoDB, then listen on the configured port |
| `client/package.json` | Defines frontend dependencies and scripts | Provide Vite development and production build commands |
| `client/index.html` | React app HTML entry point | Provide the root element and page metadata |
| `client/src/main.jsx` | Mounts the React application | Render the root App component and global styles |
| `client/src/App.jsx` | Initial application shell | Render a simple health/status landing screen initially |
| `demo-website/` | Separate sample business website | Later send tracked visitor events to the backend |

## Suggested initial commands

```bash
mkdir MarketPulse
cd MarketPulse
mkdir server client demo-website
cd server
npm init -y
```

Initialize the React client with Vite from the repository root:

```bash
npm create vite@latest client -- --template react
```

Install backend packages in the server folder: express, mongoose, dotenv, cors, helmet and morgan. Add nodemon as a development dependency. Install frontend packages as needed in later steps.

## Expected behaviour

- The server starts without crashing.
- The client loads in a browser.
- The server can connect to a local MongoDB instance.
- Configuration is read from environment variables.
- A health endpoint can be added in Step 2.

## Completion checklist

- [ ] Root, client, server and demo-website folders exist.
- [ ] Dependencies install successfully.
- [ ] `.env.example` exists; real secrets are not committed.
- [ ] Client development server starts.
- [ ] Backend process starts and reports database connection status.
- [ ] Setup instructions work on a clean machine.

Do not build CRM features in this step.