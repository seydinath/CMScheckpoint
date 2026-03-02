/**
 * Comment Model
 */

const { pool } = require('../config/database');
const logger = require('../utils/logger');

class Comment {
  static async create(commentData) {
    const {
      articleId,
      authorId = null,
      authorName,
      authorEmail,
      content,
      parentId = null,
      status = 'pending',
      rating = null
    } = commentData;

    try {
      const result = await pool.query(
        `INSERT INTO comments (article_id, author_id, author_name, author_email, content, parent_id, status, rating)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, article_id, author_id, author_name, created_at`,
        [articleId, authorId, authorName, authorEmail, content, parentId, status, rating]
      );

      logger.info(`✓ Comment created: ${result.rows[0].id}`);
      return result.rows[0];
    } catch (error) {
      logger.error(`Error creating comment: ${error.message}`);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const result = await pool.query(
        `SELECT * FROM comments WHERE id = $1 AND deleted_at IS NULL`,
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error finding comment: ${error.message}`);
      throw error;
    }
  }

  static async getByArticleId(articleId, filters = {}, limit = 10, offset = 0) {
    try {
      let query = `SELECT * FROM comments WHERE article_id = $1 AND deleted_at IS NULL`;
      const params = [articleId];
      let paramIndex = 2;

      if (filters.status) {
        query += ` AND status = $${paramIndex}`;
        params.push(filters.status);
        paramIndex++;
      }

      if (filters.parentId === null) {
        query += ` AND parent_id IS NULL`;
      }

      const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as count');
      query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);

      const [comments, count] = await Promise.all([
        pool.query(query, params),
        pool.query(countQuery, params.slice(0, paramIndex - 2))
      ]);

      return {
        comments: comments.rows,
        total: parseInt(count.rows[0].count)
      };
    } catch (error) {
      logger.error(`Error getting article comments: ${error.message}`);
      throw error;
    }
  }

  static async getReplies(parentId) {
    try {
      const result = await pool.query(
        `SELECT * FROM comments WHERE parent_id = $1 AND status = 'approved' AND deleted_at IS NULL
         ORDER BY created_at ASC`,
        [parentId]
      );
      return result.rows;
    } catch (error) {
      logger.error(`Error getting comment replies: ${error.message}`);
      throw error;
    }
  }

  static async updateStatus(commentId, newStatus) {
    try {
      const result = await pool.query(
        `UPDATE comments SET status = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2 AND deleted_at IS NULL
         RETURNING id, status`,
        [newStatus, commentId]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error updating comment status: ${error.message}`);
      throw error;
    }
  }

  static async update(commentId, content) {
    try {
      const result = await pool.query(
        `UPDATE comments SET content = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2 AND deleted_at IS NULL
         RETURNING id, content, updated_at`,
        [content, commentId]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error updating comment: ${error.message}`);
      throw error;
    }
  }

  static async softDelete(commentId) {
    try {
      await pool.query(
        `UPDATE comments SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [commentId]
      );
      logger.info(`✓ Comment soft deleted: ${commentId}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting comment: ${error.message}`);
      throw error;
    }
  }

  static async togglePin(commentId) {
    try {
      const result = await pool.query(
        `UPDATE comments SET is_pinned = NOT is_pinned, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND deleted_at IS NULL
         RETURNING id, is_pinned`,
        [commentId]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error toggling comment pin: ${error.message}`);
      throw error;
    }
  }

  static async getPendingCount() {
    try {
      const result = await pool.query(
        `SELECT COUNT(*) as count FROM comments WHERE status = 'pending' AND deleted_at IS NULL`
      );
      return parseInt(result.rows[0].count);
    } catch (error) {
      logger.error(`Error getting pending comments count: ${error.message}`);
      return 0;
    }
  }
}

module.exports = Comment;
