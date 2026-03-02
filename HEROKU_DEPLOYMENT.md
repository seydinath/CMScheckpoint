# Heroku Deployment Guide for EduCMS

## Overview

This guide walks you through deploying your EduCMS backend and frontend to Heroku.

## Prerequisites

- Heroku CLI installed: https://devcenter.heroku.com/articles/heroku-cli
- Heroku account: https://www.heroku.com
- Git repository initialized
- Node.js and npm installed

## Backend Deployment

### Step 1: Create Heroku App

```bash
heroku apps:create educms-app
# or with a custom name
heroku apps:create my-educms-backend
```

### Step 2: Add Database Add-ons

#### PostgreSQL
```bash
heroku addons:create heroku-postgresql:hobby-dev -a educms-app
```

#### Redis (for caching)
```bash
heroku addons:create heroku-redis:premium-0 -a educms-app
```

### Step 3: Configure Environment Variables

```bash
# Generate a secure JWT secret
JWT_SECRET=$(openssl rand -base64 32)

# Set environment variables
heroku config:set -a educms-app \
  NODE_ENV=production \
  JWT_SECRET="$JWT_SECRET" \
  JWT_EXPIRE="7d" \
  JWT_REFRESH_EXPIRE="30d" \
  CORS_ORIGIN="https://your-frontend-domain.com" \
  LOG_LEVEL="info" \
  AWS_REGION="us-east-1"
```

### Step 4: Set Sensitive Variables

For AWS S3 access:
```bash
heroku config:set -a educms-app \
  AWS_ACCESS_KEY_ID=your_access_key \
  AWS_SECRET_ACCESS_KEY=your_secret_key \
  AWS_S3_BUCKET=your-bucket-name
```

For Email Service:
```bash
heroku config:set -a educms-app \
  SMTP_HOST=smtp.gmail.com \
  SMTP_PORT=587 \
  SMTP_USER=your-email@gmail.com \
  SMTP_PASS=your-app-specific-password
```

### Step 5: Deploy

```bash
# Add Heroku remote
heroku git:remote -a educms-app

# Deploy
git push heroku main
```

### Step 6: Run Migrations

```bash
heroku run npm run migrate -a educms-app
```

### Step 7: Verify Deployment

```bash
# View logs
heroku logs --tail -a educms-app

# Test health endpoint
curl https://educms-app.herokuapp.com/api/v1/health
```

## Frontend Deployment

### Option 1: Deploy to Heroku with buildpack

```bash
# Create frontend app
heroku apps:create educms-frontend

# Add Node.js buildpack
heroku buildpacks:add heroku/nodejs -a educms-frontend

# Set frontend API URL
heroku config:set -a educms-frontend \
  REACT_APP_API_URL=https://educms-app.herokuapp.com/api/v1

# Deploy
cd frontend
git subtree push --prefix frontend heroku main
```

### Option 2: Deploy to Vercel (Recommended for React)

```bash
npm i -g vercel
cd frontend
vercel --prod
```

### Option 3: Deploy to Netlify

1. Connect your GitHub repo to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `build`
4. Add environment variable:
   - `REACT_APP_API_URL`: `https://educms-app.herokuapp.com/api/v1`

## Environment Variables Reference

### Backend Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `production` |
| `JWT_SECRET` | JWT signing key | (generate with `openssl rand -base64 32`) |
| `DATABASE_URL` | PostgreSQL connection | Auto-set by Heroku |
| `REDIS_URL` | Redis connection | Auto-set by Heroku |
| `CORS_ORIGIN` | Allowed origins | `https://frontend.com` |

### Backend Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `JWT_EXPIRE` | Access token expiry | `7d` |
| `JWT_REFRESH_EXPIRE` | Refresh token expiry | `30d` |
| `LOG_LEVEL` | Logging level | `info` |
| `API_PORT` | Server port | `80` |
| `AWS_ACCESS_KEY_ID` | AWS credentials | - |
| `AWS_SECRET_ACCESS_KEY` | AWS credentials | - |
| `AWS_S3_BUCKET` | S3 bucket name | - |

### Frontend Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API URL | `https://educms-app.herokuapp.com/api/v1` |

## Monitoring & Logs

### View Real-time Logs
```bash
heroku logs --tail -a educms-app
```

### View Specific Number of Logs
```bash
heroku logs -n 100 -a educms-app
```

### View Logs from Specific Dyno
```bash
heroku logs -d web -a educms-app
```

## Scaling

### Upgrade Database
```bash
# View current plan
heroku addons:info heroku-postgresql -a educms-app

# Upgrade
heroku addons:upgrade heroku-postgresql:standard-0 -a educms-app
```

