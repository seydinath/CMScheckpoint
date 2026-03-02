/**
 * Authentication Routes
 */

const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const authMiddleware = require('../middleware/auth');
const { userValidation, validate } = require('../middleware/validation');

// Public routes
router.post('/register', userValidation.register, validate, AuthController.register);
router.post('/login', userValidation.login, validate, AuthController.login);
router.post('/refresh-token', AuthController.refreshToken);

// Protected routes
router.get('/me', authMiddleware, AuthController.getCurrentUser);
router.post('/change-password', authMiddleware, AuthController.changePassword);
router.post('/logout', authMiddleware, AuthController.logout);

module.exports = router;
