/**
 * Test Setup and Utilities
 */

require('dotenv').config({ path: '.env.test' });
const logger = require('../src/utils/logger');

// Suppress logs during tests
logger.silent = true;

// Global test timeout
jest.setTimeout(10000);

// Mock Redis if not available
jest.mock('../src/config/redis', () => ({
  redisClient: null,
  cache: {
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue(true),
    del: jest.fn().mockResolvedValue(true),
    delPattern: jest.fn().mockResolvedValue(true),
    exists: jest.fn().mockResolvedValue(false),
    flush: jest.fn().mockResolvedValue(true)
  }
}));
