/**
 * Tag Model
 */

const { pool } = require('../config/database');
const logger = require('../utils/logger');
const { generateSlug } = require('../utils/helpers');

class Tag {
  static async create(tagData) {
    const { name, description = '', color = '#666' } = tagData;

    try {
      const slug = generateSlug(name);

      const result = await pool.query(
        `INSERT INTO tags (name, slug, description, color)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, slug, description, color, created_at`,
        [name, slug, description, color]
      );

      logger.info(`✓ Tag created: ${result.rows[0].id}`);
      return result.rows[0];
    } catch (error) {
      logger.error(`Error creating tag: ${error.message}`);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const result = await pool.query(
        `SELECT * FROM tags WHERE id = $1`,
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error finding tag: ${error.message}`);
      throw error;
    }
  }

  static async findBySlug(slug) {
    try {
      const result = await pool.query(
        `SELECT * FROM tags WHERE slug = $1`,
        [slug]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error finding tag by slug: ${error.message}`);
      throw error;
    }
  }

  static async getPopular(limit = 10) {
    try {
      const result = await pool.query(
        `SELECT * FROM tags ORDER BY post_count DESC LIMIT $1`,
        [limit]
      );
      return result.rows;
    } catch (error) {
      logger.error(`Error getting popular tags: ${error.message}`);
      throw error;
    }
  }

  static async getAll(limit = 50, offset = 0) {
    try {
      const result = await pool.query(
        `SELECT * FROM tags ORDER BY name ASC LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      return result.rows;
    } catch (error) {
      logger.error(`Error getting tags: ${error.message}`);
      throw error;
    }
  }

  static async update(tagId, updateData) {
    const { name, description, color } = updateData;

    try {
      const result = await pool.query(
        `UPDATE tags 
         SET name = COALESCE($1, name),
             description = COALESCE($2, description),
             color = COALESCE($3, color),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $4
         RETURNING id, name, slug, description, color, updated_at`,
        [name, description, color, tagId]
      );

      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error updating tag: ${error.message}`);
      throw error;
    }
  }

  static async delete(tagId) {
    try {
      await pool.query(`DELETE FROM tags WHERE id = $1`, [tagId]);
      logger.info(`✓ Tag deleted: ${tagId}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting tag: ${error.message}`);
      throw error;
    }
  }

  static async incrementPostCount(tagId) {
    try {
      await pool.query(
        `UPDATE tags SET post_count = post_count + 1 WHERE id = $1`,
        [tagId]
      );
    } catch (error) {
      logger.error(`Error incrementing tag post count: ${error.message}`);
    }
  }

  static async decrementPostCount(tagId) {
    try {
      await pool.query(
        `UPDATE tags SET post_count = GREATEST(0, post_count - 1) WHERE id = $1`,
        [tagId]
      );
    } catch (error) {
      logger.error(`Error decrementing tag post count: ${error.message}`);
    }
  }
}

module.exports = Tag;
