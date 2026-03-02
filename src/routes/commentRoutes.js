/**
 * Comment Routes
 */

const express = require('express');
const router = express.Router();
const CommentController = require('../controllers/CommentController');
const authMiddleware = require('../middleware/auth');
const { authorize } = require('../middleware/authorization');
const { commentValidation, paginationValidation, validate } = require('../middleware/validation');

// Public routes
router.get('/article/:articleId', paginationValidation, validate, CommentController.getByArticle);
router.get('/:id', CommentController.getById);

// Create comment (public, but preferred authenticated)
router.post('/', commentValidation.create, validate, CommentController.create);

// Protected routes
router.put('/:id', authMiddleware, validate, CommentController.update);
router.delete('/:id', authMiddleware, CommentController.delete);

// Admin routes
router.patch('/:id/status', authMiddleware, authorize(['admin']), CommentController.updateStatus);
router.patch('/:id/pin', authMiddleware, authorize(['admin']), CommentController.togglePin);
router.get('/admin/pending', authMiddleware, authorize(['admin']), CommentController.getPending);

module.exports = router;
