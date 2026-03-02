/**
 * Simple Development Server
 * Starts without optional dependencies
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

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

// Body parser
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Compression
app.use(compression());

// Logging
app.use(morgan('dev'));

// =====================================================
// TEST ROUTES
// =====================================================

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API status
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ok',
    version: 'v1',
    message: 'EduCMS API is running',
    timestamp: new Date().toISOString()
  });
});

// Home
app.get('/', (req, res) => {
  res.json({
    name: 'EduCMS Backend',
    version: '1.0.0',
    status: 'running'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
    path: req.path
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
});

// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║     EduCMS Backend - Development Mode      ║
╚════════════════════════════════════════════╝

[OK] Server running on: http://localhost:${PORT}
[HEALTH] Health check: http://localhost:${PORT}/health
[DOCS] API docs: http://localhost:${PORT}/api/v1/docs

Environment: ${process.env.NODE_ENV || 'development'}
Node version: ${process.version}

Press Ctrl+C to stop the server
  `);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n📛 Server shutting down...');
  process.exit(0);
});
