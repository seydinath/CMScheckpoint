/**
 * Article Model
 */

const { pool } = require('../config/database');
const logger = require('../utils/logger');
const { generateSlug } = require('../utils/helpers');

class Article {
  static async create(articleData) {
    const {
      title,
      content,
      excerpt,
      categoryId,
      authorId,
      status = 'draft',
      visibility = 'private',
      featuredImageId = null,
      readingTime = 0,
      metaDescription = null,
      metaKeywords = null,
      seoTitle = null,
      tags = []
    } = articleData;

    try {
      const slug = generateSlug(title);

      const result = await pool.query(
        `INSERT INTO articles (
          title, slug, content, excerpt, featured_image_id, category_id, author_id,
          status, visibility, reading_time, meta_description, meta_keywords, seo_title
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         RETURNING id, title, slug, status, created_at`,
        [
          title, slug, content, excerpt, featuredImageId, categoryId, authorId,
          status, visibility, readingTime, metaDescription, metaKeywords, seoTitle
        ]
      );

      const articleId = result.rows[0].id;

      // Add tags if provided
      if (tags.length > 0) {
        for (const tagId of tags) {
          await pool.query(
            `INSERT INTO article_tags (article_id, tag_id) VALUES ($1, $2)`,
            [articleId, tagId]
          );
        }
      }

      logger.info(`✓ Article created: ${articleId}`);
      return result.rows[0];
    } catch (error) {
      logger.error(`Error creating article: ${error.message}`);
      throw error;
    }
  }

  static async findById(id, includeDeleted = false) {
    try {
      const deletedClause = includeDeleted ? '' : 'AND deleted_at IS NULL';
      const result = await pool.query(
        `SELECT a.*, u.username as author_name, c.name as category_name
         FROM articles a
         LEFT JOIN users u ON a.author_id = u.id
         LEFT JOIN categories c ON a.category_id = c.id
         WHERE a.id = $1 ${deletedClause}`,
        [id]
      );

      if (!result.rows[0]) return null;

      const article = result.rows[0];
      
      // Get tags
      const tagsResult = await pool.query(
        `SELECT t.id, t.name, t.slug FROM tags t
         JOIN article_tags at ON t.id = at.tag_id
         WHERE at.article_id = $1`,
        [id]
      );

      article.tags = tagsResult.rows;
      return article;
    } catch (error) {
      logger.error(`Error finding article: ${error.message}`);
      throw error;
    }
  }

  static async findBySlug(slug) {
    try {
      const result = await pool.query(
        `SELECT a.*, u.username as author_name, c.name as category_name
         FROM articles a
         LEFT JOIN users u ON a.author_id = u.id
         LEFT JOIN categories c ON a.category_id = c.id
         WHERE a.slug = $1 AND a.deleted_at IS NULL`,
        [slug]
      );

      if (!result.rows[0]) return null;

      const article = result.rows[0];
      
      // Get tags
      const tagsResult = await pool.query(
        `SELECT t.id, t.name, t.slug FROM tags t
         JOIN article_tags at ON t.id = at.tag_id
         WHERE at.article_id = $1`,
        [article.id]
      );

      article.tags = tagsResult.rows;
      return article;
    } catch (error) {
      logger.error(`Error finding article by slug: ${error.message}`);
      throw error;
    }
  }

