const dotenv = require('dotenv');

dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

if (Number.isNaN(env.port) || env.port <= 0) {
  throw new Error('Invalid PORT environment variable');
}

module.exports = env;
