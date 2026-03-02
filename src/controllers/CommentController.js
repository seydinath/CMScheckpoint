/**
 * Comment Controller
 */

const Comment = require('../models/Comment');
const logger = require('../utils/logger');
const { successResponse, errorResponse, paginate, getPaginationMeta } = require('../utils/helpers');

class CommentController {
  static async create(req, res) {
    try {
      const { articleId, content, authorName, authorEmail, parentId, rating } = req.body;
      const authorId = req.user.id || null;

      const comment = await Comment.create({
        articleId,
        authorId,
        authorName,
        authorEmail,
        content,
        parentId,
        rating,
        status: authorId ? 'approved' : 'pending'
      });

      logger.info(`✓ Comment created: ${comment.id}`);

      res.status(201).json(successResponse(comment, 'Comment created successfully'));
    } catch (error) {
      logger.error(`Create comment error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to create comment'));
    }
  }

  static async getByArticle(req, res) {
    try {
      const { articleId } = req.params;
      const { page = 1, limit = 10, status = 'approved' } = req.query;

      const { page: pageNum, limit: pageLimit, offset } = paginate(page, limit);

      const { comments, total } = await Comment.getByArticleId(articleId, { status }, pageLimit, offset);
      const pagination = getPaginationMeta(total, pageNum, pageLimit);

      res.json(successResponse(
        { comments, pagination },
        'Comments retrieved'
      ));
    } catch (error) {
      logger.error(`Get comments error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve comments'));
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;

      const comment = await Comment.findById(id);

      if (!comment) {
        return res.status(404).json(errorResponse('Comment not found'));
      }

      res.json(successResponse(comment, 'Comment retrieved'));
    } catch (error) {
      logger.error(`Get comment error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to retrieve comment'));
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const { content } = req.body;
      const userId = req.user.id;

      const comment = await Comment.findById(id);

      if (!comment) {
        return res.status(404).json(errorResponse('Comment not found'));
      }

      if (comment.author_id !== userId && req.user.role !== 'admin') {
        return res.status(403).json(errorResponse('You cannot edit this comment'));
      }

      const updated = await Comment.update(id, content);

      logger.info(`✓ Comment updated: ${id}`);

      res.json(successResponse(updated, 'Comment updated successfully'));
    } catch (error) {
      logger.error(`Update comment error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to update comment'));
    }
  }

  static async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['pending', 'approved', 'rejected', 'spam'].includes(status)) {
        return res.status(400).json(errorResponse('Invalid status'));
      }

      const comment = await Comment.findById(id);

      if (!comment) {
        return res.status(404).json(errorResponse('Comment not found'));
      }

      const updated = await Comment.updateStatus(id, status);

      logger.info(`✓ Comment status updated: ${id}`);

      res.json(successResponse(updated, 'Comment status updated'));
    } catch (error) {
      logger.error(`Update comment status error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to update comment status'));
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const comment = await Comment.findById(id);

      if (!comment) {
        return res.status(404).json(errorResponse('Comment not found'));
      }

      if (comment.author_id !== userId && req.user.role !== 'admin') {
        return res.status(403).json(errorResponse('You cannot delete this comment'));
      }

      await Comment.softDelete(id);

      logger.info(`✓ Comment deleted: ${id}`);

      res.json(successResponse(null, 'Comment deleted successfully'));
    } catch (error) {
      logger.error(`Delete comment error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to delete comment'));
    }
  }

  static async togglePin(req, res) {
    try {
      const { id } = req.params;

      const comment = await Comment.togglePin(id);

      if (!comment) {
        return res.status(404).json(errorResponse('Comment not found'));
      }

      logger.info(`✓ Comment pin toggled: ${id}`);

      res.json(successResponse(comment, 'Comment pin toggled'));
    } catch (error) {
      logger.error(`Toggle pin error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to toggle pin'));
    }
  }

  static async getPending(req, res) {
    try {
      const count = await Comment.getPendingCount();

      res.json(successResponse({ count }, 'Pending comments count'));
    } catch (error) {
      logger.error(`Get pending comments error: ${error.message}`);
      res.status(500).json(errorResponse('Failed to get pending comments'));
    }
  }
}

module.exports = CommentController;
