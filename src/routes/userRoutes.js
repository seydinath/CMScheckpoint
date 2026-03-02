/**
 * User Routes
 */

const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const authMiddleware = require('../middleware/auth');
const { authorize } = require('../middleware/authorization');
const { userValidation, paginationValidation, validate } = require('../middleware/validation');

// Protected routes
router.get('/me', authMiddleware, UserController.getProfile);
router.put('/me', authMiddleware, userValidation.updateProfile, validate, UserController.updateProfile);

// Admin routes
router.get('/', authMiddleware, authorize(['admin']), paginationValidation, validate, UserController.getAll);
router.get('/:id', authMiddleware, authorize(['admin']), UserController.getById);
router.patch('/:id/role', authMiddleware, authorize(['admin']), UserController.updateRole);
router.patch('/:id/status', authMiddleware, authorize(['admin']), UserController.updateStatus);
router.delete('/:id', authMiddleware, authorize(['admin']), UserController.delete);

module.exports = router;
