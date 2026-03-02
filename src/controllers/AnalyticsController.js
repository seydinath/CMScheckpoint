/**
 * Analytics Controller
 * Dashboard and reporting endpoints
 */

const AnalyticsService = require('../services/AnalyticsService');
const db = require('../config/database');
const logger = require('../utils/logger');

class AnalyticsController {
  /**
   * Get article statistics
   * GET /api/v1/analytics/articles/:id
   */
  static async getArticleStats(req, res) {
    try {
      const { id } = req.params;

      const stats = await AnalyticsService.getArticleStats(id);

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error(`Get article stats error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get trending articles
   * GET /api/v1/analytics/trending?days=7&limit=10
   */
  static async getTrendingArticles(req, res) {
    try {
      const { days = 7, limit = 10 } = req.query;

      const articles = await AnalyticsService.getTrendingArticles(
        parseInt(days),
        parseInt(limit)
      );

      res.json({
        success: true,
        data: articles
      });
    } catch (error) {
      logger.error(`Get trending articles error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get category statistics
   * GET /api/v1/analytics/categories/:id
   */
  static async getCategoryStats(req, res) {
    try {
      const { id } = req.params;

      const stats = await AnalyticsService.getCategoryStats(id);

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error(`Get category stats error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get user metrics
   * GET /api/v1/analytics/users/:id
   */
  static async getUserMetrics(req, res) {
    try {
      const { id } = req.params;

      const metrics = await AnalyticsService.getUserMetrics(id);

      res.json({
        success: true,
        data: metrics
      });
    } catch (error) {
      logger.error(`Get user metrics error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get dashboard statistics
   * GET /api/v1/analytics/dashboard
   * ROLE: admin
   */
  static async getDashboardStats(req, res) {
    try {
      const stats = await AnalyticsService.getDashboardStats();

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error(`Get dashboard stats error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get most commented articles
   * GET /api/v1/analytics/most-commented?limit=10
   */
  static async getMostCommentedArticles(req, res) {
    try {
      const { limit = 10 } = req.query;

      const articles = await AnalyticsService.getMostCommentedArticles(
        parseInt(limit)
      );

      res.json({
        success: true,
        data: articles
      });
    } catch (error) {
      logger.error(`Get most commented error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get time-based statistics
   * GET /api/v1/analytics/timeline?period=day
   * period: day, week, month, year
   */
  static async getTimeBasedStats(req, res) {
    try {
      const { period = 'day' } = req.query;

      if (!['day', 'week', 'month', 'year'].includes(period)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid period. Use: day, week, month, year'
        });
      }

      const stats = await AnalyticsService.getTimeBasedStats(period);

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error(`Get timeline stats error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get user engagement over time
   * GET /api/v1/analytics/engagement
   */
  static async getEngagementMetrics(req, res) {
    try {
      const result = await db.query(
        `SELECT 
          DATE(created_at) as date,
          COUNT(DISTINCT user_id) as users,
          COUNT(*) as events
         FROM analytics
         WHERE created_at > NOW() - INTERVAL '30 days'
         GROUP BY DATE(created_at)
         ORDER BY date DESC`
      );

      res.json({
        success: true,
        data: result.rows
      });
    } catch (error) {
      logger.error(`Get engagement metrics error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get top categories
   * GET /api/v1/analytics/top-categories?limit=10
   */
  static async getTopCategories(req, res) {
    try {
      const { limit = 10 } = req.query;

      const result = await db.query(
        `SELECT 
          c.id,
          c.name,
          c.slug,
          COUNT(DISTINCT a.id) as article_count,
          SUM(a.view_count) as total_views
         FROM categories c
         LEFT JOIN articles a ON c.id = a.category_id AND a.status = 'published' AND a.deleted_at IS NULL
         WHERE c.deleted_at IS NULL
         GROUP BY c.id, c.name, c.slug
         ORDER BY total_views DESC, article_count DESC
         LIMIT $1`,
        [parseInt(limit)]
      );

      res.json({
        success: true,
        data: result.rows
      });
    } catch (error) {
      logger.error(`Get top categories error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get top tags
   * GET /api/v1/analytics/top-tags?limit=20
   */
  static async getTopTags(req, res) {
    try {
      const { limit = 20 } = req.query;

      const result = await db.query(
        `SELECT 
          t.id,
          t.name,
          t.slug,
          t.post_count
         FROM tags t
         WHERE t.deleted_at IS NULL
         ORDER BY t.post_count DESC
         LIMIT $1`,
        [parseInt(limit)]
      );

      res.json({
        success: true,
        data: result.rows
      });
    } catch (error) {
      logger.error(`Get top tags error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Clear analytics cache
   * POST /api/v1/analytics/cache/clear
   * ROLE: admin
   */
  static async clearAnalyticsCache(req, res) {
    try {
      const cache = require('../config/redis');
      await cache.delPattern('stats:*');
      await cache.delPattern('trending:*');

      logger.info('Analytics cache cleared');

      res.json({
        success: true,
        message: 'Analytics cache cleared'
      });
    } catch (error) {
      logger.error(`Clear cache error: ${error.message}`);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = AnalyticsController;
