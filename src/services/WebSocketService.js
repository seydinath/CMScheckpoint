/**
 * WebSocket Service
 * Real-time features using Socket.IO
 */

const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

let io = null;
const connectedUsers = new Map();
const userSockets = new Map();

class WebSocketService {
  /**
   * Initialize Socket.IO
   * @param {http.Server} server - HTTP server instance
   * @param {Object} options - Socket.IO options
   * @returns {Object} Socket.IO instance
   */
  static initialize(server, options = {}) {
    io = socketIO(server, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true
      },
      ...options
    });

    // Middleware for authentication
    io.use((socket, next) => {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication required'));
      }

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decoded.id;
        socket.userRole = decoded.role;
        next();
      } catch (error) {
        next(new Error('Invalid token'));
      }
    });

    // Connection handler
    io.on('connection', (socket) => {
      logger.info(`✓ User connected: ${socket.userId} (${socket.id})`);

      connectedUsers.set(socket.userId, {
        socketId: socket.id,
        role: socket.userRole,
        connectedAt: new Date()
      });

      // Store socket for user
      if (!userSockets.has(socket.userId)) {
        userSockets.set(socket.userId, []);
      }
      userSockets.get(socket.userId).push(socket.id);

      // Broadcast user online status
      io.emit('user:online', {
        userId: socket.userId,
        count: connectedUsers.size
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        logger.info(`✓ User disconnected: ${socket.userId}`);
        connectedUsers.delete(socket.userId);
        userSockets.delete(socket.userId);

        io.emit('user:offline', {
          userId: socket.userId,
          count: connectedUsers.size
        });
      });

      // Subscribe to article updates
      socket.on('subscribe:article', (articleId) => {
        socket.join(`article:${articleId}`);
        logger.debug(`User ${socket.userId} subscribed to article ${articleId}`);
      });

      // Unsubscribe from article
      socket.on('unsubscribe:article', (articleId) => {
        socket.leave(`article:${articleId}`);
        logger.debug(`User ${socket.userId} unsubscribed to article ${articleId}`);
      });

      // Subscribe to category updates
      socket.on('subscribe:category', (categoryId) => {
        socket.join(`category:${categoryId}`);
        logger.debug(`User ${socket.userId} subscribed to category ${categoryId}`);
      });

      // Real-time notifications
      socket.on('notification:read', (notificationId) => {
        // Handle notification read status
        socket.broadcast.emit('notification:update', {
          notificationId,
          status: 'read'
        });
      });
    });

      logger.info('[OK] WebSocket server initialized');
    return io;
  }

  /**
   * Broadcast article publication
   * @param {Object} article - Article data
   */
  static broadcastArticlePublished(article) {
    if (!io) return;

    io.to(`category:${article.category_id}`).emit('article:published', {
      id: article.id,
      title: article.title,
      slug: article.slug,
      author_id: article.author_id,
      published_at: article.published_at
    });

    logger.debug(`Article published broadcast: ${article.id}`);
  }

  /**
   * Broadcast article update
   * @param {number} articleId - Article ID
   * @param {Object} changes - Changed fields
   */
  static broadcastArticleUpdated(articleId, changes) {
    if (!io) return;

    io.to(`article:${articleId}`).emit('article:updated', {
      id: articleId,
      ...changes,
      updatedAt: new Date()
    });

    logger.debug(`Article updated broadcast: ${articleId}`);
  }

  /**
   * Broadcast new comment
   * @param {number} articleId - Article ID
   * @param {Object} comment - Comment data
   */
  static broadcastCommentAdded(articleId, comment) {
    if (!io) return;

    io.to(`article:${articleId}`).emit('comment:added', {
      id: comment.id,
      content: comment.content,
      author: comment.author,
      created_at: comment.created_at,
      rating: comment.rating
    });

    logger.debug(`Comment broadcast: ${articleId}`);
  }

  /**
   * Notify specific user
   * @param {number} userId - Target user ID
   * @param {string} event - Event name
   * @param {Object} data - Event data
   */
  static notifyUser(userId, event, data) {
    if (!io) return;

    const sockets = userSockets.get(userId);
    if (sockets && sockets.length > 0) {
      sockets.forEach((socketId) => {
        io.to(socketId).emit(event, data);
      });
      logger.debug(`Notification sent to user ${userId}: ${event}`);
    }
  }

  /**
   * Notify multiple users
   * @param {Array} userIds - Array of user IDs
   * @param {string} event - Event name
   * @param {Object} data - Event data
   */
  static notifyUsers(userIds, event, data) {
    userIds.forEach((userId) => {
      this.notifyUser(userId, event, data);
    });
  }

  /**
   * Broadcast to role
   * @param {string} role - User role
   * @param {string} event - Event name
   * @param {Object} data - Event data
   */
  static broadcastToRole(role, event, data) {
    if (!io) return;

    connectedUsers.forEach((user, userId) => {
      if (user.role === role) {
        this.notifyUser(userId, event, data);
      }
    });
  }

  /**
   * Get online users
   * @returns {Array}
   */
  static getOnlineUsers() {
    const users = [];
    connectedUsers.forEach((user, userId) => {
      users.push({
        userId,
        role: user.role,
        connectedAt: user.connectedAt
      });
    });
    return users;
  }

  /**
   * Get online users count
   * @returns {number}
   */
  static getOnlineUsersCount() {
    return connectedUsers.size;
  }

  /**
   * Check if user is online
   * @param {number} userId - User ID
   * @returns {boolean}
   */
  static isUserOnline(userId) {
    return connectedUsers.has(userId);
  }

  /**
   * Get Socket.IO instance
   * @returns {Object} Socket.IO instance or null
   */
  static getInstance() {
    return io;
  }
}

module.exports = WebSocketService;
