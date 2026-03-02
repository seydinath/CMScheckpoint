/**
 * Full Backend Server with API Routes
 * EduCMS Backend API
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

// Static files
app.use('/uploads', express.static('uploads'));

// =====================================================
// MOCK ROUTES FOR DEVELOPMENT
// =====================================================

// Simple in-memory storage for development
const users = [];
const articles = [];
const categories = [
  { id: 1, name: 'Technology', slug: 'technology', description: 'Tech news and updates' },
  { id: 2, name: 'Education', slug: 'education', description: 'Educational content' },
  { id: 3, name: 'Business', slug: 'business', description: 'Business insights' },
  { id: 4, name: 'Programming', slug: 'programming', description: 'Programming tutorials' },
  { id: 5, name: 'Web Development', slug: 'web-development', description: 'Web dev guides' },
  { id: 6, name: 'Mobile Apps', slug: 'mobile-apps', description: 'Mobile development' },
];

const tags = [
  { id: 1, name: 'React', slug: 'react' },
  { id: 2, name: 'JavaScript', slug: 'javascript' },
  { id: 3, name: 'Node.js', slug: 'nodejs' },
  { id: 4, name: 'Python', slug: 'python' },
  { id: 5, name: 'CSS', slug: 'css' },
  { id: 6, name: 'HTML', slug: 'html' },
  { id: 7, name: 'Database', slug: 'database' },
  { id: 8, name: 'API', slug: 'api' },
  { id: 9, name: 'Security', slug: 'security' },
  { id: 10, name: 'Performance', slug: 'performance' },
];

const generateId = () => Math.random().toString(36).substr(2, 9);

// Auth Routes
app.post('/api/v1/auth/register', (req, res) => {
  try {
    const { username, email, password, first_name, last_name } = req.body;
    
    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Username, email, and password are required'
      });
    }

    // Check if user exists
    if (users.find(u => u.email === email)) {
      return res.status(409).json({
        error: 'User exists',
        message: 'Email already registered'
      });
    }

    // Create user
    const user = {
      id: generateId(),
      username,
      email,
      password, // In production, this should be hashed!
      first_name: first_name || '',
      last_name: last_name || '',
      role: 'subscriber',
      status: 'active',
      created_at: new Date()
    };

    users.push(user);

    // Return success
    return res.status(201).json({
      message: 'Registration successful',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({
      error: 'Registration failed',
      message: error.message
    });
  }
});

app.post('/api/v1/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Missing credentials'
      });
    }

    // Find user
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials'
      });
    }

    // Generate tokens (simple JWT-like tokens for development)
    const accessToken = Buffer.from(JSON.stringify({
      id: user.id,
      email: user.email,
      role: user.role
    })).toString('base64');

    const refreshToken = Buffer.from(JSON.stringify({
      id: user.id,
      type: 'refresh'
    })).toString('base64');

    return res.json({
      message: 'Login successful',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          status: user.status
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      error: 'Login failed',
      message: error.message
    });
  }
});

app.post('/api/v1/auth/refresh-token', (req, res) => {
  return res.json({
    data: {
      accessToken: Buffer.from(JSON.stringify({
        id: 'user123',
        exp: Date.now() + 7 * 24 * 60 * 60 * 1000
      })).toString('base64')
    }
  });
});

app.get('/api/v1/auth/me', (req, res) => {
  return res.json({
    data: {
      id: 'user123',
      username: 'testuser',
      email: 'test@example.com',
      role: 'subscriber'
    }
  });
});

// =====================================================
// CATEGORIES ROUTES
// =====================================================

app.get('/api/v1/categories', (req, res) => {
  res.json({
    data: categories,
    message: 'Categories retrieved successfully'
  });
});

app.get('/api/v1/categories/:id', (req, res) => {
  const cat = categories.find(c => c.id == req.params.id);
  if (!cat) {
    return res.status(404).json({ error: 'Category not found' });
  }
  res.json({ data: cat });
});

app.post('/api/v1/categories', (req, res) => {
  const { name, description } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const newCat = {
    id: Math.max(...categories.map(c => c.id), 0) + 1,
    name,
    slug: name.toLowerCase().replace(/\s/g, '-'),
    description: description || ''
  };
  categories.push(newCat);
  res.status(201).json({ data: newCat });
});

app.put('/api/v1/categories/:id', (req, res) => {
  const cat = categories.find(c => c.id == req.params.id);
  if (!cat) {
    return res.status(404).json({ error: 'Category not found' });
  }
  Object.assign(cat, req.body);
  res.json({ data: cat });
});

app.delete('/api/v1/categories/:id', (req, res) => {
  const idx = categories.findIndex(c => c.id == req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Category not found' });
  }
  categories.splice(idx, 1);
  res.json({ message: 'Category deleted' });
});

// =====================================================
// TAGS ROUTES
// =====================================================

app.get('/api/v1/tags', (req, res) => {
  res.json({
    data: tags,
    message: 'Tags retrieved successfully'
  });
});

app.get('/api/v1/tags/:id', (req, res) => {
  const tag = tags.find(t => t.id == req.params.id);
  if (!tag) {
    return res.status(404).json({ error: 'Tag not found' });
  }
  res.json({ data: tag });
});

app.post('/api/v1/tags', (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const newTag = {
    id: Math.max(...tags.map(t => t.id), 0) + 1,
    name,
    slug: name.toLowerCase().replace(/\s/g, '-')
  };
  tags.push(newTag);
  res.status(201).json({ data: newTag });
});

app.put('/api/v1/tags/:id', (req, res) => {
  const tag = tags.find(t => t.id == req.params.id);
  if (!tag) {
    return res.status(404).json({ error: 'Tag not found' });
  }
  Object.assign(tag, req.body);
  res.json({ data: tag });
});

app.delete('/api/v1/tags/:id', (req, res) => {
  const idx = tags.findIndex(t => t.id == req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Tag not found' });
  }
  tags.splice(idx, 1);
  res.json({ message: 'Tag deleted' });
});

// =====================================================
// ARTICLES ROUTES
// =====================================================

app.get('/api/v1/articles', (req, res) => {
  res.json({
    data: articles,
    message: 'Articles endpoint'
  });
});

app.post('/api/v1/articles', (req, res) => {
  const { title, content, excerpt, category_id, tags: tagIds, featured_image } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({ 
      error: 'Title and content are required' 
    });
  }

  const newArticle = {
    id: generateId(),
    title,
    content,
    excerpt: excerpt || '',
    category_id,
    featured_image: featured_image || '',
    tags: tagIds || [],
    status: 'draft',
    created_at: new Date(),
    updated_at: new Date(),
    view_count: 0
  };

  articles.push(newArticle);
  
  res.status(201).json({
    data: newArticle,
    message: 'Article created successfully'
  });
});

app.get('/api/v1/articles/:id', (req, res) => {
  const article = articles.find(a => a.id === req.params.id);
  if (!article) {
    return res.status(404).json({ error: 'Article not found' });
  }
  res.json({ data: article });
});

app.put('/api/v1/articles/:id', (req, res) => {
  const article = articles.find(a => a.id === req.params.id);
  if (!article) {
    return res.status(404).json({ error: 'Article not found' });
  }
  Object.assign(article, req.body, { updated_at: new Date() });
  res.json({ data: article, message: 'Article updated' });
});

app.delete('/api/v1/articles/:id', (req, res) => {
  const idx = articles.findIndex(a => a.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Article not found' });
  }
  articles.splice(idx, 1);
  res.json({ message: 'Article deleted' });
});


// Comments Routes (stub)
app.get('/api/v1/comments', (req, res) => {
  res.json({
    data: [],
    message: 'Comments endpoint'
  });
});

// Users Routes (stub)
app.get('/api/v1/users', (req, res) => {
  res.json({
    data: users,
    message: 'Users list'
  });
});

app.get('/api/v1/users/me', (req, res) => {
  res.json({
    data: {
      id: 'user123',
      username: 'testuser',
      email: 'test@example.com'
    }
  });
});

// Analytics Routes (stub)
app.get('/api/v1/analytics/stats', (req, res) => {
  res.json({
    total_articles: 0,
    total_users: users.length,
    total_views: 0,
    active_users: 0,
    published_articles: 0,
    draft_articles: 0
  });
});

app.get('/api/v1/analytics/trending', (req, res) => {
  res.json({
    data: []
  });
});

app.get('/api/v1/analytics/detailed', (req, res) => {
  res.json({
    total_views: 0,
    unique_users: 0,
    total_comments: 0,
    avg_session: 0,
    top_articles: []
  });
});

// =====================================================
// SYSTEM ROUTES
// =====================================================

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    users_registered: users.length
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
    status: 'running',
    mode: 'development_mock',
    endpoints: {
      auth: [
        'POST /api/v1/auth/register',
        'POST /api/v1/auth/login',
        'POST /api/v1/auth/refresh-token',
        'GET /api/v1/auth/me'
      ],
      articles: [
        'GET /api/v1/articles',
        'POST /api/v1/articles'
      ],
      users: [
        'GET /api/v1/users',
        'GET /api/v1/users/me'
      ]
    },
    registeredUsers: users.length
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested endpoint does not exist',
    path: req.path,
    method: req.method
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
║   EduCMS Backend - Development Mode (Full)  ║
╚════════════════════════════════════════════╝

[OK] Server running on: http://localhost:${PORT}
[HEALTH] Health check: http://localhost:${PORT}/health
[DOCS] API docs: http://localhost:${PORT}/api/v1/docs

Environment: ${process.env.NODE_ENV || 'development'}
Node version: ${process.version}

Mode: Development with Mock Authentication
- Registration: POST /api/v1/auth/register
- Login: POST /api/v1/auth/login
- Registered Users: ${users.length}

Press Ctrl+C to stop the server
  `);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n📛 Server shutting down...');
  process.exit(0);
});
