/**
 * Analytics Service
 * Tracking and reporting user engagement metrics
 */

const db = require('../config/database');
const cache = require('../config/redis');
const logger = require('../utils/logger');

class AnalyticsService {
  /**
   * Track page view
   * @param {number} articleId - Article ID
   * @param {number} userId - User ID (optional)
   * @param {string} referrer - Referrer URL
   * @param {string} userAgent - User agent
   */
  static async trackView(articleId, userId, referrer, userAgent) {
    try {
      // Increment view count on article
      await db.query(
        'UPDATE articles SET view_count = view_count + 1 WHERE id = $1',
        [articleId]
      );

      // Log analytics event
      await db.query(
        `INSERT INTO analytics (article_id, user_id, event_type, metadata, created_at)
         VALUES ($1, $2, $3, $4, NOW())`,
        [articleId, userId, 'view', JSON.stringify({ referrer, userAgent })]
      );

      // Invalidate cache
      await cache.del(`article:${articleId}`);

      logger.debug(`View tracked: article ${articleId}, user ${userId}`);
    } catch (error) {
      logger.error(`Analytics tracking error: ${error.message}`);
    }
  }

  /**
   * Track comment engagement
   * @param {number} articleId - Article ID
   * @param {number} commentId - Comment ID
   * @param {number} userId - User ID
   */
  static async trackComment(articleId, commentId, userId) {
    try {
      await db.query(
        `INSERT INTO analytics (article_id, user_id, event_type, metadata, created_at)
         VALUES ($1, $2, $3, $4, NOW())`,
        [articleId, userId, 'comment', JSON.stringify({ commentId })]
      );

      logger.debug(`Comment tracked: article ${articleId}, comment ${commentId}`);
    } catch (error) {
      logger.error(`Analytics tracking error: ${error.message}`);
    }
  }

