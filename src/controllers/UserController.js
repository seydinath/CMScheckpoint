/**
 * User Controller
 */

const User = require('../models/User');
const logger = require('../utils/logger');
const { successResponse, errorResponse, paginate, getPaginationMeta } = require('../utils/helpers');

class UserController {
  static async getProfile(req, res) {
    try {
      const userId = req.user.id;

      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json(errorResponse('User not found'));
      }

      res.json(successResponse(user, 'User profile retrieved'));
    } catch (error) {
      logger.error(`Get profile error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve profile'));
    }
  }

  static async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const { firstName, lastName, phone, bio, avatarUrl } = req.body;

      const user = await User.updateProfile(userId, {
        firstName,
        lastName,
        phone,
        bio,
        avatarUrl
      });

      if (!user) {
        return res.status(404).json(errorResponse('User not found'));
      }

      logger.info(`✓ User profile updated: ${userId}`);

      res.json(successResponse(user, 'Profile updated successfully'));
    } catch (error) {
      logger.error(`Update profile error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to update profile'));
    }
  }

  static async getAll(req, res) {
    try {
      const { page = 1, limit = 10, role, status } = req.query;

      const { page: pageNum, limit: pageLimit, offset } = paginate(page, limit);

      const { users, total } = await User.getAllUsers({ role, status }, pageLimit, offset);
      const pagination = getPaginationMeta(total, pageNum, pageLimit);

      res.json(successResponse(
        { users, pagination },
        'Users retrieved'
      ));
    } catch (error) {
      logger.error(`Get users error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve users'));
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;

      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json(errorResponse('User not found'));
      }

      res.json(successResponse(user, 'User retrieved'));
    } catch (error) {
      logger.error(`Get user error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve user'));
    }
  }

  static async updateRole(req, res) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      const validRoles = ['admin', 'editor', 'author', 'subscriber'];
      if (!validRoles.includes(role)) {
        return res.status(400).json(errorResponse('Invalid role'));
      }

      const user = await User.updateRole(id, role);

      if (!user) {
        return res.status(404).json(errorResponse('User not found'));
      }

      logger.info(`✓ User role updated: ${id}`);

      res.json(successResponse(user, 'User role updated'));
    } catch (error) {
      logger.error(`Update user role error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to update user role'));
    }
  }

  static async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const validStatuses = ['active', 'inactive', 'banned'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json(errorResponse('Invalid status'));
      }

      const user = await User.updateStatus(id, status);

      if (!user) {
        return res.status(404).json(errorResponse('User not found'));
      }

      logger.info(`✓ User status updated: ${id}`);

      res.json(successResponse(user, 'User status updated'));
    } catch (error) {
      logger.error(`Update user status error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to update user status'));
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;

      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json(errorResponse('User not found'));
      }

      await User.softDelete(id);

      logger.info(`✓ User deleted: ${id}`);

      res.json(successResponse(null, 'User deleted successfully'));
    } catch (error) {
      logger.error(`Delete user error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to delete user'));
    }
  }
}

module.exports = UserController;
