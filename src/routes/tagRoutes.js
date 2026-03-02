/**
 * Tag Routes
 */

const express = require('express');
const router = express.Router();
const TagController = require('../controllers/TagController');
const authMiddleware = require('../middleware/auth');
const { authorize } = require('../middleware/authorization');
const { tagValidation, validate } = require('../middleware/validation');

// Public routes
router.get('/', TagController.getAll);
router.get('/popular', TagController.getPopular);
router.get('/:id', TagController.getById);
router.get('/slug/:slug', TagController.getBySlug);

// Protected routes - editors and admins only
router.post('/', authMiddleware, authorize(['editor', 'admin']), tagValidation.create, validate, TagController.create);
router.put('/:id', authMiddleware, authorize(['editor', 'admin']), validate, TagController.update);
router.delete('/:id', authMiddleware, authorize(['admin']), TagController.delete);

module.exports = router;
