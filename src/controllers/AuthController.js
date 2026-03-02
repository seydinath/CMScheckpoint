/**
 * Authentication Controller
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');
const { successResponse, errorResponse } = require('../utils/helpers');

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
  );

  return { accessToken, refreshToken };
};

class AuthController {
  static async register(req, res) {
    try {
      const { email, username, password, firstName, lastName } = req.body;

      // Check if user already exists
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(409).json(errorResponse('Email already registered'));
      }

      const existingUsername = await User.findByUsername(username);
      if (existingUsername) {
        return res.status(409).json(errorResponse('Username already taken'));
      }

      // Create user
      const user = await User.create({
        email,
        username,
        password,
        firstName,
        lastName
      });

      logger.info(`✓ User registered: ${email}`);

      const { accessToken, refreshToken } = generateTokens(user);

      res.status(201).json(successResponse(
        { user, accessToken, refreshToken },
        'User registered successfully'
      ));
    } catch (error) {
      logger.error(`Registration error: ${error.message}`);
      res.status(500).json(errorResponse('Registration failed'));
    }
  }

  static async login(req, res) {
    try {
      const { email, password } = req.body;

      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json(errorResponse('Invalid credentials'));
      }

      const isPasswordValid = await User.verifyPassword(password, user.password_hash);
      if (!isPasswordValid) {
        return res.status(401).json(errorResponse('Invalid credentials'));
      }

      // Update last login
      await User.updateLastLogin(user.id);

      const { accessToken, refreshToken } = generateTokens(user);

      logger.info(`✓ User logged in: ${email}`);

      res.json(successResponse(
        { user, accessToken, refreshToken },
        'Login successful'
      ));
    } catch (error) {
      logger.error(`Login error: ${error.message}`);
      res.status(500).json(errorResponse('Login failed'));
    }
  }

  static async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(401).json(errorResponse('Refresh token required'));
      }

      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return res.status(401).json(errorResponse('User not found'));
      }

      const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

      res.json(successResponse(
        { accessToken, refreshToken: newRefreshToken },
        'Token refreshed'
      ));
    } catch (error) {
      logger.error(`Refresh token error: ${error.message}`);
      res.status(401).json(errorResponse('Invalid refresh token'));
    }
  }

  static async getCurrentUser(req, res) {
    try {
      const user = await User.findById(req.user.id);
      
      if (!user) {
        return res.status(404).json(errorResponse('User not found'));
      }

      res.json(successResponse(user, 'User retrieved'));
    } catch (error) {
      logger.error(`Get current user error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve user'));
    }
  }

  static async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      const user = await User.findById(userId);
      const isPasswordValid = await User.verifyPassword(currentPassword, user.password_hash);

      if (!isPasswordValid) {
        return res.status(401).json(errorResponse('Current password is incorrect'));
      }

      await User.updatePassword(userId, newPassword);

      logger.info(`✓ Password changed for user: ${userId}`);

      res.json(successResponse(null, 'Password changed successfully'));
    } catch (error) {
      logger.error(`Change password error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to change password'));
    }
  }

  static async logout(req, res) {
    try {
      logger.info(`✓ User logged out: ${req.user.id}`);
      res.json(successResponse(null, 'Logged out successfully'));
    } catch (error) {
      logger.error(`Logout error: ${error.message}`);
      res.status(500).json(errorResponse('Logout failed'));
    }
  }
}

module.exports = AuthController;
