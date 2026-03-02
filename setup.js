#!/usr/bin/env node

/**
 * Application Setup Guide
 * EduCMS - Educational Content Management System
 */

const fs = require('fs');
const path = require('path');

console.clear();

console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║                  EduCMS SETUP GUIDE                         ║
║            Educational Content Management System              ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝

Welcome to EduCMS! Let's get your CMS up and running.

PHASE 1: INITIAL SETUP
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Copy environment configuration:
    ${process.platform === 'win32' ? 'copy' : 'cp'} .env.example .env

2. Edit .env with your settings:
    - Database credentials (PostgreSQL)
    - JWT secret keys
    - Frontend URL
    - Email configuration (optional)
    - AWS S3 settings (optional)

3. Install dependencies:
    npm install

4. Set up PostgreSQL database:
    ${process.platform === 'win32' ? 'setup-db.bat' : 'bash setup-db.sh'}

PHASE 2: VERIFICATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✓ Node.js version >= 16.0.0
✓ PostgreSQL running and accessible
✓ Redis installed (optional but recommended)
✓ .env file properly configured

PHASE 3: START DEVELOPMENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

npm run dev

This starts the server with automatic reload on file changes.

The API will be available at:
  http://localhost:5000/api/v1
  Health Check: http://localhost:5000/health

PHASE 4: TEST THE API
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Register a new user:
  curl -X POST http://localhost:5000/api/v1/auth/register \\
    -H "Content-Type: application/json" \\
    -d '{
      "email": "admin@educms.local",
      "username": "admin",
      "password": "SecurePassword123!",
      "firstName": "Admin",
      "lastName": "User"
    }'

Login:
  curl -X POST http://localhost:5000/api/v1/auth/login \\
    -H "Content-Type: application/json" \\
    -d '{
      "email": "admin@educms.local",
      "password": "SecurePassword123!"
    }'

Get your profile:
  curl -X GET http://localhost:5000/api/v1/auth/me \\
    -H "Authorization: Bearer YOUR_TOKEN_HERE"

PROJECT STRUCTURE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CMScheckpoint/
├── src/
│   ├── config/          # Configuration files
│   ├── models/          # Database models
│   ├── controllers/     # Request handlers
│   ├── routes/          # API endpoints
│   ├── middleware/      # Express middleware
│   ├── services/        # Business logic
│   └── utils/           # Helper functions
├── uploads/             # User uploaded files
├── logs/                # Application logs
├── tests/               # Test files
├── package.json         # Dependencies
├── .env                 # Environment variables
├── server.js            # Entry point
└── README.md            # Full documentation

[ROLES] DEFAULT ROLES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[ADMIN] ADMIN        - Full system access & user management
EDITOR       - Create/publish articles, moderate comments
[AUTHOR] AUTHOR       - Create draft articles, view own analytics
[SUBSCRIBER] SUBSCRIBER   - Read articles, leave comments

USEFUL COMMANDS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

npm run dev         # Development with auto-reload
npm start           # Production mode
npm test            # Run tests
npm run lint        # Lint code
npm run migrate     # Run database migrations

SECURITY TIPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

• Change JWT_SECRET and JWT_REFRESH_SECRET in production
• Keep .env file out of version control (it's in .gitignore)
• Use HTTPS in production
• Enable Redis for better performance
• Use AWS S3 for media storage
• Set strong database passwords

NEXT STEPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Create initial admin user
2. Configure media storage (local or S3)
3. Set up email notifications
4. Enable Redis caching
5. Create article categories
6. Build React admin panel
7. Deploy to production

DOCUMENTATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Full documentation: README.md
API Reference: /api/v1/docs (when Swagger is enabled)
Database Schema: PROJECT_STRUCTURE.js
Configuration: src/config/config.js

TROUBLESHOOTING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Connection refused:
  → Check if PostgreSQL is running
  → Verify DB credentials in .env

Port already in use:
  → Change PORT in .env
  → Or kill the process: lsof -ti:5000 | xargs kill -9

Module not found:
  → Run: npm install
  → Check node_modules exists

CORS errors:
  → Verify FRONTEND_URL in .env
  → Check request origin

╔════════════════════════════════════════════════════════════════╗
║                  Happy Coding!                             ║
║                                                                ║
║         For support, visit: https://github.com/...            ║
║         Documentation: https://docs.educms.local              ║
╚════════════════════════════════════════════════════════════════╝
`);

// Check if critical files exist
console.log('\n Checking project files...\n');

const criticalFiles = [
  { file: '.env', exists: fs.existsSync('.env'), optional: false },
  { file: 'package.json', exists: fs.existsSync('package.json'), optional: false },
  { file: 'server.js', exists: fs.existsSync('server.js'), optional: false },
  { file: 'src/config/database.js', exists: fs.existsSync('src/config/database.js'), optional: false },
  { file: 'src/models/User.js', exists: fs.existsSync('src/models/User.js'), optional: false }
];

let allOk = true;
criticalFiles.forEach(item => {
  const status = item.exists ? '[OK]' : '[ERROR]';
  const warning = !item.exists && !item.optional ? '  (CRITICAL)' : '';
  console.log(`${status} ${item.file}${warning}`);
  if (!item.exists && !item.optional) allOk = false;
});

if (allOk) {
  console.log('\n All critical files are in place! You can now run:');
  console.log('   npm install');
  console.log('   npm run dev\n');
} else {
  console.log('\n[WARNING] Some critical files are missing. Please review the setup steps above.\n');
}

process.exit(allOk ? 0 : 1);
