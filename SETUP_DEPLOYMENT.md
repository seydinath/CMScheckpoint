# EduCMS - Setup & Deployment Guide

## Quick Start

### Prerequisites
- Node.js >= 16.0.0
- PostgreSQL >= 12.0
- NPM >= 8.0.0

### Installation

```bash
# Clone repository
cd CMScheckpoint

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit configuration
nano .env  # or use your editor

# Initialize database
npm run migrate

# Start development server
npm run dev

# Run tests
npm test

# Access API
# - API:  http://localhost:5000/api/v1
# - Docs: http://localhost:5000/api/v1/docs
# - Health: http://localhost:5000/health
```

---

## Configuration Guide

### 1. Core Settings

```env
# Server
PORT=5000
NODE_ENV=development
API_VERSION=v1

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=educms_db
DB_USER=postgres
DB_PASSWORD=your_secure_password
DB_POOL_MIN=2
DB_POOL_MAX=10

# JWT
JWT_SECRET=generate_with_crypto_32_chars_min
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=another_secure_key
JWT_REFRESH_EXPIRE=30d
```

**Generate secure JWT secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

### 2. Redis (Optional - Recommended for Production)

```env
# Redis Caching
REDIS_ENABLED=true
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=         # Leave empty if no password
REDIS_DB=0
```

**Docker setup:**
```bash
docker run -d -p 6379:6379 redis:latest
```

**Benefits:**
- Response caching (3600s for articles)
- Session storage
- Rate limit counters
- Real-time notifications

---

### 3. AWS S3 (Optional - for File Storage)

```env
# AWS S3 Integration
AWS_S3_ENABLED=true
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_S3_BUCKET=educms-bucket
```

**AWS Setup Steps:**
1. Create AWS account
2. Create S3 bucket (e.g., `educms-bucket`)
3. Create IAM user with S3 permission
4. Generate access keys
5. Update .env with keys

**IAM Policy Example:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::educms-bucket",
        "arn:aws:s3:::educms-bucket/*"
      ]
    }
  ]
}
```

---

### 4. Email Service (Optional - for Notifications)

```env
# Email SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password      # Gmail App Password, not regular password!
EMAIL_FROM=noreply@educms.com
```

**Gmail Setup:**
1. Enable 2-Factor Authentication
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use App Password in SMTP_PASS

**Alternative Providers:**
- SendGrid: `smtp.sendgrid.net`
- Mailgun: `smtp.mailgun.org`
- Brevo (Sendinblue): `smtp-relay.brevo.com`

---

### 5. Elasticsearch (Optional - for Full-Text Search)

```env
# Elasticsearch
ELASTICSEARCH_ENABLED=true
ELASTICSEARCH_URL=http://localhost:9200
```

**Docker Setup:**
```bash
docker run -d -p 9200:9200 -p 9300:9300 \
  -e "discovery.type=single-node" \
  -e "xpack.security.enabled=false" \
  docker.elastic.co/elasticsearch/elasticsearch:8.10.0
```

**Initialize Index:**
```javascript
const SearchService = require('./services/SearchService');
await SearchService.initializeIndex();
```

---

### 6. WebSocket (Real-time Notifications)

```env
# WebSocket Configuration
WEBSOCKET_ENABLED=true
WEBSOCKET_CORS_ORIGIN=http://localhost:3000
```

Already integrated in `server.js`. No additional setup needed!

---

## Database Setup

### PostgreSQL Installation

**Windows:**
```bash
# Download installer from https://www.postgresql.org/download/windows/
# Or use Chocolatey:
choco install postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**macOS:**
```bash
# Using Homebrew
brew install postgresql@15
brew services start postgresql@15
```

### Initialize Database

```bash
# Using npm script
npm run migrate

# Or manually:
psql -U postgres -h localhost -d postgres -f src/models/schema-init.sql
```

### Connection Test

```bash
# Test connection
psql -U postgres -h localhost -d educms_db -c "SELECT NOW();"
```

---

## Testing

### Run All Tests

```bash
# Run tests with coverage
npm test

# Run tests in watch mode
npm test:watch

# Run specific test file
npm test -- auth.test.js
```

### Manual Testing with cURL

```bash
# Health check
curl http://localhost:5000/health

# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username":"testuser",
    "email":"test@example.com",
    "password":"SecurePass123!",
    "first_name":"Test",
    "last_name":"User"
  }'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"SecurePass123!"
  }'

# Get articles (with result from login above)
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/v1/articles

# Get trending articles
curl http://localhost:5000/api/v1/analytics/trending?days=30
```

---

## Deployment

### Environment-Specific Configurations

**Development (.env):**
```env
NODE_ENV=development
DB_HOST=localhost
REDIS_ENABLED=false
ELASTICSEARCH_ENABLED=false
AWS_S3_ENABLED=false
```

