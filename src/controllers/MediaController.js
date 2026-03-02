/**
 * Media Controller
 */

const Media = require('../models/Media');
const logger = require('../utils/logger');
const { successResponse, errorResponse, paginate } = require('../utils/helpers');
const fs = require('fs');
const path = require('path');

class MediaController {
  static async upload(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json(errorResponse('No file provided'));
      }

      const { altText, title, description, folder = 'general' } = req.body;
      const uploadedBy = req.user.id;

      const mediaFile = {
        filename: req.file.filename,
        originalFilename: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        url: `/uploads/${folder}/${req.file.filename}`,
        altText: altText || '',
        title: title || req.file.originalname,
        description: description || '',
        uploadedBy,
        folder,
        isPublic: true
      };

      const media = await Media.create(mediaFile);

      logger.info(`✓ Media uploaded: ${media.id}`);

      res.status(201).json(successResponse(media, 'File uploaded successfully'));
    } catch (error) {
      logger.error(`Upload error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to upload file'));
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;

      const media = await Media.findById(id);

      if (!media) {
        return res.status(404).json(errorResponse('Media not found'));
      }

      res.json(successResponse(media, 'Media retrieved'));
    } catch (error) {
      logger.error(`Get media error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve media'));
    }
  }

  static async getByFolder(req, res) {
    try {
      const { folder } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const { limit: pageLimit, offset } = paginate(page, limit);

      const media = await Media.getByFolder(folder, pageLimit, offset);

      res.json(successResponse(media, 'Media retrieved'));
    } catch (error) {
      logger.error(`Get media by folder error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve media'));
    }
  }

  static async getUserMedia(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const userId = req.user.id;

      const { limit: pageLimit, offset } = paginate(page, limit);

      const media = await Media.getByUser(userId, pageLimit, offset);

      res.json(successResponse(media, 'User media retrieved'));
    } catch (error) {
      logger.error(`Get user media error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve user media'));
    }
  }

  static async getRecent(req, res) {
    try {
      const { limit = 10 } = req.query;

      const media = await Media.getRecent(parseInt(limit));

      res.json(successResponse(media, 'Recent media retrieved'));
    } catch (error) {
      logger.error(`Get recent media error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve recent media'));
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const { altText, title, description } = req.body;

      const media = await Media.findById(id);

      if (!media) {
        return res.status(404).json(errorResponse('Media not found'));
      }

      if (media.uploaded_by !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json(errorResponse('You cannot edit this media'));
      }

      const updated = await Media.update(id, {
        altText,
        title,
        description
      });

      logger.info(`✓ Media updated: ${id}`);

      res.json(successResponse(updated, 'Media updated successfully'));
    } catch (error) {
      logger.error(`Update media error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to update media'));
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;

      const media = await Media.findById(id);

      if (!media) {
        return res.status(404).json(errorResponse('Media not found'));
      }

      if (media.uploaded_by !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json(errorResponse('You cannot delete this media'));
      }

      // Delete physical file if exists
      if (media.url) {
        const filePath = path.join(process.cwd(), media.url);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      await Media.softDelete(id);

      logger.info(`✓ Media deleted: ${id}`);

      res.json(successResponse(null, 'Media deleted successfully'));
    } catch (error) {
      logger.error(`Delete media error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to delete media'));
    }
  }
}

module.exports = MediaController;