  /**
   * Get article statistics
   * @param {number} articleId - Article ID
   * @returns {Promise<Object>}
   */
  static async getArticleStats(articleId) {
    try {
      // Check cache first
      const cached = await cache.get(`stats:article:${articleId}`);
      if (cached) {
        return JSON.parse(cached);
      }

      const result = await db.query(
        `SELECT 
          a.id,
          a.title,
          a.view_count,
          COUNT(DISTINCT c.id) as comment_count,
          COUNT(DISTINCT an.id) as engagement_count,
          AVG(CAST(c.rating AS FLOAT)) as avg_rating
         FROM articles a
         LEFT JOIN comments c ON a.id = c.article_id AND c.status = 'approved'
         LEFT JOIN analytics an ON a.id = an.article_id
         WHERE a.id = $1 AND a.deleted_at IS NULL
         GROUP BY a.id, a.title, a.view_count`,
        [articleId]
      );

      if (result.rows.length === 0) {
        throw new Error('Article not found');
      }

      const stats = {
        id: result.rows[0].id,
        title: result.rows[0].title,
        views: parseInt(result.rows[0].view_count),
        comments: parseInt(result.rows[0].comment_count),
        engagements: parseInt(result.rows[0].engagement_count),
        avgRating: parseFloat(result.rows[0].avg_rating) || 0
      };

      // Cache for 1 hour
      await cache.set(`stats:article:${articleId}`, JSON.stringify(stats), 3600);

      return stats;
    } catch (error) {
      logger.error(`Analytics stats error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get trending articles
   * @param {number} days - Days to consider
   * @param {number} limit - Limit results
   * @returns {Promise<Array>}
   */
  static async getTrendingArticles(days = 7, limit = 10) {
    try {
      const cacheKey = `trending:${days}days`;
      const cached = await cache.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }

      const result = await db.query(
        `SELECT 
          a.id,
          a.title,
          a.slug,
          a.view_count,
          COUNT(c.id) as comment_count,
          u.username as author
         FROM articles a
         LEFT JOIN comments c ON a.id = c.article_id AND c.status = 'approved'
         JOIN users u ON a.author_id = u.id
         WHERE a.status = 'published' 
           AND a.published_at > NOW() - INTERVAL '${days} days'
           AND a.deleted_at IS NULL
         GROUP BY a.id, a.title, a.slug, a.view_count, u.username
         ORDER BY a.view_count DESC
         LIMIT $1`,
        [limit]
      );

      // Cache for 6 hours
      await cache.set(cacheKey, JSON.stringify(result.rows), 21600);

      return result.rows;
    } catch (error) {
      logger.error(`Trending articles error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get category statistics
   * @param {number} categoryId - Category ID
   * @returns {Promise<Object>}
   */
  static async getCategoryStats(categoryId) {
    try {
      const result = await db.query(
        `SELECT 
          c.id,
          c.name,
          COUNT(DISTINCT a.id) as article_count,
          SUM(a.view_count) as total_views,
          AVG(a.view_count) as avg_views
         FROM categories c
         LEFT JOIN articles a ON c.id = a.category_id AND a.status = 'published' AND a.deleted_at IS NULL
         WHERE c.id = $1 AND c.deleted_at IS NULL
         GROUP BY c.id, c.name`,
        [categoryId]
      );

      if (result.rows.length === 0) {
        throw new Error('Category not found');
      }

      return {
        id: result.rows[0].id,
        name: result.rows[0].name,
        articles: parseInt(result.rows[0].article_count),
        totalViews: parseInt(result.rows[0].total_views) || 0,
        avgViews: parseInt(result.rows[0].avg_views) || 0
      };
    } catch (error) {
      logger.error(`Category stats error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get user engagement metrics
   * @param {number} userId - User ID
   * @returns {Promise<Object>}
   */
  static async getUserMetrics(userId) {
    try {
      const articlesResult = await db.query(
        `SELECT COUNT(*) as count FROM articles WHERE author_id = $1 AND deleted_at IS NULL`,
        [userId]
      );

      const commentsResult = await db.query(
        `SELECT COUNT(*) as count FROM comments WHERE user_id = $1 AND deleted_at IS NULL`,
        [userId]
      );

      const viewsResult = await db.query(
        `SELECT SUM(view_count) as total FROM articles WHERE author_id = $1 AND deleted_at IS NULL`,
        [userId]
      );

      return {
        articlesPublished: parseInt(articlesResult.rows[0].count),
        commentsCount: parseInt(commentsResult.rows[0].count),
        totalViews: parseInt(viewsResult.rows[0].total) || 0
      };
    } catch (error) {
      logger.error(`User metrics error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get dashboard statistics
   * @returns {Promise<Object>}
   */
  static async getDashboardStats() {
    try {
      const usersResult = await db.query(
        'SELECT COUNT(*) as count FROM users WHERE deleted_at IS NULL'
      );

      const articlesResult = await db.query(
        'SELECT COUNT(*) as count FROM articles WHERE status = $1 AND deleted_at IS NULL',
        ['published']
      );

      const commentsResult = await db.query(
        'SELECT COUNT(*) as count FROM comments WHERE status = $1 AND deleted_at IS NULL',
        ['approved']
      );

      const viewsResult = await db.query(
        'SELECT SUM(view_count) as total FROM articles WHERE deleted_at IS NULL'
      );

      return {
        totalUsers: parseInt(usersResult.rows[0].count),
        publishedArticles: parseInt(articlesResult.rows[0].count),
        approvedComments: parseInt(commentsResult.rows[0].count),
        totalViews: parseInt(viewsResult.rows[0].total) || 0
      };
    } catch (error) {
      logger.error(`Dashboard stats error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get most commented articles
   * @param {number} limit - Limit results
   * @returns {Promise<Array>}
   */
  static async getMostCommentedArticles(limit = 10) {
    try {
      const result = await db.query(
        `SELECT 
          a.id,
          a.title,
          a.slug,
          COUNT(c.id) as comment_count
         FROM articles a
         LEFT JOIN comments c ON a.id = c.article_id AND c.status = 'approved'
         WHERE a.status = 'published' AND a.deleted_at IS NULL
         GROUP BY a.id, a.title, a.slug
         ORDER BY comment_count DESC
         LIMIT $1`,
        [limit]
      );

      return result.rows;
    } catch (error) {
      logger.error(`Most commented error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get time-based statistics
   * @param {string} period - 'day', 'week', 'month', 'year'
   * @returns {Promise<Array>}
   */
  static async getTimeBasedStats(period = 'day') {
    try {
      let dateFormat;
      switch (period) {
        case 'week':
          dateFormat = "to_char(created_at, 'YYYY-IW')";
          break;
        case 'month':
          dateFormat = "to_char(created_at, 'YYYY-MM')";
          break;
        case 'year':
          dateFormat = "to_char(created_at, 'YYYY')";
          break;
        default:
          dateFormat = "to_char(created_at, 'YYYY-MM-DD')";
      }

      const result = await db.query(
        `SELECT 
          ${dateFormat} as period,
          COUNT(DISTINCT user_id) as unique_users,
          COUNT(*) as total_events,
          SUM(CASE WHEN event_type = 'view' THEN 1 ELSE 0 END) as views,
          SUM(CASE WHEN event_type = 'comment' THEN 1 ELSE 0 END) as comments
         FROM analytics
         GROUP BY period
         ORDER BY period DESC
         LIMIT 30`
      );

      return result.rows;
    } catch (error) {
      logger.error(`Time-based stats error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = AnalyticsService;
