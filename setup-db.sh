#!/bin/bash

# =====================================================
# EduCMS Database Setup Script
# =====================================================

set -e

echo "[SETUP] EduCMS Database Setup"
echo "========================"

# Load environment variables
export $(cat .env | grep -v '#' | xargs)

# Check PostgreSQL
echo "[OK] Checking PostgreSQL installation..."
if ! command -v psql &> /dev/null; then
    echo "[ERROR] PostgreSQL not found. Please install PostgreSQL"
    exit 1
fi

# Create database user
echo "[OK] Creating database user..."
psql -U postgres -c "CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASSWORD}';" 2>/dev/null || echo "  User already exists"

# Create database
echo "[OK] Creating database..."
createdb -U postgres ${DB_NAME} 2>/dev/null || echo "  Database already exists"

# Grant privileges
echo "[OK] Granting privileges..."
psql -U postgres -d ${DB_NAME} -c "GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};"

echo ""
echo "[OK] Database setup completed!"
echo ""
echo "Next steps:"
echo "1. npm install"
echo "2. npm run dev"
echo ""
echo "API will be available at: http://localhost:${PORT}/api/${API_VERSION}"