**Production (.env.production):**
```env
NODE_ENV=production
DB_HOST=prod-db.example.com
DB_POOL_MAX=20
REDIS_ENABLED=true
ELASTICSEARCH_ENABLED=true
AWS_S3_ENABLED=true
JWT_SECRET=use_very_long_random_string_here
FRONTEND_URL=https://app.educms.com
```

### Docker Deployment

**Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["node", "server.js"]
```

**Docker Compose:**
```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DB_HOST=db
      - REDIS_HOST=redis
    depends_on:
      - db
      - redis
    volumes:
      - ./uploads:/app/uploads
      - ./logs:/app/logs

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=educms_db
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

**Deploy with Docker Compose:**
```bash
docker-compose up -d
```

### Heroku Deployment

**Procfile:**
```
web: node server.js
```

**Deploy:**
```bash
heroku create educms-api
heroku addons:create heroku-postgresql:hobby-dev
heroku addons:create heroku-redis:premium-0
git push heroku main
heroku logs --tail
```

---

## 🔒 Security Checklist

- [ ] Change all default passwords
- [ ] Set `NODE_ENV=production`
- [ ] Generate new JWT secrets
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS for specific frontend domain
- [ ] Set strong database passwords
- [ ] Enable rate limiting
- [ ] Hide error stack traces in production
- [ ] Enable Redis password protection
- [ ] Configure AWS IAM with principle of least privilege
- [ ] Enable S3 bucket encryption
- [ ] Regularly update dependencies: `npm audit fix`
- [ ] Set up monitoring and alerts
- [ ] Implement request logging and analysis

---

## Monitoring & Logs

### View Logs

```bash
# Tail combined log
tail -f logs/combined.log

# Tail error log
tail -f logs/error.log

# View with timestamp
tail -f logs/combined.log | grep "2024-01"
```

### Health Check

```bash
# Monitor API health
watch -n 5 'curl -s http://localhost:5000/health | json_pp'
```

### Performance Metrics

```bash
# Check database connections
psql -U postgres -d educms_db -c "SELECT count(*) FROM pg_stat_activity;"

# Check Redis info
redis-cli info stats
```

---

## 🆘 Troubleshooting

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
1. Verify PostgreSQL is running: `systemctl status postgresql` (Linux)
2. Check host/port in .env: `DB_HOST=localhost DB_PORT=5432`
3. Verify credentials: `psql -U postgres -h localhost`

### Redis Connection Error

```
Error: Redis connection refused
```

**Solution:**
1. Verify Redis is running: `redis-cli ping`
2. If REDIS_ENABLED=false, this is normal (graceful degradation)
3. Start Redis: `redis-server` or `docker run -d -p 6379:6379 redis`

### Elasticsearch Not Found

```
Error: Elasticsearch is not enabled
```

**Solution:**
1. Start Elasticsearch (Docker or local install)
2. Set `ELASTICSEARCH_ENABLED=true`
3. Ensure `ELASTICSEARCH_URL` is correct

### S3 Upload Fails

```
Error: The bucket does not exist
```

**Solution:**
1. Verify bucket name in AWS_S3_BUCKET
2. Verify AWS credentials are correct
3. Ensure IAM user has S3 permissions
4. Check AWS region is correct

### Email Not Sending

```
Error: connect EAUTH (SMTP authentication failed)
```

**Solution:**
1. Verify SMTP credentials in .env
2. For Gmail, use App Password (not regular password)
3. Enable "Less secure app access" if needed
4. Check SMTP_PORT (usually 587)

---

## 📈 Scaling Recommendations

### For 10k+ Users

1. **Database:**
   - Increase connection pool: `DB_POOL_MAX=30`
   - Enable read replicas
   - Add indices on frequently queried fields

2. **Cache:**
   - Use Redis for all sessions
   - Cache article queries extensively
   - Implement cache invalidation strategy

3. **Search:**
   - Use Elasticsearch with multiple nodes
   - Implement search caching
   - Use index sharding

4. **File Storage:**
   - Use AWS S3 CloudFront for CDN
   - Implement image optimization
   - Enable S3 transfer acceleration

5. **Infrastructure:**
   - Load balancing (nginx, HAProxy)
   - Horizontal scaling with Docker Swarm or Kubernetes
   - Separate services into microservices

---

## Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/documentation)
- [Elasticsearch Guide](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)
- [Socket.IO Documentation](https://socket.io/docs/)
- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

## 🤝 Support

For issues and questions:
1. Check [ADVANCED_FEATURES.md](./ADVANCED_FEATURES.md)
2. Review [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)
3. Check project logs in `./logs/`
4. Test endpoints with Swagger at `/api/v1/docs`
