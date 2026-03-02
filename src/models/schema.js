/**
 * Database Schema and Initialization
 * Creates all tables for EduCMS
 */

const { pool } = require('../config/database');
const logger = require('../utils/logger');

const initializeDatabase = async () => {
  try {
    logger.info('Initializing database schema...');

    // Create USERS table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        username VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        avatar_url TEXT,
        role VARCHAR(50) DEFAULT 'subscriber',
        status VARCHAR(50) DEFAULT 'active',
        email_verified BOOLEAN DEFAULT false,
        phone VARCHAR(20),
        bio TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP,
        deleted_at TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_username (username),
        INDEX idx_role (role)
      );
    `);
    logger.info('✓ Users table created');

    // Create CATEGORIES table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        parent_id INT REFERENCES categories(id),
        color VARCHAR(7),
        icon VARCHAR(100),
        position INT DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_by INT REFERENCES users(id),
        INDEX idx_slug (slug),
        INDEX idx_parent_id (parent_id)
      );
    `);
    logger.info('✓ Categories table created');

    // Create TAGS table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tags (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        description TEXT,
        color VARCHAR(7),
        post_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_slug (slug),
        INDEX idx_name (name)
      );
    `);
    logger.info('✓ Tags table created');

    // Create ARTICLES table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS articles (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        content TEXT NOT NULL,
        excerpt TEXT,
        featured_image_id INT,
        category_id INT REFERENCES categories(id),
        author_id INT NOT NULL REFERENCES users(id),
        status VARCHAR(50) DEFAULT 'draft',
        visibility VARCHAR(50) DEFAULT 'private',
        reading_time INT,
        view_count INT DEFAULT 0,
        comment_count INT DEFAULT 0,
        is_featured BOOLEAN DEFAULT false,
        published_at TIMESTAMP,
        scheduled_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP,
        meta_description VARCHAR(160),
        meta_keywords VARCHAR(255),
        seo_title VARCHAR(60),
        INDEX idx_slug (slug),
        INDEX idx_author_id (author_id),
        INDEX idx_category_id (category_id),
        INDEX idx_status (status),
        INDEX idx_published_at (published_at)
      );
    `);
    logger.info('✓ Articles table created');

    // Create ARTICLE_TAGS junction table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS article_tags (
        article_id INT REFERENCES articles(id) ON DELETE CASCADE,
        tag_id INT REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (article_id, tag_id),
        INDEX idx_tag_id (tag_id)
      );
    `);
    logger.info('✓ Article_tags table created');

    // Create MEDIA table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS media (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL,
        original_filename VARCHAR(255),
        mime_type VARCHAR(100),
        file_size INT,
        url TEXT NOT NULL,
        s3_key VARCHAR(500),
        alt_text TEXT,
        title VARCHAR(255),
        description TEXT,
        width INT,
        height INT,
        uploaded_by INT REFERENCES users(id),
        folder VARCHAR(100),
        is_public BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP,
        INDEX idx_uploaded_by (uploaded_by),
        INDEX idx_created_at (created_at)
      );
    `);
    logger.info('✓ Media table created');

    // Create COMMENTS table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS comments (
        id SERIAL PRIMARY KEY,
        article_id INT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
        author_id INT REFERENCES users(id),
        author_name VARCHAR(100),
        author_email VARCHAR(255),
        content TEXT NOT NULL,
        parent_id INT REFERENCES comments(id),
        status VARCHAR(50) DEFAULT 'pending',
        rating INT CHECK (rating >= 1 AND rating <= 5),
        is_pinned BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP,
        INDEX idx_article_id (article_id),
        INDEX idx_author_id (author_id),
        INDEX idx_parent_id (parent_id),
        INDEX idx_status (status)
      );
    `);
    logger.info('✓ Comments table created');

    // Create ARTICLE_VERSIONS table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS article_versions (
        id SERIAL PRIMARY KEY,
        article_id INT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
        version_number INT,
        title VARCHAR(255),
        content TEXT,
        excerpt TEXT,
        changed_by INT REFERENCES users(id),
        change_summary TEXT,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_article_id (article_id),
        INDEX idx_version_number (version_number),
        UNIQUE(article_id, version_number)
      );
    `);
    logger.info('✓ Article_versions table created');

    // Create ANALYTICS table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS analytics (
        id SERIAL PRIMARY KEY,
        article_id INT REFERENCES articles(id) ON DELETE CASCADE,
        user_id INT REFERENCES users(id),
        ip_address VARCHAR(45),
        user_agent TEXT,
        referrer TEXT,
        session_id VARCHAR(255),
        page_views INT DEFAULT 1,
        scroll_depth DECIMAL(5,2),
        time_spent_seconds INT,
        browser VARCHAR(50),
        device_type VARCHAR(50),
        viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_article_id (article_id),
        INDEX idx_viewed_at (viewed_at)
      );
    `);
    logger.info('✓ Analytics table created');

    // Create ACTIVITY_LOG table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id),
        action VARCHAR(100) NOT NULL,
        resource_type VARCHAR(100),
        resource_id INT,
        old_value TEXT,
        new_value TEXT,
        ip_address VARCHAR(45),
        user_agent TEXT,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_user_id (user_id),
        INDEX idx_created_at (created_at)
      );
    `);
    logger.info('✓ Activity_logs table created');

    // Create NOTIFICATIONS table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(100),
        title VARCHAR(255),
        message TEXT,
        data JSONB,
        is_read BOOLEAN DEFAULT false,
        read_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_user_id (user_id),
        INDEX idx_is_read (is_read)
      );
    `);
    logger.info('✓ Notifications table created');

    // Create ROLES_PERMISSIONS table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS roles_permissions (
        id SERIAL PRIMARY KEY,
        role VARCHAR(50) NOT NULL,
        permission VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(role, permission)
      );
    `);
    logger.info('✓ Roles_permissions table created');

    // Insert default roles and permissions
    await pool.query(`
      INSERT INTO roles_permissions (role, permission) VALUES
        ('admin', 'manage_all'),
        ('admin', 'manage_users'),
        ('admin', 'manage_articles'),
        ('admin', 'manage_categories'),
        ('admin', 'manage_comments'),
        ('admin', 'view_analytics'),
        ('editor', 'edit_articles'),
        ('editor', 'publish_articles'),
        ('editor', 'manage_comments'),
        ('editor', 'view_analytics'),
        ('author', 'create_articles'),
        ('author', 'edit_own_articles'),
        ('author', 'view_own_analytics'),
        ('subscriber', 'read_articles'),
        ('subscriber', 'comment_articles')
      ON CONFLICT DO NOTHING;
    `);
    logger.info('✓ Default permissions inserted');

    logger.info('[OK] Database schema initialized successfully!');
    return true;

  } catch (error) {
    logger.error('[ERROR] Database initialization error:', error);
    throw error;
  }
};

module.exports = { initializeDatabase };
