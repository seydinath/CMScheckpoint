/**
 * Tag Controller
 */

const Tag = require('../models/Tag');
const logger = require('../utils/logger');
const { successResponse, errorResponse, paginate, getPaginationMeta } = require('../utils/helpers');

class TagController {
  static async create(req, res) {
    try {
      const { name, description, color } = req.body;

      const tag = await Tag.create({
        name,
        description,
        color
      });

      logger.info(`✓ Tag created: ${tag.id}`);

      res.status(201).json(successResponse(tag, 'Tag created successfully'));
    } catch (error) {
      logger.error(`Create tag error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to create tag'));
    }
  }

  static async getAll(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;

      const { limit: pageLimit, offset } = paginate(page, limit);

      const tags = await Tag.getAll(pageLimit, offset);

      res.json(successResponse(tags, 'Tags retrieved'));
    } catch (error) {
      logger.error(`Get tags error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve tags'));
    }
  }

  static async getPopular(req, res) {
    try {
      const { limit = 10 } = req.query;

      const tags = await Tag.getPopular(parseInt(limit));

      res.json(successResponse(tags, 'Popular tags retrieved'));
    } catch (error) {
      logger.error(`Get popular tags error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve popular tags'));
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;

      const tag = await Tag.findById(id);

      if (!tag) {
        return res.status(404).json(errorResponse('Tag not found'));
      }

      res.json(successResponse(tag, 'Tag retrieved'));
    } catch (error) {
      logger.error(`Get tag error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve tag'));
    }
  }

  static async getBySlug(req, res) {
    try {
      const { slug } = req.params;

      const tag = await Tag.findBySlug(slug);

      if (!tag) {
        return res.status(404).json(errorResponse('Tag not found'));
      }

      res.json(successResponse(tag, 'Tag retrieved'));
    } catch (error) {
      logger.error(`Get tag by slug error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve tag'));
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const { name, description, color } = req.body;

      const tag = await Tag.update(id, {
        name,
        description,
        color
      });

      if (!tag) {
        return res.status(404).json(errorResponse('Tag not found'));
      }

      logger.info(`✓ Tag updated: ${id}`);

      res.json(successResponse(tag, 'Tag updated successfully'));
    } catch (error) {
      logger.error(`Update tag error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to update tag'));
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;

      const tag = await Tag.findById(id);

      if (!tag) {
        return res.status(404).json(errorResponse('Tag not found'));
      }

      await Tag.delete(id);

      logger.info(`✓ Tag deleted: ${id}`);

      res.json(successResponse(null, 'Tag deleted successfully'));
    } catch (error) {
      logger.error(`Delete tag error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to delete tag'));
    }
  }
}

module.exports = TagController;
