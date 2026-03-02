/**
 * INTEGRATION GUIDE - Advanced Services
 * How to integrate new services into existing controllers
 */

// =====================================================
// 1. ARTICLE CONTROLLER - TRACKING & SEARCH
// =====================================================

// In ArticleController.js - getById() method
static async getById(req, res) {
  try {
    const { id } = req.params;
    const article = await Article.findById(id);

    if (!article) {
      return res.status(404).json({ success: false, error: 'Article not found' });
    }

    // INTEGRATION: Track view
    const AnalyticsService = require('../services/AnalyticsService');
    await AnalyticsService.trackView(
      article.id,
      req.user?.id || null,
      req.headers.referer || null,
      req.headers['user-agent'] || null
    );

    res.json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// In ArticleController.js - getBySlug() method
static async getBySlug(req, res) {
  try {
    const { slug } = req.params;
    const article = await Article.findBySlug(slug);

    if (!article) {
      return res.status(404).json({ success: false, error: 'Article not found' });
    }

    // INTEGRATION: Track view
    const AnalyticsService = require('../services/AnalyticsService');
    await AnalyticsService.trackView(
      article.id,
      req.user?.id || null,
      req.headers.referer || null,
      req.headers['user-agent'] || null
    );

    res.json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// In ArticleController.js - create() method
static async create(req, res) {
  try {
    // ... existing code ...
    const article = await Article.create(articleData);

    // INTEGRATION: Index for search
    const SearchService = require('../services/SearchService');
    if (SearchService.isEnabled()) {
      await SearchService.indexArticle(article);
    }

    res.status(201).json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// In ArticleController.js - update() method
static async update(req, res) {
  try {
    // ... existing code ...
    const updatedArticle = await Article.update(id, updateData);

    // INTEGRATION: Update search index
    const SearchService = require('../services/SearchService');
    if (SearchService.isEnabled()) {
      await SearchService.updateArticleIndex(id, updateData);
    }

    res.json({ success: true, data: updatedArticle });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// In ArticleController.js - delete() method
static async delete(req, res) {
  try {
    // ... existing code ...
    await Article.delete(id);

    // INTEGRATION: Remove from search index
    const SearchService = require('../services/SearchService');
    if (SearchService.isEnabled()) {
      await SearchService.deleteArticleIndex(id);
    }

    res.json({ success: true, message: 'Article deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// In ArticleController.js - publish() method
static async publish(req, res) {
  try {
    // ... existing code ...
    const publishedArticle = await Article.update(id, { 
      status: 'published',
      published_at: new Date()
    });

    // INTEGRATION: Broadcast publication
    const WebSocketService = require('../services/WebSocketService');
    WebSocketService.broadcastArticlePublished(publishedArticle);

    // INTEGRATION: Send email notifications
    const EmailService = require('../services/EmailService');
    const subscribers = await User.getSubscribers(); // Get all subscribers
    for (const subscriber of subscribers) {
      await EmailService.sendArticlePublishedEmail(
        subscriber.email,
        publishedArticle.title,
        `${process.env.FRONTEND_URL}/articles/${publishedArticle.slug}`
      );
    }

    res.json({ success: true, data: publishedArticle });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}


// =====================================================
// 2. COMMENT CONTROLLER - TRACKING & NOTIFICATIONS
// =====================================================

// In CommentController.js - create() method
static async create(req, res) {
  try {
    // ... existing code ...
    const newComment = await Comment.create(commentData);

    // INTEGRATION: Track engagement
    const AnalyticsService = require('../services/AnalyticsService');
    await AnalyticsService.trackComment(
      newComment.article_id,
      newComment.id,
      req.user?.id
    );

    // INTEGRATION: Broadcast comment to subscribers
    const WebSocketService = require('../services/WebSocketService');
    WebSocketService.broadcastCommentAdded(newComment.article_id, newComment);

    // INTEGRATION: Send notification to article author
    const article = await Article.findById(newComment.article_id);
    if (article.author_id && article.author_id !== req.user?.id) {
      WebSocketService.notifyUser(
        article.author_id,
        'comment:new',
        {
          articleId: article.id,
          articleTitle: article.title,
          commentAuthor: req.user?.username || 'Guest',
          content: newComment.content
        }
      );
    }

    res.status(201).json({ success: true, data: newComment });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// In CommentController.js - updateStatus() method
static async updateStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const updatedComment = await Comment.update(id, { status });

    // INTEGRATION: Notify comment author
    if (status === 'approved') {
      const WebSocketService = require('../services/WebSocketService');
      WebSocketService.notifyUser(
        updatedComment.user_id,
        'comment:approved',
        { commentId: id, message: 'Your comment has been approved!' }
      );
    }

    res.json({ success: true, data: updatedComment });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}


// =====================================================
// 3. MEDIA CONTROLLER - S3 INTEGRATION
// =====================================================

// In MediaController.js - upload() method
static async upload(req, res) {
  try {
    const file = req.file;

    let s3Key = null;
    let fileUrl = file.path; // Local path by default

    // INTEGRATION: Upload to S3 if enabled
    const S3Service = require('../services/S3Service');
    if (S3Service.isEnabled()) {
      const s3Result = await S3Service.uploadFile(
        file.buffer,
        file.originalname,
        file.mimetype,
        `user-${req.user.id}`
      );
      s3Key = s3Result.key;
      fileUrl = s3Result.url;
    }

    // Save metadata
    const media = await Media.create({
      user_id: req.user.id,
      file_name: file.originalname,
      file_path: fileUrl,
      s3_key: s3Key,
      file_size: file.size,
      mime_type: file.mimetype,
      ...req.body
    });

    res.status(201).json({ success: true, data: media });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// In MediaController.js - delete() method
static async delete(req, res) {
  try {
    const { id } = req.params;
    const media = await Media.findById(id);

    if (!media) {
      return res.status(404).json({ success: false, error: 'Media not found' });
    }

    // INTEGRATION: Delete from S3 if exists
    if (media.s3_key) {
      const S3Service = require('../services/S3Service');
      if (S3Service.isEnabled()) {
        await S3Service.deleteFile(media.s3_key);
      }
    }

    await Media.delete(id);

    res.json({ success: true, message: 'Media deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}


// =====================================================
// 4. AUTH CONTROLLER - EMAIL NOTIFICATIONS
// =====================================================

// In AuthController.js - register() method
static async register(req, res) {
  try {
    // ... existing code ...
    const user = await User.create(userData);

    // INTEGRATION: Send welcome email
    const EmailService = require('../services/EmailService');
    await EmailService.sendWelcomeEmail(user.email, user.username);

    // Generate tokens
    const tokens = this.generateTokens(user);

    res.status(201).json({ 
      success: true, 
      data: { user, tokens }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

// In AuthController.js - changePassword() method (OPTIONAL - add if not exists)
static async changePassword(req, res) {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(userId);
    
    // Verify current password
    const isValid = await user.verifyPassword(currentPassword);
    if (!isValid) {
      return res.status(400).json({ 
        success: false, 
        error: 'Current password is incorrect' 
      });
    }

    // Update password
    await User.updatePassword(userId, newPassword);

    // INTEGRATION: Send notification email
    const EmailService = require('../services/EmailService');
    await EmailService.sendPasswordChangeEmail(
      user.email,
      user.username
    );

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}


// =====================================================
// 5. USER CONTROLLER - ANALYTICS ACCESS
// =====================================================

// In UserController.js - add new endpoint for user statistics
static async getAnalytics(req, res) {
  try {
    const userId = req.params.id || req.user.id;

    // INTEGRATION: Get user metrics
    const AnalyticsService = require('../services/AnalyticsService');
    const metrics = await AnalyticsService.getUserMetrics(userId);

    res.json({ success: true, data: metrics });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}


// =====================================================
// 6. SEARCH ENDPOINT - NEW ROUTE (OPTIONAL)
// =====================================================

// Create new search route file: src/routes/searchRoutes.js
const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { q, days = 7, limit = 20 } = req.query;

    if (!q) {
      return res.status(400).json({ 
        success: false, 
        error: 'Search query required' 
      });
    }

    const SearchService = require('../services/SearchService');
    
    if (!SearchService.isEnabled()) {
      return res.status(503).json({ 
        success: false, 
        error: 'Search service not available' 
      });
    }

    const results = await SearchService.searchArticles(q, {
      status: 'published',
      from: 0,
      size: parseInt(limit)
    });

    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

// Add to server.js routes section:
// app.use(`${API_PREFIX}/search`, require('./routes/searchRoutes'));


// =====================================================
// 7. MODULE EXPORTS & CONFIGURATION
// =====================================================

/*
Add these method stubs to services if missing:

EmailService additions:
- sendPasswordChangeEmail(email, username)
- sendCommentNotificationEmail(email, articleTitle, comment)

AnalyticsService additions:
- User.getSubscribers() - get all users with subscriber role or higher

WebSocketService additions:
- broadcastCommentApproved(commentId)
- notifyModeration(adminIds, pendingCount)

*/


// =====================================================
// COMPLETE INTEGRATION CHECKLIST
// =====================================================

/*
[COMPLETE] ARTICLE TRACKING
[ ] Article.getById() - Add view tracking
[ ] Article.getBySlug() - Add view tracking
[ ] Article.create() - Add to search index
[ ] Article.update() - Update search index
[ ] Article.delete() - Remove from search index
[ ] Article.publish() - Broadcast + send emails

[COMPLETE] COMMENT ENGAGEMENT
[ ] Comment.create() - Track + broadcast + notify author
[ ] Comment.updateStatus() - Notify comment author on approval
[ ] Comment.delete() - Update analytics

[COMPLETE] MEDIA MANAGEMENT
[ ] Media.upload() - Upload to S3
[ ] Media.delete() - Delete from S3

[COMPLETE] USER AUTHENTICATION
[ ] Auth.register() - Send welcome email
[ ] Auth.changePassword() - Send notification email

[COMPLETE] ANALYTICS ACCESS
[ ] User.getMetrics() - Return user statistics

[COMPLETE] SEARCH INTEGRATION
[ ] Create /search endpoint
[ ] Test fuzzy matching
[ ] Test filters (author, category, status)

[COMPLETE] WEBSOCKET TESTING
[ ] Test with frontend on different browser tabs
[ ] Verify real-time updates propagate
[ ] Check user online/offline status updates

[COMPLETE] EMAIL TESTING
[ ] Set up test email account (Gmail, Mailgun, etc.)
[ ] Verify all notification types send correctly
[ ] Check email formatting and links

[COMPLETE] S3 TESTING
[ ] Create AWS account and test bucket
[ ] Verify file uploads succeed
[ ] Verify file deletion works
[ ] Generate presigned URL test

[COMPLETE] ELASTICSEARCH TESTING
[ ] Install local Elasticsearch or use Docker
[ ] Initialize index
[ ] Index sample articles
[ ] Test search queries with various keywords
*/
