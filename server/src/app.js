const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'marketpulse-api',
    timestamp: new Date().toISOString()
  });
});

module.exports = app;
