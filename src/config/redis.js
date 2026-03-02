let redis;
let redisClient = null;

// Try to load Redis, but don't fail if not available
try {
  redis = require('redis');
} catch (error) {
  console.warn('[DISABLED] Redis module not available. Caching disabled.');
  redis = null;
}

// Initialize Redis client only if enabled and available
if (process.env.REDIS_ENABLED === 'true' && redis) {
  redisClient = redis.createClient({
    socket: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
    },
    password: process.env.REDIS_PASSWORD || undefined,
    database: parseInt(process.env.REDIS_DB) || 0,
  });

  redisClient.on('connect', () => {
    console.log('[OK] Redis connected successfully');
  });

  redisClient.on('error', (err) => {
    console.error('[ERROR] Redis connection error:', err);
  });

  redisClient.on('ready', () => {
    console.log('[OK] Redis client ready');
  });

  // Connect to Redis
  (async () => {
    try {
      await redisClient.connect();
    } catch (error) {
      console.error('[ERROR] Failed to connect to Redis:', error);
    }
  })();
}

// Cache helper functions
const cache = {
  // Get cached data
  get: async (key) => {
    if (!redisClient) return null;
    try {
      const data = await redisClient.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Redis GET error:', error);
      return null;
    }
  },

  // Set cache data with expiration
  set: async (key, value, expirationInSeconds = 3600) => {
    if (!redisClient) return false;
    try {
      await redisClient.setEx(key, expirationInSeconds, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Redis SET error:', error);
      return false;
    }
  },

  // Delete cached data
  del: async (key) => {
    if (!redisClient) return false;
    try {
      await redisClient.del(key);
      return true;
    } catch (error) {
      console.error('Redis DEL error:', error);
      return false;
    }
  },

  // Delete multiple keys by pattern
  delPattern: async (pattern) => {
    if (!redisClient) return false;
    try {
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
      }
      return true;
    } catch (error) {
      console.error('Redis DEL pattern error:', error);
      return false;
    }
  },

  // Check if key exists
  exists: async (key) => {
    if (!redisClient) return false;
    try {
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Redis EXISTS error:', error);
      return false;
    }
  },

  // Clear all cache
  flush: async () => {
    if (!redisClient) return false;
    try {
      await redisClient.flushDb();
      return true;
    } catch (error) {
      console.error('Redis FLUSH error:', error);
      return false;
    }
  }
};

module.exports = { redisClient, cache };
