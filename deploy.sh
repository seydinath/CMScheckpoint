#!/bin/bash

# Deploy to Heroku Script
# This script deploys both backend and frontend to Heroku

set -e

echo "[DEPLOY] Starting Heroku Deployment..."
echo "======================================"

APP_NAME="${1:-educms-app}"
FRONTEND_APP="${2:-educms-frontend}"

# Check git status
echo ""
echo "[INFO] Checking git status..."
if ! git diff-index --quiet HEAD --; then
    echo "[WARNING] Warning: You have uncommitted changes. Commit them first."
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Deploy backend
echo ""
echo "[DEPLOY] Deploying backend to Heroku..."
git push heroku main

# Run migrations
echo ""
echo "[DB] Running database migrations..."
heroku run npm run migrate -a $APP_NAME

# Check deployment status
echo ""
echo "[CHECK] Checking deployment status..."
sleep 5

HEALTH=$(curl -s -o /dev/null -w "%{http_code}" https://$APP_NAME.herokuapp.com/api/v1/health)

if [ "$HEALTH" == "200" ]; then
    echo "[OK] Backend deployed successfully!"
    echo "   URL: https://$APP_NAME.herokuapp.com"
else
    echo "[WARNING] Health check returned status: $HEALTH"
    echo "   View logs: heroku logs --tail -a $APP_NAME"
fi

echo ""
echo "[INFO] Deploy logs:"
heroku logs -n 50 -a $APP_NAME

echo ""
echo "[COMPLETE] Deployment complete!"
