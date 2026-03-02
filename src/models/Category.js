/**
 * Category Model
 */

const { pool } = require('../config/database');
const logger = require('../utils/logger');
const { generateSlug } = require('../utils/helpers');

class Category {
  static async create(categoryData) {
    const { name, description = '', parentId = null, color = '#444', icon = '', createdBy } = categoryData;

    try {
      const slug = generateSlug(name);

      const result = await pool.query(
        `INSERT INTO categories (name, slug, description, parent_id, color, icon, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, name, slug, description, created_at`,
        [name, slug, description, parentId, color, icon, createdBy]
      );

      logger.info(`✓ Category created: ${result.rows[0].id}`);
      return result.rows[0];
    } catch (error) {
      logger.error(`Error creating category: ${error.message}`);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const result = await pool.query(
        `SELECT * FROM categories WHERE id = $1`,
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error finding category: ${error.message}`);
      throw error;
    }
  }

  static async findBySlug(slug) {
    try {
      const result = await pool.query(
        `SELECT * FROM categories WHERE slug = $1`,
        [slug]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error finding category by slug: ${error.message}`);
      throw error;
    }
  }

  static async getAll(includeInactive = false) {
    try {
      const query = includeInactive
        ? `SELECT * FROM categories ORDER BY position, name`
        : `SELECT * FROM categories WHERE is_active = true ORDER BY position, name`;

      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      logger.error(`Error getting categories: ${error.message}`);
      throw error;
    }
  }

  static async getWithSubcategories(parentId = null) {
    try {
      const result = await pool.query(
        `SELECT c.*, 
                (SELECT COUNT(*) FROM articles WHERE category_id = c.id AND deleted_at IS NULL) as article_count
         FROM categories c
         WHERE c.parent_id IS $1 AND c.is_active = true
         ORDER BY c.position, c.name`,
        [parentId]
      );
      return result.rows;
    } catch (error) {
      logger.error(`Error getting categories with subcategories: ${error.message}`);
      throw error;
    }
  }

  static async update(categoryId, updateData) {
    const { name, description, color, icon, position, isActive } = updateData;

    try {
      const updates = [];
      const values = [];
      let paramIndex = 1;

      if (name !== undefined) {
        updates.push(`name = $${paramIndex}`);
        values.push(name);
        paramIndex++;
      }
      if (description !== undefined) {
        updates.push(`description = $${paramIndex}`);
        values.push(description);
        paramIndex++;
      }
      if (color !== undefined) {
        updates.push(`color = $${paramIndex}`);
        values.push(color);
        paramIndex++;
      }
      if (icon !== undefined) {
        updates.push(`icon = $${paramIndex}`);
        values.push(icon);
        paramIndex++;
      }
      if (position !== undefined) {
        updates.push(`position = $${paramIndex}`);
        values.push(position);
        paramIndex++;
      }
      if (isActive !== undefined) {
        updates.push(`is_active = $${paramIndex}`);
        values.push(isActive);
        paramIndex++;
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(categoryId);

      const query = `UPDATE categories SET ${updates.join(', ')} WHERE id = $${paramIndex}
                     RETURNING id, name, slug, description, updated_at`;

      const result = await pool.query(query, values);
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error updating category: ${error.message}`);
      throw error;
    }
  }

  static async delete(categoryId) {
    try {
      await pool.query(`DELETE FROM categories WHERE id = $1`, [categoryId]);
      logger.info(`✓ Category deleted: ${categoryId}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting category: ${error.message}`);
      throw error;
    }
  }
}

module.exports = Category;
