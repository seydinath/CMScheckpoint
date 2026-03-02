/**
 * Article Controller
 */

const Article = require('../models/Article');
const User = require('../models/User');
const logger = require('../utils/logger');
const { successResponse, errorResponse, calculateReadingTime, paginate, getPaginationMeta } = require('../utils/helpers');

class ArticleController {
  static async create(req, res) {
    try {
      const { title, content, excerpt, categoryId, metaDescription, metaKeywords, seoTitle, tags } = req.body;
      const authorId = req.user.id;

      const readingTime = calculateReadingTime(content);

      const article = await Article.create({
        title,
        content,
        excerpt: excerpt || content.substring(0, 200),
        categoryId,
        authorId,
        readingTime,
        metaDescription,
        metaKeywords,
        seoTitle,
        tags: tags || []
      });

      logger.info(`✓ Article created by user ${authorId}`);

      res.status(201).json(successResponse(article, 'Article created successfully'));
    } catch (error) {
      logger.error(`Create article error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to create article'));
    }
  }

  static async getAll(req, res) {
    try {
      const { page = 1, limit = 10, status = 'published', categoryId, authorId, search, tagId, visibility } = req.query;
      
      const { page: pageNum, limit: pageLimit, offset } = paginate(page, limit);

      const filters = {
        status: status || 'published',
        categoryId,
        authorId,
        search,
        tagId,
        visibility
      };

      const { articles, total } = await Article.getList(filters, pageLimit, offset);
      const pagination = getPaginationMeta(total, pageNum, pageLimit);

      res.json(successResponse(
        { articles, pagination },
        'Articles retrieved'
      ));
    } catch (error) {
      logger.error(`Get articles error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve articles'));
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;

      const article = await Article.findById(id);

      if (!article) {
        return res.status(404).json(errorResponse('Article not found'));
      }

      // Increment view count
      await Article.incrementViewCount(id);

      res.json(successResponse(article, 'Article retrieved'));
    } catch (error) {
      logger.error(`Get article error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve article'));
    }
  }

  static async getBySlug(req, res) {
    try {
      const { slug } = req.params;

      const article = await Article.findBySlug(slug);

      if (!article) {
        return res.status(404).json(errorResponse('Article not found'));
      }

      // Increment view count
      await Article.incrementViewCount(article.id);

      res.json(successResponse(article, 'Article retrieved'));
    } catch (error) {
      logger.error(`Get article by slug error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve article'));
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const { title, content, excerpt, categoryId, status, visibility, tags } = req.body;
      const userId = req.user.id;

      const article = await Article.findById(id);

      if (!article) {
        return res.status(404).json(errorResponse('Article not found'));
      }

      if (article.author_id !== userId && req.user.role !== 'admin') {
        return res.status(403).json(errorResponse('You cannot edit this article'));
      }

      const readingTime = content ? calculateReadingTime(content) : article.reading_time;

      const updated = await Article.update(id, {
        title,
        content,
        excerpt,
        categoryId,
        status,
        visibility,
        readingTime,
        tags: tags || []
      });

      logger.info(`✓ Article updated: ${id}`);

      res.json(successResponse(updated, 'Article updated successfully'));
    } catch (error) {
      logger.error(`Update article error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to update article'));
    }
  }

  static async publish(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const article = await Article.findById(id);

      if (!article) {
        return res.status(404).json(errorResponse('Article not found'));
      }

      if (article.author_id !== userId && req.user.role !== 'admin' && req.user.role !== 'editor') {
        return res.status(403).json(errorResponse('You cannot publish this article'));
      }

      const updated = await Article.publish(id);

      logger.info(`✓ Article published: ${id}`);

      res.json(successResponse(updated, 'Article published successfully'));
    } catch (error) {
      logger.error(`Publish article error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to publish article'));
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const article = await Article.findById(id);

      if (!article) {
        return res.status(404).json(errorResponse('Article not found'));
      }

      if (article.author_id !== userId && req.user.role !== 'admin') {
        return res.status(403).json(errorResponse('You cannot delete this article'));
      }

      await Article.softDelete(id);

      logger.info(`✓ Article deleted: ${id}`);

      res.json(successResponse(null, 'Article deleted successfully'));
    } catch (error) {
      logger.error(`Delete article error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to delete article'));
    }
  }

  static async getUserArticles(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const userId = req.user.id;

      const { page: pageNum, limit: pageLimit, offset } = paginate(page, limit);

      const filters = {
        authorId: userId,
        status
      };

      const { articles, total } = await Article.getList(filters, pageLimit, offset);
      const pagination = getPaginationMeta(total, pageNum, pageLimit);

      res.json(successResponse(
        { articles, pagination },
        'User articles retrieved'
      ));
    } catch (error) {
      logger.error(`Get user articles error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve user articles'));
    }
  }
}

module.exports = ArticleController;
