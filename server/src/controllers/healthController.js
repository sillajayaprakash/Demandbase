const { sendSuccess } = require('../utils/response');

function getHealth(req, res) {
  return sendSuccess(
    res,
    200,
    {
      status: 'ok',
      service: 'marketpulse-api',
      timestamp: new Date().toISOString(),
    },
    'API is healthy'
  );
}

module.exports = { getHealth };
