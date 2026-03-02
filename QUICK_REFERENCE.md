# EduCMS - Quick Reference Guide

**Fast access to common tasks and endpoints**

---

## Essential Commands

```bash
# Installation
npm install

# Database Setup
npm run migrate

# Development
npm run dev             # Watch mode with auto-reload
npm start              # Production start

# Testing
npm test               # Run all tests
npm test:watch        # Watch test mode
npm test -- auth      # Run specific test file

# Linting
npm run lint           # Check code style

# Verify Project
node verify-project.js # Check all files present
```

---

## Authentication Flow

### Register
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "first_name": "John",
    "last_name": "Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

**Response includes:**
- `accessToken` - Valid for 7 days
- `refreshToken` - Valid for 30 days
- `user` - User object with role

### Refresh Token
```bash
curl -X POST http://localhost:5000/api/v1/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "your_refresh_token"}'
```

### Get Current User
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/v1/auth/me
```

---

## Article Operations

### Create Article
```bash
curl -X POST http://localhost:5000/api/v1/articles \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Getting Started with Node.js",
    "content": "Lorem ipsum dolor sit amet...",
    "excerpt": "A beginner guide to Node.js",
    "category_id": 1,
    "tags": [1, 2, 3],
    "meta_description": "Learn Node.js from scratch",
    "meta_keywords": "nodejs,javascript,tutorial"
  }'
```

### Get Articles (with filters)
```bash
# List all
curl http://localhost:5000/api/v1/articles

# Paginated
curl "http://localhost:5000/api/v1/articles?page=1&limit=10"

# By category
curl "http://localhost:5000/api/v1/articles?category_id=1"

# Search
curl "http://localhost:5000/api/v1/articles?search=nodejs"

# By status
curl "http://localhost:5000/api/v1/articles?status=published"

# By tags (comma-separated)
curl "http://localhost:5000/api/v1/articles?tags=1,2,3"
```

### Get Single Article
```bash
# By ID
curl http://localhost:5000/api/v1/articles/1

# By Slug
curl http://localhost:5000/api/v1/articles/slug/getting-started-nodejs
```

### Publish Article
```bash
curl -X POST http://localhost:5000/api/v1/articles/1/publish \
  -H "Authorization: Bearer TOKEN"
```

### Update Article
```bash
curl -X PUT http://localhost:5000/api/v1/articles/1 \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "content": "Updated content..."
  }'
```

### Delete Article
```bash
curl -X DELETE http://localhost:5000/api/v1/articles/1 \
  -H "Authorization: Bearer TOKEN"
```

---

## Comments

### Get Article Comments
```bash
curl http://localhost:5000/api/v1/comments/article/1
```

### Add Comment
```bash
curl -X POST http://localhost:5000/api/v1/comments \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "article_id": 1,
    "content": "Great article!",
    "rating": 5
  }'
```

### Approve Comment (Admin)
```bash
curl -X POST http://localhost:5000/api/v1/comments/1/status \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "approved"}'
```

---

## Analytics

### Article Stats
```bash
curl http://localhost:5000/api/v1/analytics/articles/1
```

### Trending Articles
```bash
curl "http://localhost:5000/api/v1/analytics/trending?days=7&limit=10"
```

### Dashboard Stats (Admin)
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
  http://localhost:5000/api/v1/analytics/dashboard
```

### Most Commented
```bash
curl "http://localhost:5000/api/v1/analytics/most-commented?limit=5"
```

### Top Categories
```bash
curl http://localhost:5000/api/v1/analytics/top-categories
```

### Timeline Analysis (Admin)
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
  "http://localhost:5000/api/v1/analytics/timeline?period=day"
```

---

## Media Upload

### Upload File
```bash
curl -X POST http://localhost:5000/api/v1/media/upload \
  -H "Authorization: Bearer TOKEN" \
  -F "file=@/path/to/image.jpg" \
  -F "alt_text=My image"
```

### Get Media
```bash
curl http://localhost:5000/api/v1/media/1
```

### Delete Media
```bash
curl -X DELETE http://localhost:5000/api/v1/media/1 \
  -H "Authorization: Bearer TOKEN"
```

---

## User Management

### Get Profile
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/v1/users/me
```

### Update Profile
```bash
curl -X PUT http://localhost:5000/api/v1/users/me \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "New Name",
    "bio": "Updated bio"
  }'
```

### Change Password
```bash
curl -X POST http://localhost:5000/api/v1/auth/change-password \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "OldPass123!",
    "newPassword": "NewPass456!"
  }'
```

