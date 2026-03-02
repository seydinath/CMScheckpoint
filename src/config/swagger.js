/**
 * Swagger/OpenAPI Documentation Configuration
 * API Documentation for EduCMS
 */

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'EduCMS API',
      description: 'Educational Content Management System - Complete API Documentation',
      version: '1.0.0',
      contact: {
        name: 'EduCMS Support',
        email: 'support@educms.local'
      },
      license: {
        name: 'MIT'
      }
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:5000/api/v1',
        description: 'Development server'
      },
      {
        url: 'https://api.educms.local/api/v1',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token obtained from /auth/login endpoint'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            username: { type: 'string', example: 'username' },
            firstName: { type: 'string', example: 'John' },
            lastName: { type: 'string', example: 'Doe' },
            role: { type: 'string', enum: ['admin', 'editor', 'author', 'subscriber'] },
            status: { type: 'string', enum: ['active', 'inactive', 'banned'] },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Article: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', example: 'Article Title' },
            slug: { type: 'string', example: 'article-title' },
            content: { type: 'string' },
            excerpt: { type: 'string' },
            status: { type: 'string', enum: ['draft', 'published', 'scheduled', 'archived'] },
            visibility: { type: 'string', enum: ['private', 'public', 'password_protected'] },
            authorId: { type: 'integer' },
            categoryId: { type: 'integer' },
            viewCount: { type: 'integer' },
            readingTime: { type: 'integer' },
            publishedAt: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            name: { type: 'string' },
            slug: { type: 'string' },
            description: { type: 'string' },
            parentId: { type: 'integer' },
            color: { type: 'string' },
            isActive: { type: 'boolean' }
          }
        },
        Comment: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            content: { type: 'string' },
            authorName: { type: 'string' },
            authorEmail: { type: 'string', format: 'email' },
            status: { type: 'string', enum: ['pending', 'approved', 'rejected', 'spam'] },
            rating: { type: 'integer', minimum: 1, maximum: 5 },
            articleId: { type: 'integer' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error message' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    },
    security: [
      {
        BearerAuth: []
      }
    ]
  },
  apis: [
    './src/routes/authRoutes.js',
    './src/routes/articleRoutes.js',
    './src/routes/categoryRoutes.js',
    './src/routes/tagRoutes.js',
    './src/routes/commentRoutes.js',
    './src/routes/mediaRoutes.js',
    './src/routes/userRoutes.js'
  ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
