/**
 * Media Model
 */

const { pool } = require('../config/database');
const logger = require('../utils/logger');

class Media {
  static async create(mediaData) {
    const {
      filename,
      originalFilename,
      mimeType,
      fileSize,
      url,
      s3Key = null,
      altText = '',
      title = '',
      description = '',
      width = null,
      height = null,
      uploadedBy,
      folder = 'general',
      isPublic = true
    } = mediaData;

    try {
      const result = await pool.query(
        `INSERT INTO media (
          filename, original_filename, mime_type, file_size, url, s3_key,
          alt_text, title, description, width, height, uploaded_by, folder, is_public
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         RETURNING id, filename, url, created_at`,
        [
          filename, originalFilename, mimeType, fileSize, url, s3Key,
          altText, title, description, width, height, uploadedBy, folder, isPublic
        ]
      );

      logger.info(`✓ Media uploaded: ${result.rows[0].id}`);
      return result.rows[0];
    } catch (error) {
      logger.error(`Error creating media: ${error.message}`);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const result = await pool.query(
        `SELECT * FROM media WHERE id = $1 AND deleted_at IS NULL`,
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error finding media: ${error.message}`);
      throw error;
    }
  }

  static async getByFolder(folder, limit = 20, offset = 0) {
    try {
      const result = await pool.query(
        `SELECT * FROM media WHERE folder = $1 AND is_public = true AND deleted_at IS NULL
         ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
        [folder, limit, offset]
      );
      return result.rows;
    } catch (error) {
      logger.error(`Error getting media by folder: ${error.message}`);
      throw error;
    }
  }

  static async getByUser(userId, limit = 20, offset = 0) {
    try {
      const result = await pool.query(
        `SELECT * FROM media WHERE uploaded_by = $1 AND deleted_at IS NULL
         ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      );
      return result.rows;
    } catch (error) {
      logger.error(`Error getting user media: ${error.message}`);
      throw error;
    }
  }

  static async update(mediaId, updateData) {
    const { altText, title, description } = updateData;

    try {
      const result = await pool.query(
        `UPDATE media 
         SET alt_text = COALESCE($1, alt_text),
             title = COALESCE($2, title),
             description = COALESCE($3, description),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $4 AND deleted_at IS NULL
         RETURNING id, alt_text, title, description`,
        [altText, title, description, mediaId]
      );

      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error updating media: ${error.message}`);
      throw error;
    }
  }

  static async softDelete(mediaId) {
    try {
      await pool.query(
        `UPDATE media SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [mediaId]
      );
      logger.info(`✓ Media soft deleted: ${mediaId}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting media: ${error.message}`);
      throw error;
    }
  }

  static async getRecent(limit = 10) {
    try {
      const result = await pool.query(
        `SELECT * FROM media WHERE is_public = true AND deleted_at IS NULL
         ORDER BY created_at DESC LIMIT $1`,
        [limit]
      );
      return result.rows;
    } catch (error) {
      logger.error(`Error getting recent media: ${error.message}`);
      throw error;
    }
  }
}

module.exports = Media;