### List Users (Admin)
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
  http://localhost:5000/api/v1/users
```

### Update User Role (Admin)
```bash
curl -X PUT http://localhost:5000/api/v1/users/5/role \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"role": "editor"}'
```

---

## Categories & Tags

### List Categories
```bash
curl http://localhost:5000/api/v1/categories
```

### Create Category
```bash
curl -X POST http://localhost:5000/api/v1/categories \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Web Development",
    "description": "Web development tutorials"
  }'
```

### Category Tree View
```bash
curl http://localhost:5000/api/v1/categories/tree
```

### List Tags
```bash
curl http://localhost:5000/api/v1/tags
```

### Popular Tags
```bash
curl http://localhost:5000/api/v1/tags/popular
```

---

## Authorization Headers

All protected endpoints require:
```bash
-H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Example:
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR..." \
  http://localhost:5000/api/v1/auth/me
```

---

## Important Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | API health check |
| GET | `/api/v1` | API root info |
| GET | `/api/v1/docs` | Swagger documentation |
| POST | `/api/v1/auth/register` | User registration |
| POST | `/api/v1/auth/login` | User login |
| GET | `/api/v1/articles` | List articles |
| POST | `/api/v1/articles` | Create article |
| GET | `/api/v1/analytics/dashboard` | Admin dashboard |
| POST | `/api/v1/media/upload` | File upload |
| GET | `/api/v1/users/me` | Current user profile |

---

## Test Database Reset

```bash
# Drop and recreate database
dropdb educms_db
createdb educms_db

# Re-initialize
npm run migrate
```

---

## Common Issues

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 PID
```

### Database Not Found
```bash
# Create database
createdb educms_db

# Initialize schema
npm run migrate
```

### CORS Error
```
Check FRONTEND_URL in .env matches your frontend domain
```

### Rate Limited
```
Wait 15 minutes or reset X-Forwarded-For header
```

---

## WebSocket Connection (JavaScript)

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: {
    token: 'your_jwt_token'
  }
});

// Listen for events
socket.on('connect', () => console.log('Connected'));
socket.on('article:published', (article) => {
  console.log('New article:', article);
});
socket.on('comment:added', (comment) => {
  console.log('New comment:', comment);
});

// Disconnect
socket.disconnect();
```

---

## Search (Elasticsearch)

```bash
# If Elasticsearch enabled
curl "http://localhost:5000/api/v1/search?q=nodejs"
```

---

## Environment Variables Quick Reference

```env
# Must change
DB_PASSWORD=your_secure_password
JWT_SECRET=min_32_chars_random_string

# Optional
REDIS_ENABLED=true/false
AWS_S3_ENABLED=true/false
ELASTICSEARCH_ENABLED=true/false

# Email notifications
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

---

## Useful Combinations

### Create Article and View Analytics
```bash
# 1. Create article
articleId=$(curl -X POST ... | jq -r '.data.id')

# 2. Get analytics shortly after
curl http://localhost:5000/api/v1/analytics/articles/$articleId
```

### Full Content Creation Flow
```bash
# 1. Create category
# 2. Create tags
# 3. Create article with category/tags
# 4. Publish article
# 5. View analytics
```

---

## Documentation Links

- **Full Setup:** See `SETUP_DEPLOYMENT.md`
- **Advanced Features:** See `ADVANCED_FEATURES.md`
- **Integration:** See `INTEGRATION_GUIDE.md`
- **Project Overview:** See `PROJECT_SUMMARY.md`
- **API Reference:** Visit `/api/v1/docs`

---

## Performance Tips

```bash
# Cache analytics
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/v1/analytics/dashboard"
  # Cached for 1 hour

# Paginate large lists
curl "http://localhost:5000/api/v1/articles?page=2&limit=50"

# Search efficiently with Elasticsearch
curl "http://localhost:5000/api/v1/search?q=topic&limit=20"
```

---

## Pre-Deployment Checklist

- [ ] npm install completed
- [ ] .env file created and configured
- [ ] Database initialized (npm run migrate)
- [ ] Tests passing (npm test)
- [ ] API responding (http://localhost:5000/health)
- [ ] Swagger docs accessible (/api/v1/docs)
- [ ] JWT_SECRET changed
- [ ] DB password secured
- [ ] FRONTEND_URL set correctly
- [ ] Optional services configured if needed

**Time to check everything:** ~5 minutes  
**Ready to deploy:** [OK]

---

**Last Updated:** 2024  
**GitHub:** (your-repo-link)  
**Issues:** Check logs at `./logs/`
