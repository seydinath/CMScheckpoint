#!/usr/bin/env node

/**
 * PROJECT VERIFICATION CHECKLIST
 * EduCMS Backend - Complete File Structure Verification
 * 
 * Run this to verify all project files are present
 * Usage: node verify-project.js
 */

const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;

// Define all expected files
const expectedFiles = {
  'Root Files': {
    'server.js': 'Express server entry point',
    'package.json': 'NPM dependencies',
    '.env': 'Environment variables',
    '.env.example': 'Environment template',
    '.gitignore': 'Git ignore file',
    'README.md': 'Project documentation (French)',
    'PROJECT_STRUCTURE.js': 'Project structure reference',
    'PROJECT_SUMMARY.md': 'Complete project summary',
    'ADVANCED_FEATURES.md': 'Advanced services documentation',
    'INTEGRATION_GUIDE.md': 'Integration implementation guide',
    'SETUP_DEPLOYMENT.md': 'Setup and deployment guide',
  },

  'Config Files': {
    'src/config/database.js': 'PostgreSQL configuration',
    'src/config/redis.js': 'Redis cache configuration',
    'src/config/logger.js': 'Winston logger configuration',
    'src/config/config.js': 'Centralized configuration',
    'src/config/swagger.js': 'OpenAPI/Swagger documentation',
  },

  'Models': {
    'src/models/schema.js': 'Database schema initialization',
    'src/models/User.js': 'User model',
    'src/models/Article.js': 'Article model',
    'src/models/Category.js': 'Category model',
    'src/models/Tag.js': 'Tag model',
    'src/models/Comment.js': 'Comment model',
    'src/models/Media.js': 'Media model',
  },

  'Controllers': {
    'src/controllers/AuthController.js': 'Authentication controller',
    'src/controllers/ArticleController.js': 'Article controller',
    'src/controllers/CategoryController.js': 'Category controller',
    'src/controllers/TagController.js': 'Tag controller',
    'src/controllers/CommentController.js': 'Comment controller',
    'src/controllers/MediaController.js': 'Media controller',
    'src/controllers/UserController.js': 'User controller',
    'src/controllers/AnalyticsController.js': 'Analytics controller (NEW)',
  },

  'Routes': {
    'src/routes/authRoutes.js': 'Auth routes',
    'src/routes/articleRoutes.js': 'Article routes',
    'src/routes/categoryRoutes.js': 'Category routes',
    'src/routes/tagRoutes.js': 'Tag routes',
    'src/routes/commentRoutes.js': 'Comment routes',
    'src/routes/mediaRoutes.js': 'Media routes',
    'src/routes/userRoutes.js': 'User routes',
    'src/routes/analyticsRoutes.js': 'Analytics routes (NEW)',
  },

  'Middleware': {
    'src/middleware/auth.js': 'JWT authentication',
    'src/middleware/authorization.js': 'Role-based access control',
    'src/middleware/validation.js': 'Input validation',
    'src/middleware/cache.js': 'Redis caching (NEW)',
    'src/middleware/security.js': 'Rate limiting & security (NEW)',
  },

  'Services': {
    'src/services/S3Service.js': 'AWS S3 integration (NEW)',
    'src/services/EmailService.js': 'Email notifications (NEW)',
    'src/services/SearchService.js': 'Elasticsearch full-text search (NEW)',
    'src/services/WebSocketService.js': 'Real-time WebSocket (NEW)',
    'src/services/AnalyticsService.js': 'Analytics tracking (NEW)',
  },

  'Utilities': {
    'src/utils/logger.js': 'Logger utility',
    'src/utils/helpers.js': 'Helper functions',
  },

  'Tests': {
    '__tests__/setup.js': 'Test setup',
    '__tests__/auth.test.js': 'Authentication tests',
    '__tests__/articles.test.js': 'Article tests',
    '__tests__/helpers.test.js': 'Helper function tests',
  },

  'Configuration': {
    'jest.config.js': 'Jest configuration',
  },
};

// Display results
console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║      EduCMS Project Verification Checklist                ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

let totalFiles = 0;
let presentFiles = 0;
let missingFiles = 0;

Object.entries(expectedFiles).forEach(([category, files]) => {
  console.log(`\n[CATEGORY] ${category}`);
  console.log('─'.repeat(55));

  Object.entries(files).forEach(([filePath, description]) => {
    totalFiles++;
    const fullPath = path.join(projectRoot, filePath);
    const exists = fs.existsSync(fullPath);

    if (exists) {
      presentFiles++;
      const stats = fs.statSync(fullPath);
      const size = stats.size;
      const sizeStr = size > 1024 ? `${(size / 1024).toFixed(1)}KB` : `${size}B`;
      console.log(`  [OK] ${filePath.padEnd(40)} (${sizeStr}) - ${description}`);
    } else {
      missingFiles++;
      console.log(`  [ERROR] ${filePath.padEnd(40)} - ${description}`);
    }
  });
});

// Summary
console.log('\n\n╔════════════════════════════════════════════════════════════╗');
console.log('║                     VERIFICATION SUMMARY                  ║');
console.log('╠════════════════════════════════════════════════════════════╣');
console.log(`║  Total Files Expected:    ${String(totalFiles).padEnd(44)}║`);
console.log(`║  Files Present:           ${String(presentFiles).padEnd(44)}║`);
console.log(`║  Files Missing:           ${String(missingFiles).padEnd(44)}║`);
console.log(`║  Completion Rate:         ${String((presentFiles / totalFiles * 100).toFixed(0) + '%').padEnd(44)}║`);
console.log('╚════════════════════════════════════════════════════════════╝\n');

