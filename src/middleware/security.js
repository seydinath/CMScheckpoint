/**
 * Rate Limiting and Security Middleware
 * Advanced protection against abuse
 */

const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) * 60 * 1000 || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true, // Return rate limit info in RateLimit-* headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  skip: (req) => {
    // Don't rate limit health check
    return req.path === '/health';
  },
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: 'Too many requests, please try again later'
    });
  }
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per 15 minutes
  message: 'Too many login attempts, please try again later',
  skipSuccessfulRequests: true, // Don't count successful requests
  handler: (req, res) => {
    logger.warn(`Auth rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: 'Too many authentication attempts, please try again later'
    });
  }
});

// Upload file rate limiter
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // 50 uploads per hour
  message: 'Upload limit exceeded, please try again later',
  handler: (req, res) => {
    logger.warn(`Upload rate limit exceeded for user: ${req.user?.id}`);
    res.status(429).json({
      success: false,
      message: 'Upload limit exceeded'
    });
  }
});

// Prevent parameter pollution
const preventPollution = (req, res, next) => {
  // Remove duplicate parameters, keep the last one
  for (const key in req.query) {
    if (Array.isArray(req.query[key])) {
      req.query[key] = req.query[key][req.query[key].length - 1];
    }
  }
  next();
};

// Request size limiter
const requestSizeLimiter = (req, res, next) => {
  const maxSize = 50 * 1024 * 1024; // 50MB for JSON, 10MB for URL-encoded
  if (req.headers['content-length'] > maxSize) {
    return res.status(413).json({
      success: false,
      message: 'Request entity too large'
    });
  }
  next();
};

// Suspicious activity detector
const suspiciousActivityDetector = (req, res, next) => {
  // Detect SQL injection patterns
  const sqlKeywords = ['DROP', 'DELETE', 'INSERT', 'UPDATE', 'SELECT', 'UNION'];
  const bodyStr = JSON.stringify(req.body).toUpperCase();
  const queryStr = JSON.stringify(req.query).toUpperCase();

  for (const keyword of sqlKeywords) {
    if (bodyStr.includes(keyword) || queryStr.includes(keyword)) {
      logger.warn(`SQL injection attempt detected from IP: ${req.ip}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid input detected'
      });
    }
  }

  // Detect suspicious characters
  const suspiciousPatterns = [/[<>\"'%]/g];
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(JSON.stringify(req.query))) {
      logger.warn(`Suspicious input detected from IP: ${req.ip}`);
      // Don't block, just log - might be legitimate
    }
  }

  next();
};

module.exports = {
  apiLimiter,
  authLimiter,
  uploadLimiter,
  preventPollution,
  requestSizeLimiter,
  suspiciousActivityDetector
};
