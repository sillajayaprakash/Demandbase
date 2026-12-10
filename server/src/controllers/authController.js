const authService = require('../services/authService');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/response');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    if (!name || typeof name !== 'string' || !name.trim()) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Name is required');
    }
    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'A valid email address is required');
    }
    if (!password || typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`
      );
    }

    const result = await authService.registerUser({ name, email, password });
    return sendSuccess(res, 201, result, 'User registered successfully');
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'A valid email address is required');
    }
    if (!password || typeof password !== 'string') {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Password is required');
    }

    const result = await authService.loginUser({ email, password });
    return sendSuccess(res, 200, result, 'Login successful');
  } catch (err) {
    return next(err);
  }
}

function logout(_req, res) {
  // Stateless JWTs cannot be revoked server-side without a token blacklist/store.
  // Clients must discard the stored token upon receiving this response.
  return sendSuccess(
    res,
    200,
    null,
    'Logged out successfully. Remove the access token on the client.'
  );
}

function me(req, res) {
  return sendSuccess(res, 200, { user: authService.sanitizeUser(req.user) }, 'Current user retrieved');
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || typeof currentPassword !== 'string') {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Current password is required');
    }
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < MIN_PASSWORD_LENGTH) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        `New password must be at least ${MIN_PASSWORD_LENGTH} characters long`
      );
    }

    await authService.changePassword(req.user._id, { currentPassword, newPassword });
    return sendSuccess(res, 200, null, 'Password updated successfully');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  logout,
  me,
  changePassword,
};