  static async getList(filters = {}, limit = 10, offset = 0) {
    try {
      let query = `SELECT a.id, a.title, a.slug, a.excerpt, a.featured_image_id,
                          a.category_id, a.author_id, a.status, a.visibility,
                          a.view_count, a.comment_count, a.reading_time,
                          a.published_at, a.created_at,
                          u.username as author_name, c.name as category_name
                   FROM articles a
                   LEFT JOIN users u ON a.author_id = u.id
                   LEFT JOIN categories c ON a.category_id = c.id
                   WHERE a.deleted_at IS NULL`;
      
      const params = [];
      let paramIndex = 1;

      if (filters.status) {
        query += ` AND a.status = $${paramIndex}`;
        params.push(filters.status);
        paramIndex++;
      }

      if (filters.categoryId) {
        query += ` AND a.category_id = $${paramIndex}`;
        params.push(filters.categoryId);
        paramIndex++;
      }

      if (filters.authorId) {
        query += ` AND a.author_id = $${paramIndex}`;
        params.push(filters.authorId);
        paramIndex++;
      }

      if (filters.search) {
        query += ` AND (a.title ILIKE $${paramIndex} OR a.content ILIKE $${paramIndex})`;
        params.push(`%${filters.search}%`);
        paramIndex++;
      }

      if (filters.tagId) {
        query += ` AND a.id IN (SELECT article_id FROM article_tags WHERE tag_id = $${paramIndex})`;
        params.push(filters.tagId);
        paramIndex++;
      }

      if (filters.visibility) {
        query += ` AND a.visibility = $${paramIndex}`;
        params.push(filters.visibility);
        paramIndex++;
      }

      const countQuery = query.replace(
        'SELECT a.id, a.title, a.slug, a.excerpt, a.featured_image_id, a.category_id, a.author_id, a.status, a.visibility, a.view_count, a.comment_count, a.reading_time, a.published_at, a.created_at, u.username as author_name, c.name as category_name',
        'SELECT COUNT(*) as count'
      );

      query += ` ORDER BY a.published_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);

      const [articles, count] = await Promise.all([
        pool.query(query, params),
        pool.query(countQuery, params.slice(0, paramIndex - 2))
      ]);

      return {
        articles: articles.rows,
        total: parseInt(count.rows[0].count)
      };
    } catch (error) {
      logger.error(`Error getting articles: ${error.message}`);
      throw error;
    }
  }

  static async update(articleId, updateData) {
    const {
      title, content, excerpt, categoryId, status, visibility,
      featuredImageId, metaDescription, metaKeywords, seoTitle, tags = []
    } = updateData;

    try {
      const result = await pool.query(
        `UPDATE articles 
         SET title = COALESCE($1, title),
             content = COALESCE($2, content),
             excerpt = COALESCE($3, excerpt),
             category_id = COALESCE($4, category_id),
             status = COALESCE($5, status),
             visibility = COALESCE($6, visibility),
             featured_image_id = COALESCE($7, featured_image_id),
             meta_description = COALESCE($8, meta_description),
             meta_keywords = COALESCE($9, meta_keywords),
             seo_title = COALESCE($10, seo_title),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $11 AND deleted_at IS NULL
         RETURNING id, title, slug, status, updated_at`,
        [title, content, excerpt, categoryId, status, visibility, featuredImageId, 
         metaDescription, metaKeywords, seoTitle, articleId]
      );

      if (tags.length > 0) {
        // Remove old tags
        await pool.query(`DELETE FROM article_tags WHERE article_id = $1`, [articleId]);
        
        // Add new tags
        for (const tagId of tags) {
          await pool.query(
            `INSERT INTO article_tags (article_id, tag_id) VALUES ($1, $2)`,
            [articleId, tagId]
          );
        }
      }

      logger.info(`✓ Article updated: ${articleId}`);
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error updating article: ${error.message}`);
      throw error;
    }
  }

  static async publish(articleId) {
    try {
      const result = await pool.query(
        `UPDATE articles 
         SET status = 'published', visibility = 'public', published_at = CURRENT_TIMESTAMP,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND deleted_at IS NULL
         RETURNING id, status, published_at`,
        [articleId]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error publishing article: ${error.message}`);
      throw error;
    }
  }

  static async incrementViewCount(articleId) {
    try {
      await pool.query(
        `UPDATE articles SET view_count = view_count + 1 WHERE id = $1`,
        [articleId]
      );
    } catch (error) {
      logger.error(`Error incrementing view count: ${error.message}`);
    }
  }

  static async softDelete(articleId) {
    try {
      await pool.query(
        `UPDATE articles SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [articleId]
      );
      logger.info(`✓ Article soft deleted: ${articleId}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting article: ${error.message}`);
      throw error;
    }
  }
}

module.exports = Article;
