/**
 * Article Routes
 */

const express = require('express');
const router = express.Router();
const ArticleController = require('../controllers/ArticleController');
const authMiddleware = require('../middleware/auth');
const { authorize } = require('../middleware/authorization');
const { articleValidation, paginationValidation, validate } = require('../middleware/validation');

// Public routes
router.get('/', paginationValidation, validate, ArticleController.getAll);
router.get('/slug/:slug', ArticleController.getBySlug);
router.get('/:id', ArticleController.getById);

// Protected routes - require authentication
router.post('/', authMiddleware, authorize(['author', 'editor', 'admin']), articleValidation.create, validate, ArticleController.create);
router.put('/:id', authMiddleware, articleValidation.update, validate, ArticleController.update);
router.delete('/:id', authMiddleware, ArticleController.delete);

// Publish article
router.patch('/:id/publish', authMiddleware, authorize(['editor', 'admin']), ArticleController.publish);

// Get user articles
router.get('/me/articles', authMiddleware, paginationValidation, validate, ArticleController.getUserArticles);

module.exports = router;
