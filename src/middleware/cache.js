/**
 * Redis Caching Middleware
 * Cache responses based on configurable keys and TTL
 */

const { cache } = require('../config/redis');
const logger = require('../utils/logger');

/**
 * Cache middleware factory
 * @param {string} keyPrefix - Prefix for cache key
 * @param {number} ttl - Time to live in seconds
 */
const cacheMiddleware = (keyPrefix, ttl = 3600) => {
  return async (req, res, next) => {
    // Skip cache for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Build cache key
    const cacheKey = `${keyPrefix}:${req.originalUrl}`;

    try {
      // Try to get from cache
      const cachedData = await cache.get(cacheKey);

      if (cachedData) {
        logger.info(`[CACHE] Cache hit: ${cacheKey}`);
        return res.json(cachedData);
      }
    } catch (error) {
      logger.warn(`Cache retrieval failed: ${error.message}`);
      // Continue to normal flow if cache fails
    }

    // Store original res.json method
    const originalJson = res.json.bind(res);

    // Override res.json to cache response
    res.json = (data) => {
      try {
        // Only cache successful responses
        if (res.statusCode === 200 && data.success !== false) {
          cache.set(cacheKey, data, ttl).catch(err => {
            logger.warn(`Cache storage failed: ${err.message}`);
          });
        }
      } catch (error) {
        logger.warn(`Cache operation error: ${error.message}`);
      }

      return originalJson(data);
    };

    next();
  };
};

/**
 * Cache invalidation middleware
 * Clears cache patterns after mutations
 */
const invalidateCache = (patterns = []) => {
  return async (req, res, next) => {
    // Store original json method
    const originalJson = res.json.bind(res);

    res.json = async (data) => {
      // On success, invalidate cache
      if (res.statusCode >= 200 && res.statusCode < 300) {
        for (const pattern of patterns) {
          try {
            await cache.delPattern(pattern);
            logger.info(`🗑️  Cache invalidated: ${pattern}`);
          } catch (error) {
            logger.warn(`Cache invalidation failed: ${error.message}`);
          }
        }
      }

      return originalJson(data);
    };

    next();
  };
};

module.exports = {
  cacheMiddleware,
  invalidateCache
};
