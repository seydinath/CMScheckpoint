# EduCMS - Advanced Features Documentation

## Advanced Services & Integrations

### 1. AWS S3 Integration (S3Service.js)

**Purpose**: Cloud storage for media files and backups

**Features**:
- Upload files to AWS S3
- Delete files from S3
- Get files from S3
- List files in S3 folders
- Generate pre-signed URLs for direct uploads
- Configurable expiration for pre-signed URLs

**Configuration**:
```env
AWS_S3_ENABLED=true
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_S3_BUCKET=your-bucket-name
```

**Usage**:
```javascript
const S3Service = require('./services/S3Service');

// Upload file
const result = await S3Service.uploadFile(
  fileBuffer,
  'filename.jpg',
  'image/jpeg',
  'articles'
);

// Get pre-signed URL
const url = await S3Service.getPreSignedUrl('articles/12345-file.jpg');

// Delete file
await S3Service.deleteFile(s3Key);
```

---

### 2. Email Service (EmailService.js)

**Purpose**: Send email notifications to users

**Features**:
- Welcome emails to new users
- Article publication notifications
- Comment notifications
- Password reset emails
- Configurable SMTP settings

**Configuration**:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=noreply@educms.com
```

**Usage**:
```javascript
const EmailService = require('./services/EmailService');

// Send welcome email
await EmailService.sendWelcomeEmail('user@example.com', 'John Doe');

// Send article published notification
await EmailService.sendArticlePublishedEmail(
  'user@example.com',
  'Article Title',
  'https://educms.com/articles/article-slug'
);

// Send password reset
await EmailService.sendPasswordResetEmail(
  'user@example.com',
  'https://app.educms.com/reset?token=abc123'
);
```

---

### 3. Elasticsearch Full-Text Search (SearchService.js)

**Purpose**: Advanced full-text search capabilities

**Features**:
- Index articles for searching
- Full-text search with fuzzy matching
- Suggest search terms (autocomplete)
- Get trending articles based on activity
- Search with filters (author, category, status)
- Document weight optimization (title > description > content)

**Configuration**:
```env
ELASTICSEARCH_ENABLED=true
ELASTICSEARCH_URL=http://localhost:9200
```

**Usage**:
```javascript
const SearchService = require('./services/SearchService');

// Initialize index on startup
await SearchService.initializeIndex();

// Index an article
await SearchService.indexArticle(articleObject);

// Search articles
const results = await SearchService.searchArticles(
  'blockchain tutorial',
  {
    status: 'published',
    category_id: 5,
    from: 0,
    size: 20
  }
);
// Returns: { total, articles, page, pages }

// Get suggestions
const suggestions = await SearchService.suggestTerms('block', 10);

// Get trending articles
const trending = await SearchService.getTrendingArticles(7, 10);
```

**Integration Point**:
- ArticleController should call `SearchService.indexArticle()` on create/update
- ArticleController should call `SearchService.deleteArticleIndex()` on delete
- Create dedicated search endpoint using SearchService

---

### 4. Real-Time WebSocket Service (WebSocketService.js)

**Purpose**: Real-time notifications and live updates

**Features**:
- User online/offline status tracking
- Article publication broadcasts
- Article update notifications
- Comment addition broadcasts
- User-specific notifications
- Role-based broadcasting
- Authentication via JWT

**Configuration**:
```env
WEBSOCKET_ENABLED=true
WEBSOCKET_CORS_ORIGIN=http://localhost:3000
```

**Server Setup** (Already integrated in server.js):
```javascript
const http = require('http');
const server = http.createServer(app);
const WebSocketService = require('./services/WebSocketService');

const io = WebSocketService.initialize(server);
server.listen(PORT);
```

**Frontend Usage**:
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: {
    token: jwtToken
  }
});

// Listen for events
socket.on('article:published', (article) => {
  console.log('New article:', article);
});

socket.on('comment:added', (comment) => {
  console.log('New comment:', comment);
});

// Subscribe to article updates
socket.emit('subscribe:article', articleId);

socket.on('article:updated', (data) => {
  console.log('Article updated:', data);
});

// Listen for online status
socket.on('user:online', ({ userId, count }) => {
  console.log(`User ${userId} is online. Total: ${count}`);
});
```

**Controller Integration** (Broadcast from controllers):
```javascript
const WebSocketService = require('../services/WebSocketService');

// In ArticleController.publish()
WebSocketService.broadcastArticlePublished(article);

// In CommentController.create()
WebSocketService.broadcastCommentAdded(articleId, comment);

// Send specific user notification
WebSocketService.notifyUser(userId, 'article:published', articleData);
```

---

### 5. Analytics Service & Dashboard (AnalyticsService.js)

**Purpose**: Track user engagement and generate reports

**Analytics Endpoints**:

#### Article Statistics
```
GET /api/v1/analytics/articles/:id
Returns: { views, comments, engagements, avgRating }
```

#### Trending Articles
```
GET /api/v1/analytics/trending?days=7&limit=10
Returns: Array of trending articles with view counts
```

#### Dashboard Statistics (Admin only)
```
GET /api/v1/analytics/dashboard
Returns: {
  totalUsers,
  publishedArticles,
  approvedComments,
  totalViews
}
```

#### User Metrics
```
GET /api/v1/analytics/users/:id
Returns: { articlesPublished, commentsCount, totalViews }
```

