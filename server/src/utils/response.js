function sendSuccess(res, statusCode = 200, data = null, message = 'OK') {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

module.exports = { sendSuccess };
