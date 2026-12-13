const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User } = require('../models');

let ioInstance = null;

function initSocket(httpServer) {
  let Server;
  try {
    ({ Server } = require('socket.io'));
  } catch {
    return null;
  }

  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.clientOrigin || '*',
      credentials: true,
    },
  });

  ioInstance.use(async (socket, next) => {
    try {
      const authHeader = socket.handshake.headers?.authorization || '';
      const token =
        socket.handshake.auth?.token ||
        (authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null);

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(decoded.sub).select('-passwordHash');
      if (!user || !user.active) {
        return next(new Error('Invalid or inactive user'));
      }

      socket.user = user;
      return next();
    } catch {
      return next(new Error('Invalid token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    if (socket.user?._id) {
      socket.join(`user:${socket.user._id}`);
    }
    socket.on('disconnect', () => {});
  });

  return ioInstance;
}

function emitToUser(userId, event, payload) {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
}

module.exports = {
  initSocket,
  emitToUser,
};
