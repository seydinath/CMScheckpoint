/**
 * Authorization Middleware
 * Role-based access control
 */

const { pool } = require('../config/database');
const logger = require('../utils/logger');

const authorize = (requiredRoles = []) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      // Get user role
      const userRole = req.user.role;

      if (requiredRoles.length === 0) {
        return next();
      }

      if (!requiredRoles.includes(userRole)) {
        logger.warn(`Authorization denied for user ${req.user.id} with role ${userRole}`);
        return res.status(403).json({
          success: false,
          message: 'Insufficient permissions'
        });
      }

      next();
    } catch (error) {
      logger.error(`Authorization error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: 'Authorization check failed'
      });
    }
  };
};

// Check if user owns the resource
const ownershipCheck = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const resourceOwnerId = req.body.authorId || req.query.authorId || req.params.authorId;

    if (userId !== resourceOwnerId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You do not own this resource'
      });
    }

    next();
  } catch (error) {
    logger.error(`Ownership check error: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Ownership check failed'
    });
  }
};

module.exports = {
  authorize,
  ownershipCheck
};
