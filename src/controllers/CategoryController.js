/**
 * Category Controller
 */

const Category = require('../models/Category');
const logger = require('../utils/logger');
const { successResponse, errorResponse } = require('../utils/helpers');

class CategoryController {
  static async create(req, res) {
    try {
      const { name, description, parentId, color, icon } = req.body;
      const createdBy = req.user.id;

      const category = await Category.create({
        name,
        description,
        parentId,
        color,
        icon,
        createdBy
      });

      logger.info(`✓ Category created: ${category.id}`);

      res.status(201).json(successResponse(category, 'Category created successfully'));
    } catch (error) {
      logger.error(`Create category error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to create category'));
    }
  }

  static async getAll(req, res) {
    try {
      const { includeInactive } = req.query;

      const categories = await Category.getAll(includeInactive === 'true');

      res.json(successResponse(categories, 'Categories retrieved'));
    } catch (error) {
      logger.error(`Get categories error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve categories'));
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;

      const category = await Category.findById(id);

      if (!category) {
        return res.status(404).json(errorResponse('Category not found'));
      }

      res.json(successResponse(category, 'Category retrieved'));
    } catch (error) {
      logger.error(`Get category error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve category'));
    }
  }

  static async getBySlug(req, res) {
    try {
      const { slug } = req.params;

      const category = await Category.findBySlug(slug);

      if (!category) {
        return res.status(404).json(errorResponse('Category not found'));
      }

      res.json(successResponse(category, 'Category retrieved'));
    } catch (error) {
      logger.error(`Get category by slug error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve category'));
    }
  }

  static async getTree(req, res) {
    try {
      const categories = await Category.getWithSubcategories(null);

      res.json(successResponse(categories, 'Category tree retrieved'));
    } catch (error) {
      logger.error(`Get category tree error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve category tree'));
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const { name, description, color, icon, position, isActive } = req.body;

      const category = await Category.update(id, {
        name,
        description,
        color,
        icon,
        position,
        isActive
      });

      if (!category) {
        return res.status(404).json(errorResponse('Category not found'));
      }

      logger.info(`✓ Category updated: ${id}`);

      res.json(successResponse(category, 'Category updated successfully'));
    } catch (error) {
      logger.error(`Update category error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to update category'));
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;

      const category = await Category.findById(id);

      if (!category) {
        return res.status(404).json(errorResponse('Category not found'));
      }

      await Category.delete(id);

      logger.info(`✓ Category deleted: ${id}`);

      res.json(successResponse(null, 'Category deleted successfully'));
    } catch (error) {
      logger.error(`Delete category error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to delete category'));
    }
  }
}

module.exports = CategoryController;
