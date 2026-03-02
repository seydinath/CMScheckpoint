/**
 * Project Structure Documentation
 * 
 * EduCMS - Educational Content Management System
 */

const projectStructure = {
  root: {
    description: "Application root directory",
    files: {
      "server.js": "Main server entry point",
      "package.json": "NPM dependencies and scripts",
      ".env": "Environment variables (DO NOT COMMIT)",
      ".env.example": "Environment variables template",
      ".gitignore": "Git ignore rules",
      "README.md": "Project documentation",
      "setup-db.sh": "Database setup script (Linux/Mac)",
      "setup-db.bat": "Database setup script (Windows)"
    },
    directories: [
      "src",
      "uploads",
      "logs",
      "coverage"
    ]
  },

  src: {
    description: "Source code directory",
    subdirectories: {
      config: {
        description: "Configuration files",
        files: {
          "database.js": "PostgreSQL connection pool",
          "redis.js": "Redis client and cache helpers",
          "logger.js": "Winston logging configuration",
          "config.js": "Central configuration object"
        }
      },

      models: {
        description: "Database models and schemas",
        files: {
          "schema.js": "Database schema initialization",
          "User.js": "User model with authentication",
          "Article.js": "Article/Post model",
          "Category.js": "Category model",
          "Tag.js": "Tag model",
          "Comment.js": "Comment model",
          "Media.js": "Media/File model",
          "Version.js": "Content versioning model (future)"
        }
      },

      controllers: {
        description: "Request handlers and business logic",
        files: {
          "AuthController.js": "Authentication and authorization",
          "ArticleController.js": "Article CRUD operations",
          "CategoryController.js": "Category CRUD operations",
          "TagController.js": "Tag CRUD operations",
          "CommentController.js": "Comment CRUD operations",
          "MediaController.js": "File upload and management",
          "UserController.js": "User management (admin)"
        }
      },

      routes: {
        description: "API route definitions",
        files: {
          "authRoutes.js": "Authentication endpoints",
          "articleRoutes.js": "Article endpoints",
          "categoryRoutes.js": "Category endpoints",
          "tagRoutes.js": "Tag endpoints",
          "commentRoutes.js": "Comment endpoints",
          "mediaRoutes.js": "Media endpoints",
          "userRoutes.js": "User management endpoints"
        }
      },

      middleware: {
        description: "Express middleware functions",
        files: {
          "auth.js": "JWT token verification",
          "authorization.js": "Role-based access control",
          "validation.js": "Input validation and sanitization"
        }
      },

      utils: {
        description: "Utility functions",
        files: {
          "logger.js": "Logging utility",
          "helpers.js": "Helper functions (slugify, paginate, etc.)"
        }
      },

      services: {
        description: "Business logic services",
        files: {
          "S3Service.js": "AWS S3 cloud storage integration",
          "EmailService.js": "Email sending service with templates",
          "SearchService.js": "Elasticsearch full-text search",
          "WebSocketService.js": "Real-time WebSocket notifications",
          "AnalyticsService.js": "Analytics tracking and reporting"
        }
      }
    }
  },

  uploads: {
    description: "User uploaded files directory",
    note: "Created automatically on first file upload",
    subdirectories: {
      "articles/": "Article cover images",
      "profiles/": "User profile pictures",
      "general/": "Miscellaneous uploads"
    }
  },

  logs: {
    description: "Application logs",
    note: "Created automatically on server start",
    files: {
      "combined.log": "All log entries",
      "error.log": "Error entries only"
    }
  },

  tests: {
    description: "Test files (future)",
    files: {
      "__tests__/articles.test.js": "Article tests",
      "__tests__/auth.test.js": "Authentication tests",
      "__tests__/comments.test.js": "Comment tests",
      "__tests__/integration.test.js": "Integration tests"
    }
  }
};

