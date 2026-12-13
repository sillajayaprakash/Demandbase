const env = require('./config/env');
const app = require('./app');
const { initSocket } = require('./services/socketService');

const server = app.listen(env.port, () => {
  console.log(`MarketPulse API listening on port ${env.port} (${env.nodeEnv})`);
});

initSocket(server);

function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