#### Most Commented Articles
```
GET /api/v1/analytics/most-commented?limit=10
```

#### Time-Based Statistics (Admin only)
```
GET /api/v1/analytics/timeline?period=day
period: day, week, month, year
```

#### User Engagement Metrics (Admin only)
```
GET /api/v1/analytics/engagement
Returns: Daily user and event counts for last 30 days
```

#### Top Categories
```
GET /api/v1/analytics/top-categories?limit=10
```

#### Top Tags
```
GET /api/v1/analytics/top-tags?limit=20
```

#### Clear Analytics Cache (Admin only)
```
POST /api/v1/analytics/cache/clear
```

**Usage in Services**:
```javascript
const AnalyticsService = require('./services/AnalyticsService');

// Track view
await AnalyticsService.trackView(
  articleId,
  userId,
  req.headers.referer,
  req.headers['user-agent']
);

// Track comment
await AnalyticsService.trackComment(articleId, commentId, userId);

// Get stats
const stats = await AnalyticsService.getArticleStats(articleId);
const trending = await AnalyticsService.getTrendingArticles(7, 10);
const dashboard = await AnalyticsService.getDashboardStats();
```

---

## Integration Points

### 1. Track Views (ArticleController)
```javascript
// In getById and getBySlug
await AnalyticsService.trackView(
  article.id,
  req.user?.id,
  req.headers.referer,
  req.headers['user-agent']
);
```

### 2. Broadcast Article Publication
```javascript
// In ArticleController.publish()
WebSocketService.broadcastArticlePublished(publishedArticle);
```

### 3. Broadcast Comments
```javascript
// In CommentController.create()
WebSocketService.broadcastCommentAdded(articleId, newComment);

// Track engagement
await AnalyticsService.trackComment(articleId, newComment.id, req.user.id);
```

### 4. Index Search Documents
```javascript
// In ArticleController.create() and .update()
if (SearchService.isEnabled()) {
  await SearchService.indexArticle(article);
}

// In ArticleController.delete()
if (SearchService.isEnabled()) {
  await SearchService.deleteArticleIndex(articleId);
}
```

### 5. Send Notifications
```javascript
// After article publication
await EmailService.sendArticlePublishedEmail(
  subscriber.email,
  article.title,
  articleUrl
);

// Notify subscribed users
WebSocketService.notifyUsers(
  subscriberIds,
  'article:published',
  { id: article.id, title: article.title }
);
```

---

## Environment Variables Summary

```env
# AWS S3
AWS_S3_ENABLED=false
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=

# Email
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=noreply@educms.com

# Elasticsearch
ELASTICSEARCH_ENABLED=false
ELASTICSEARCH_URL=http://localhost:9200

# WebSocket
WEBSOCKET_ENABLED=true
WEBSOCKET_CORS_ORIGIN=http://localhost:3000
```

---

## 📦 Dependencies Added

```json
{
  "aws-sdk": "^2.1486.0",
  "@elastic/elasticsearch": "^8.10.0",
  "socket.io": "^4.7.2",
  "nodemailer": "^6.9.7"
}
```

Install with:
```bash
npm install
```

---

## Testing Advanced Features

### 1. Test Analytics Endpoints
```bash
# Get dashboard stats
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/v1/analytics/dashboard

# Get trending articles
curl http://localhost:5000/api/v1/analytics/trending?days=7
```

### 2. Test WebSocket Connection
```javascript
// Client-side test
const io = require('socket.io-client');

const socket = io('http://localhost:5000', {
  auth: { token: 'your-jwt-token' }
});

socket.on('connect', () => console.log('Connected'));
socket.on('user:online', (data) => console.log('User online:', data));
socket.on('article:published', (data) => console.log('Article:', data));
```

### 3. Test Email Service
```javascript
const EmailService = require('./services/EmailService');

// Test welcome email
await EmailService.sendWelcomeEmail('test@example.com', 'Test User');
```

### 4. Test Elasticsearch
```javascript
const SearchService = require('./services/SearchService');

// Initialize
await SearchService.initializeIndex();

// Search
const results = await SearchService.searchArticles('nodejs', {
  status: 'published'
});

console.log(results);
```

---

## 🚨 Important Notes

1. **Optional Services**: All advanced services are optional. The API works without them but with reduced functionality.

2. **Configuration**: Set `*_ENABLED=true` environment variables to enable services.

3. **Error Handling**: Services gracefully degrade if not configured. Check logs for details.

4. **Performance**: 
   - Cache is applied automatically to GET requests
   - Analytics queries are cached for performance
   - WebSocket reduces server load by using events instead of polling

5. **Security**:
   - WebSocket connections require JWT authentication
   - Analytics endpoints are role-restricted (admin for sensitive data)
   - S3 files are organized per user
   - Email addresses are validated before sending

---

## Next Steps

1. **Integrate Tracking**: Update ArticleController and CommentController to call Analytics methods
2. **Add Search Endpoint**: Create dedicated `/search` endpoint using SearchService
3. **React Dashboard**: Build React admin panel with chart visualizations
4. **Email Templates**: Create HTML email templates for all notification types
5. **WebSocket UI**: Implement real-time UI updates in React frontend
6. **Monitoring**: Set up monitoring for external service health (S3, ES, SMTP)