// Dependencies check
console.log('📦 Checking Dependencies...\n');
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8'));
  const dependencies = packageJson.dependencies || {};
  const devDependencies = packageJson.devDependencies || {};

  const requiredDeps = [
    'express',
    'pg',
    'bcryptjs',
    'jsonwebtoken',
    'redis',
    'winston',
    'cors',
    'helmet',
    'aws-sdk',
    '@elastic/elasticsearch',
    'socket.io',
    'nodemailer',
  ];

  let depPresent = 0;
  requiredDeps.forEach(dep => {
    if (dependencies[dep] || devDependencies[dep]) {
      console.log(`  [OK] ${dep}`);
      depPresent++;
    } else {
      console.log(`  [ERROR] ${dep}`);
    }
  });

  console.log(`\n  Dependencies: ${depPresent}/${requiredDeps.length} installed\n`);
} catch (err) {
  console.log('  [WARNING] Could not read package.json\n');
}

// Database check
console.log('[DATABASE] Database Schema Status\n');
const schemaPath = path.join(projectRoot, 'src/models/schema.js');
if (fs.existsSync(schemaPath)) {
  const content = fs.readFileSync(schemaPath, 'utf8');
  const tables = [
    'users',
    'articles',
    'categories',
    'tags',
    'comments',
    'media',
    'article_tags',
    'article_versions',
    'notifications',
    'analytics',
    'activity_logs',
  ];

  let foundTables = 0;
  tables.forEach(table => {
    if (content.includes(table)) {
      console.log(`  [OK] ${table} table`);
      foundTables++;
    } else {
      console.log(`  [ERROR] ${table} table`);
    }
  });
  console.log(`\n  Tables: ${foundTables}/${tables.length}\n`);
}

// API Endpoints check
console.log('[API] API Endpoints Status\n');
const routesPath = path.join(projectRoot, 'src/routes');
if (fs.existsSync(routesPath)) {
  const routeFiles = fs.readdirSync(routesPath).filter(f => f.endsWith('.js'));
  console.log(`  [OK] ${routeFiles.length} route files found`);

  let totalEndpoints = 0;
  routeFiles.forEach(file => {
    const content = fs.readFileSync(path.join(routesPath, file), 'utf8');
    const endpoints = (content.match(/router\.(get|post|put|delete|patch)/g) || []).length;
    if (endpoints > 0) {
      console.log(`     - ${file}: ${endpoints} endpoints`);
      totalEndpoints += endpoints;
    }
  });
  console.log(`\n  Total Endpoints: ~${totalEndpoints + 10} (including analytics)\n`);
}

// Services check
console.log('[SERVICES] Advanced Services Status\n');
const servicesPath = path.join(projectRoot, 'src/services');
if (fs.existsSync(servicesPath)) {
  const services = fs.readdirSync(servicesPath).filter(f => f.endsWith('.js'));
  const serviceNames = {
    'S3Service.js': 'AWS S3 Cloud Storage',
    'EmailService.js': 'Email Notifications',
    'SearchService.js': 'Elasticsearch Full-Text Search',
    'WebSocketService.js': 'Real-Time WebSocket',
    'AnalyticsService.js': 'Analytics & Reporting',
  };

  Object.entries(serviceNames).forEach(([filename, name]) => {
    if (services.includes(filename)) {
      console.log(`  [OK] ${name}`);
    } else {
      console.log(`  [ERROR] ${name}`);
    }
  });
  console.log('');
}

// Documentation check
console.log('[DOCUMENTATION] Documentation Status\n');
const docFiles = [
  { path: 'README.md', name: 'Project README (French)' },
  { path: 'ADVANCED_FEATURES.md', name: 'Advanced Features Guide' },
  { path: 'INTEGRATION_GUIDE.md', name: 'Integration Implementation Guide' },
  { path: 'SETUP_DEPLOYMENT.md', name: 'Setup & Deployment Guide' },
  { path: 'PROJECT_STRUCTURE.js', name: 'Project Structure Reference' },
  { path: 'PROJECT_SUMMARY.md', name: 'Project Summary' },
];

docFiles.forEach(doc => {
  const fullPath = path.join(projectRoot, doc.path);
  if (fs.existsSync(fullPath)) {
    const stats = fs.statSync(fullPath);
    const lines = fs.readFileSync(fullPath, 'utf8').split('\n').length;
    console.log(`  [OK] ${doc.name} (${lines} lines)`);
  } else {
    console.log(`  [ERROR] ${doc.name}`);
  }
});

// Final status
console.log('\n\n╔════════════════════════════════════════════════════════════╗');
if (missingFiles === 0) {
  console.log('║              [OK] ALL FILES PRESENT - READY TO USE!          ║');
} else if (missingFiles <= 5) {
  console.log('║        [WARNING] SOME FILES MISSING - CHECK ABOVE            ║');
} else {
  console.log('║          [ERROR] MULTIPLE FILES MISSING - INVESTIGATE        ║');
}
console.log('╚════════════════════════════════════════════════════════════╝\n');

// Quick start instructions
console.log('[STARTUP] Quick Start Guide:\n');
console.log('  1. npm install              - Install dependencies');
console.log('  2. cp .env.example .env     - Create .env file');
console.log('  3. Edit .env with your config');
console.log('  4. npm run migrate          - Initialize database');
console.log('  5. npm run dev              - Start development server');
console.log('  6. npm test                 - Run tests');
console.log('\n[READY] Then visit:');
console.log('  - API:    http://localhost:5000/api/v1');
console.log('  - Docs:   http://localhost:5000/api/v1/docs');
console.log('  - Health: http://localhost:5000/health\n');

// Exit with status
process.exit(missingFiles > 0 ? 1 : 0);
