/**
 * Category Routes
 */

const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/CategoryController');
const authMiddleware = require('../middleware/auth');
const { authorize } = require('../middleware/authorization');
const { categoryValidation, validate } = require('../middleware/validation');

// Public routes
router.get('/', CategoryController.getAll);
router.get('/tree', CategoryController.getTree);
router.get('/:id', CategoryController.getById);
router.get('/slug/:slug', CategoryController.getBySlug);

// Protected routes - admin only
router.post('/', authMiddleware, authorize(['admin']), categoryValidation.create, validate, CategoryController.create);
router.put('/:id', authMiddleware, authorize(['admin']), validate, CategoryController.update);
router.delete('/:id', authMiddleware, authorize(['admin']), CategoryController.delete);

module.exports = router;
