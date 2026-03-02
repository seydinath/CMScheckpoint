/**
 * Analytics Routes
 * Dashboard and reporting endpoints
 */

const express = require('express');
const router = express.Router();
const AnalyticsController = require('../controllers/AnalyticsController');
const authMiddleware = require('../middleware/auth');
const { authorize } = require('../middleware/authorization');

/**
 * @route GET /api/v1/analytics/articles/:id
 * @desc Get statistics for an article
 * @access Public
 */
router.get('/articles/:id', AnalyticsController.getArticleStats);

/**
 * @route GET /api/v1/analytics/trending
 * @desc Get trending articles
 * @access Public
 * @query {number} days=7 - Days to consider
 * @query {number} limit=10 - Limit results
 */
router.get('/trending', AnalyticsController.getTrendingArticles);

/**
 * @route GET /api/v1/analytics/categories/:id
 * @desc Get statistics for a category
 * @access Public
 */
router.get('/categories/:id', AnalyticsController.getCategoryStats);

/**
 * @route GET /api/v1/analytics/users/:id
 * @desc Get metrics for a user
 * @access Private
 */
router.get('/users/:id', authMiddleware, AnalyticsController.getUserMetrics);

/**
 * @route GET /api/v1/analytics/dashboard
 * @desc Get overall dashboard statistics
 * @access Admin
 */
router.get(
  '/dashboard',
  authMiddleware,
  authorize(['admin']),
  AnalyticsController.getDashboardStats
);

/**
 * @route GET /api/v1/analytics/most-commented
 * @desc Get most commented articles
 * @access Public
 * @query {number} limit=10 - Limit results
 */
router.get('/most-commented', AnalyticsController.getMostCommentedArticles);

/**
 * @route GET /api/v1/analytics/timeline
 * @desc Get time-based statistics
 * @access Admin
 * @query {string} period=day - Period (day, week, month, year)
 */
router.get(
  '/timeline',
  authMiddleware,
  authorize(['admin']),
  AnalyticsController.getTimeBasedStats
);

/**
 * @route GET /api/v1/analytics/engagement
 * @desc Get user engagement metrics
 * @access Admin
 */
router.get(
  '/engagement',
  authMiddleware,
  authorize(['admin']),
  AnalyticsController.getEngagementMetrics
);

/**
 * @route GET /api/v1/analytics/top-categories
 * @desc Get top categories by views
 * @access Public
 * @query {number} limit=10 - Limit results
 */
router.get('/top-categories', AnalyticsController.getTopCategories);

/**
 * @route GET /api/v1/analytics/top-tags
 * @desc Get top tags by usage
 * @access Public
 * @query {number} limit=20 - Limit results
 */
router.get('/top-tags', AnalyticsController.getTopTags);

/**
 * @route POST /api/v1/analytics/cache/clear
 * @desc Clear analytics cache
 * @access Admin
 */
router.post(
  '/cache/clear',
  authMiddleware,
  authorize(['admin']),
  AnalyticsController.clearAnalyticsCache
);

module.exports = router;