### Scale Web Dynos
```bash
# Currently running (free tier = 1)
heroku ps -a educms-app

# Scale to 2 dynos
heroku ps:scale web=2 -a educms-app
```

## Database Management

### Run Migrations
```bash
heroku run npm run migrate -a educms-app
```

### Access Database Console
```bash
heroku pg:psql -a educms-app
```

### Backup Database
```bash
heroku pg:backups:capture -a educms-app
```

### Restore Database
```bash
heroku pg:backups:restore <backup_id> -a educms-app
```

## Troubleshooting

### App Crashes on Startup
```bash
# Check logs
heroku logs --tail -a educms-app

# Check for common issues
heroku run npm test -a educms-app
```

### Database Connection Error
```bash
# Verify DATABASE_URL is set
heroku config -a educms-app | grep DATABASE_URL

# Reset database
heroku pg:reset DATABASE -a educms-app
```

### Memory Issues (R14 error)
```bash
# Check memory usage
heroku ps -a educms-app

# Scale up dyno
heroku ps:type web=standard-1x -a educms-app
```

### Stuck Deployment
```bash
# Restart dyno
heroku restart -a educms-app

# Restart all dynos
heroku restart -a educms-app --all
```

## Continuous Deployment

### Enable GitHub Auto-deploy

1. Go to your Heroku app settings
2. Click "Connect to GitHub"
3. Search for your repository
4. Enable "Automatic deploys" from main branch

### CI/CD with GitHub Actions

Create `.github/workflows/heroku-deploy.yml`:

```yaml
name: Deploy to Heroku

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{ secrets.HEROKU_API_KEY }}
          heroku_app_name: educms-app
          heroku_email: your-email@example.com
```

## Security Best Practices

1. **Rotate JWT Secret Regularly**
   ```bash
   JWT_SECRET=$(openssl rand -base64 32)
   heroku config:set -a educms-app JWT_SECRET="$JWT_SECRET"
   ```

2. **Use Environment Variables for Secrets**
   - Never commit `.env` files
   - Use Heroku Config Vars for all secrets

3. **Enable CORS Correctly**
   ```bash
   heroku config:set -a educms-app \
     CORS_ORIGIN="https://your-frontend.com"
   ```

4. **Use HTTPS Only**
   - Heroku provides free SSL/TLS certificates
   - All traffic is automatically HTTPS

5. **Regular Backups**
   ```bash
   # Schedule automatic backups
   heroku pg:backups:schedule DATABASE -a educms-app
   ```

## Performance Optimization

### Enable Compression
Already set in `server.js` with helmet middleware.

### Database Indexing
```bash
# Connect to database
heroku pg:psql -a educms-app < src/config/optimize-db.sql
```

### Redis Caching
Automatically configured when Redis add-on is added.

## Cost Estimation

### Free Tier
- Web Dyno: Free (sleeps after 30 min inactivity)
- PostgreSQL: 10,000 rows max
- Redis: 30MB max

### Recommended Starter Tier
- Web Dyno: $7/month (Hobby)
- PostgreSQL: $9/month (Hobby)
- Redis: $15/month (Premium-0)
- **Total: ~$31/month**

### Production Tier (Estimated)
- Web Dyno: $50/month (Standard-1X) × 2 = $100
- PostgreSQL: $50/month (Standard-0)
- Redis: $50/month (Premium-1)
- **Total: ~$200+/month**

## Useful Commands

```bash
# General
heroku login
heroku apps
heroku apps:destroy --app educms-app
heroku config -a educms-app
heroku config:get VAR_NAME -a educms-app

# Logging
heroku logs --tail -a educms-app
heroku logs -n 50 -a educms-app

# Scaling
heroku ps -a educms-app
heroku ps:scale web=2 -a educms-app

# Database
heroku pg:info -a educms-app
heroku pg:psql -a educms-app
heroku pg:backups -a educms-app

# Environment
heroku config:set KEY=value -a educms-app
heroku config:unset KEY -a educms-app
```

## Next Steps

1. Set up GitHub Actions for CI/CD
2. Configure custom domain
3. Set up monitoring and alerting
4. Plan scaling strategy based on usage
5. Set up regular backup schedule

## Support

- Heroku Documentation: https://devcenter.heroku.com
- Node.js on Heroku: https://devcenter.heroku.com/articles/nodejs-support
- PostgreSQL on Heroku: https://devcenter.heroku.com/articles/heroku-postgresql
- Redis on Heroku: https://devcenter.heroku.com/articles/heroku-redis
