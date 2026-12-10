const { User } = require('../models');
const authService = require('../services/authService');
const ApiError = require('../utils/ApiError');

async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required'));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required'));
    }

    let decoded;
    try {
      decoded = authService.verifyToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new ApiError(401, 'TOKEN_EXPIRED', 'Authentication token has expired'));
      }
      if (err.name === 'JsonWebTokenError') {
        return next(new ApiError(401, 'INVALID_TOKEN', 'Invalid authentication token'));
      }
      return next(err);
    }

    const user = await User.findById(decoded.sub).select('-passwordHash');
    if (!user || !user.active) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'User account is inactive or no longer exists'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'FORBIDDEN', 'You do not have permission to perform this action'));
    }

    return next();
  };
}

module.exports = {
  authenticate,
  authorize,
};
