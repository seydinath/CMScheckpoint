#!/bin/bash

# Heroku Setup Script for EduCMS
# This script sets up a new Heroku app with all necessary configuration

set -e

echo "[SETUP] EduCMS Heroku Setup Script"
echo "================================"

# Check if Heroku CLI is installed
if ! command -v heroku &> /dev/null; then
    echo "[ERROR] Heroku CLI is not installed. Please install it first:"
    echo "   https://devcenter.heroku.com/articles/heroku-cli"
    exit 1
fi

# Variables
APP_NAME="${1:-educms-app}"
ENV="production"

echo ""
echo "[INFO] Creating Heroku app: $APP_NAME"
heroku apps:create $APP_NAME 2>/dev/null || echo "App might already exist or name taken"

echo ""
echo "[DB] Adding PostgreSQL database..."
heroku addons:create heroku-postgresql:hobby-dev -a $APP_NAME 2>/dev/null || echo "Database add-on might already exist"

echo ""
echo "[CACHE] Adding Redis for caching..."
heroku addons:create heroku-redis:premium-0 -a $APP_NAME 2>/dev/null || echo "Redis add-on might already exist"

echo ""
echo "[CONFIG] Setting environment variables..."

# Get database URL
DB_URL=$(heroku config:get DATABASE_URL -a $APP_NAME)

# Generate JWT secret (random string)
JWT_SECRET=$(openssl rand -base64 32)

# Set all required environment variables
heroku config:set -a $APP_NAME \
  NODE_ENV=$ENV \
  JWT_SECRET="$JWT_SECRET" \
  JWT_EXPIRE="7d" \
  JWT_REFRESH_EXPIRE="30d" \
  DATABASE_URL="$DB_URL" \
  CORS_ORIGIN="https://$APP_NAME.herokuapp.com,https://your-frontend-domain.com" \
  LOG_LEVEL="info" \
  API_PORT=80 \
  AWS_REGION="us-east-1" \
  ELASTICSEARCH_URL="http://localhost:9200" \
  WEBSOCKET_ENABLED="true"

echo ""
echo "[OK] Environment variables set!"
echo ""
echo "[INFO] Next steps:"
echo "1. Add your environment variables in .env.production (if needed)"
echo "2. Set sensitive variables:"
echo "   heroku config:set -a $APP_NAME AWS_ACCESS_KEY_ID=your_key AWS_SECRET_ACCESS_KEY=your_secret"
echo "3. Deploy: git push heroku main"
echo "4. View logs: heroku logs --tail -a $APP_NAME"
echo ""
echo "[COMPLETE] Setup complete!"
