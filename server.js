/**
 * Server Entry Point
 * EduCMS Backend API
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const swaggerUi = require('swagger-ui-express');

const logger = require('./src/utils/logger');
const { testConnection, pool } = require('./src/config/database');
const { cache } = require('./src/config/redis');
const { initializeDatabase } = require('./src/models/schema');
const swaggerSpec = require('./src/config/swagger');
const {
  apiLimiter,
  authLimiter,
  uploadLimiter,
  preventPollution,
  requestSizeLimiter,
  suspiciousActivityDetector
} = require('./src/middleware/security');
const { cacheMiddleware, invalidateCache } = require('./src/middleware/cache');

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const articleRoutes = require('./src/routes/articleRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const tagRoutes = require('./src/routes/tagRoutes');
const commentRoutes = require('./src/routes/commentRoutes');
const mediaRoutes = require('./src/routes/mediaRoutes');
const userRoutes = require('./src/routes/userRoutes');
const analyticsRoutes = require('./src/routes/analyticsRoutes');

// Import services
const WebSocketService = require('./src/services/WebSocketService');
const SearchService = require('./src/services/SearchService');

const app = express();
const PORT = process.env.PORT || 5000;

// =====================================================
// GLOBAL MIDDLEWARE
// =====================================================

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
}));

// Body parser with request size limit
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Security checks
app.use(requestSizeLimiter);
app.use(suspiciousActivityDetector);
app.use(preventPollution);

// Compression
app.use(compression());

// Logging
app.use(morgan('combined', { stream: { write: (message) => logger.info(message) } }));

// Rate limiting - Apply to all API routes
app.use('/api/', apiLimiter);

// Static files
app.use('/uploads', express.static('uploads'));

// Swagger documentation
app.use('/api/v1/docs', swaggerUi.serve);
app.get('/api/v1/docs', swaggerUi.setup(swaggerSpec, {
  swaggerOptions: {
    persistAuthorization: true,
    displayOperationId: true
  }
}));

// =====================================================
// API ROUTES
// =====================================================

const API_PREFIX = `/api/${process.env.API_VERSION || 'v1'}`;

// Apply strict auth rate limiter to auth routes
app.use(`${API_PREFIX}/auth/login`, authLimiter);
app.use(`${API_PREFIX}/auth/register`, authLimiter);

// Apply upload limiter
app.use(`${API_PREFIX}/media/upload`, uploadLimiter);

// Cache middlewares for GET requests
app.use(`${API_PREFIX}/articles`, cacheMiddleware('articles', 3600));
app.use(`${API_PREFIX}/categories`, cacheMiddleware('categories', 7200));
app.use(`${API_PREFIX}/tags`, cacheMiddleware('tags', 7200));

app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/articles`, articleRoutes);
app.use(`${API_PREFIX}/categories`, categoryRoutes);
app.use(`${API_PREFIX}/tags`, tagRoutes);
app.use(`${API_PREFIX}/comments`, commentRoutes);
app.use(`${API_PREFIX}/media`, mediaRoutes);
app.use(`${API_PREFIX}/users`, userRoutes);
app.use(`${API_PREFIX}/analytics`, analyticsRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API root endpoint
app.get(`${API_PREFIX}`, (req, res) => {
  res.json({
    name: 'EduCMS API',
    version: process.env.API_VERSION || 'v1',
    description: 'Educational Content Management System API',
    docs: `${req.protocol}://${req.host}${API_PREFIX}/docs`,
    health: `${req.protocol}://${req.host}/health`
  });
});

// =====================================================
// ERROR HANDLING
// =====================================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Error handler middleware
app.use((err, req, res, next) => {
  logger.error(err.message);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// =====================================================
// SERVER INITIALIZATION
// =====================================================

const startServer = async () => {
  try {
    // Test database connection
    logger.info('Testing database connection...');
    const dbConnected = await testConnection();

    if (!dbConnected) {
      throw new Error('Failed to connect to database');
    }

    // Initialize database schema
    logger.info('Initializing database schema...');
    await initializeDatabase();

    // Clear cache if Redis is enabled
    if (process.env.REDIS_ENABLED === 'true') {
      logger.info('Clearing Redis cache...');
      await cache.flush();
    }

    // Initialize Elasticsearch if enabled
    if (process.env.ELASTICSEARCH_ENABLED === 'true') {
      logger.info('Initializing Elasticsearch index...');
      await SearchService.initializeIndex();
    }

    // Create HTTP server for WebSocket support
    const http = require('http');
    const server = http.createServer(app);

    // Initialize WebSocket if enabled
    let io = null;
    if (process.env.WEBSOCKET_ENABLED !== 'false') {
      logger.info('Initializing WebSocket server...');
      io = WebSocketService.initialize(server);
    }

    // Start server
    server.listen(PORT, () => {
      logger.info(`
╔════════════════════════════════════════════════════╗
║         EduCMS API Server Started                   ║
╠════════════════════════════════════════════════════╣
║ API URL:  http://localhost:${PORT}/api/v1
║ Docs:     http://localhost:${PORT}/api/v1/docs
║ Health:   http://localhost:${PORT}/health
║ Env:      ${process.env.NODE_ENV || 'development'}
║ Version:  1.0.0
╠════════════════════════════════════════════════════╣
║ [OK] Security enabled (Helmet, CORS, Rate-limit)    
║ [OK] Logging configured (Winston)
║ [OK] Database connected
║ ${process.env.REDIS_ENABLED === 'true' ? '[OK] Redis cache enabled' : '[DISABLED] Redis cache disabled'}
║ ${process.env.AWS_S3_ENABLED === 'true' ? '[OK] AWS S3 enabled' : '[DISABLED] AWS S3 disabled'}
║ ${process.env.ELASTICSEARCH_ENABLED === 'true' ? '[OK] Elasticsearch enabled' : '[DISABLED] Elasticsearch disabled'}
║ ${process.env.WEBSOCKET_ENABLED !== 'false' ? '[OK] WebSocket enabled' : '[DISABLED] WebSocket disabled'}
╚════════════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      logger.info('SIGTERM signal received: closing HTTP server');
      if (io) {
        io.close();
      }
      await pool.end();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      logger.info('SIGINT signal received: closing HTTP server');
      if (io) {
        io.close();
      }
      await pool.end();
      process.exit(0);
    });

  } catch (error) {
    logger.error(`[ERROR] Server startup failed: ${error.message}`);
    process.exit(1);
  }
};

// Start the server
if (require.main === module) {
  startServer();
}

module.exports = app;