// Database Schema Overview
const databaseSchema = {
  users: {
    columns: [
      "id (PK)",
      "email (UNIQUE)",
      "username (UNIQUE)",
      "password_hash",
      "first_name",
      "last_name",
      "avatar_url",
      "role (admin|editor|author|subscriber)",
      "status (active|inactive|banned)",
      "email_verified",
      "phone",
      "bio",
      "created_at",
      "updated_at",
      "last_login",
      "deleted_at (soft delete)"
    ]
  },

  articles: {
    columns: [
      "id (PK)",
      "title",
      "slug (UNIQUE)",
      "content",
      "excerpt",
      "featured_image_id (FK)",
      "category_id (FK)",
      "author_id (FK - users)",
      "status (draft|published|scheduled|archived)",
      "visibility (private|public|password_protected)",
      "reading_time",
      "view_count",
      "comment_count",
      "is_featured",
      "published_at",
      "scheduled_at",
      "created_at",
      "updated_at",
      "deleted_at",
      "meta_description",
      "meta_keywords",
      "seo_title"
    ]
  },

  categories: {
    columns: [
      "id (PK)",
      "name",
      "slug (UNIQUE)",
      "description",
      "parent_id (FK - self)",
      "color",
      "icon",
      "position",
      "is_active",
      "created_at",
      "updated_at",
      "created_by (FK - users)"
    ]
  },

  tags: {
    columns: [
      "id (PK)",
      "name (UNIQUE)",
      "slug (UNIQUE)",
      "description",
      "color",
      "post_count",
      "created_at",
      "updated_at"
    ]
  },

  comments: {
    columns: [
      "id (PK)",
      "article_id (FK)",
      "author_id (FK - users, nullable)",
      "author_name",
      "author_email",
      "content",
      "parent_id (FK - self, nullable)",
      "status (pending|approved|rejected|spam)",
      "rating (1-5, optional)",
      "is_pinned",
      "created_at",
      "updated_at",
      "deleted_at"
    ]
  },

  media: {
    columns: [
      "id (PK)",
      "filename",
      "original_filename",
      "mime_type",
      "file_size",
      "url",
      "s3_key (nullable, for AWS)",
      "alt_text",
      "title",
      "description",
      "width",
      "height",
      "uploaded_by (FK - users)",
      "folder",
      "is_public",
      "created_at",
      "updated_at",
      "deleted_at"
    ]
  },

  article_tags: {
    columns: [
      "article_id (FK)",
      "tag_id (FK)",
      "PK (article_id, tag_id)"
    ]
  },

  article_versions: {
    columns: [
      "id (PK)",
      "article_id (FK)",
      "version_number",
      "title",
      "content",
      "excerpt",
      "changed_by (FK - users)",
      "change_summary",
      "status",
      "created_at"
    ]
  },

  analytics: {
    columns: [
      "id (PK)",
      "article_id (FK)",
      "user_id (FK - users, nullable)",
      "ip_address",
      "user_agent",
      "referrer",
      "session_id",
      "page_views",
      "scroll_depth",
      "time_spent_seconds",
      "browser",
      "device_type",
      "viewed_at"
    ]
  },

  activity_logs: {
    columns: [
      "id (PK)",
      "user_id (FK)",
      "action",
      "resource_type",
      "resource_id",
      "old_value",
      "new_value",
      "ip_address",
      "user_agent",
      "status",
      "created_at"
    ]
  },

  notifications: {
    columns: [
      "id (PK)",
      "user_id (FK)",
      "type",
      "title",
      "message",
      "data (JSONB)",
      "is_read",
      "read_at",
      "created_at"
    ]
  },

  roles_permissions: {
    columns: [
      "id (PK)",
      "role",
      "permission",
      "created_at"
    ]
  }
};

// API Endpoints Summary
const apiEndpoints = {
  authentication: [
    "POST   /api/v1/auth/register",
    "POST   /api/v1/auth/login",
    "POST   /api/v1/auth/refresh-token",
    "GET    /api/v1/auth/me",
    "POST   /api/v1/auth/change-password",
    "POST   /api/v1/auth/logout"
  ],

  articles: [
    "GET    /api/v1/articles",
    "POST   /api/v1/articles",
    "GET    /api/v1/articles/:id",
    "PUT    /api/v1/articles/:id",
    "DELETE /api/v1/articles/:id",
    "PATCH  /api/v1/articles/:id/publish",
    "GET    /api/v1/articles/slug/:slug",
    "GET    /api/v1/articles/me/articles"
  ],

  categories: [
    "GET    /api/v1/categories",
    "POST   /api/v1/categories",
    "GET    /api/v1/categories/:id",
    "PUT    /api/v1/categories/:id",
    "DELETE /api/v1/categories/:id",
    "GET    /api/v1/categories/tree"
  ],

  tags: [
    "GET    /api/v1/tags",
    "POST   /api/v1/tags",
    "GET    /api/v1/tags/popular",
    "GET    /api/v1/tags/:id",
    "PUT    /api/v1/tags/:id",
    "DELETE /api/v1/tags/:id"
  ],

  comments: [
    "GET    /api/v1/comments/article/:id",
    "POST   /api/v1/comments",
    "GET    /api/v1/comments/:id",
    "PUT    /api/v1/comments/:id",
    "DELETE /api/v1/comments/:id",
    "PATCH  /api/v1/comments/:id/status",
    "PATCH  /api/v1/comments/:id/pin"
  ],

  media: [
    "POST   /api/v1/media/upload",
    "GET    /api/v1/media/:id",
    "GET    /api/v1/media/folder/:folder",
    "GET    /api/v1/media/recent",
    "PUT    /api/v1/media/:id",
    "DELETE /api/v1/media/:id"
  ],

  users: [
    "GET    /api/v1/users/me",
    "PUT    /api/v1/users/me",
    "GET    /api/v1/users",
    "GET    /api/v1/users/:id",
    "PATCH  /api/v1/users/:id/role",
    "PATCH  /api/v1/users/:id/status",
    "DELETE /api/v1/users/:id"
  ],

  analytics: [
    "GET    /api/v1/analytics/articles/:id",
    "GET    /api/v1/analytics/trending",
    "GET    /api/v1/analytics/categories/:id",
    "GET    /api/v1/analytics/users/:id",
    "GET    /api/v1/analytics/dashboard",
    "GET    /api/v1/analytics/most-commented",
    "GET    /api/v1/analytics/timeline",
    "GET    /api/v1/analytics/engagement",
    "GET    /api/v1/analytics/top-categories",
    "GET    /api/v1/analytics/top-tags",
    "POST   /api/v1/analytics/cache/clear"
  ]
};

console.log(`
╔════════════════════════════════════════════════════╗
║         EduCMS Project Structure Reference        ║
╚════════════════════════════════════════════════════╝

[STRUCTURE] PROJECT STRUCTURE:
${JSON.stringify(projectStructure, null, 2)}

[DATABASE] Database Tables:
${JSON.stringify(databaseSchema, null, 2)}

[API] API Endpoints:
${JSON.stringify(apiEndpoints, null, 2)}
`);

module.exports = {
  projectStructure,
  databaseSchema,
  apiEndpoints
};
