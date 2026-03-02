/**
 * User Model
 */

const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');
const logger = require('../utils/logger');

class User {
  static async create(userData) {
    const { email, username, password, firstName, lastName, role = 'subscriber' } = userData;
    
    try {
      const hashedPassword = await bcrypt.hash(password, process.env.BCRYPT_ROUNDS || 10);
      
      const result = await pool.query(
        `INSERT INTO users (email, username, password_hash, first_name, last_name, role)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, email, username, first_name, last_name, role, created_at`,
        [email, username, hashedPassword, firstName, lastName, role]
      );
      
      logger.info(`✓ User created: ${email}`);
      return result.rows[0];
    } catch (error) {
      logger.error(`[ERROR] Error creating user: ${error.message}`);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const result = await pool.query(
        `SELECT id, email, username, first_name, last_name, avatar_url, role, status, 
                email_verified, phone, bio, created_at, last_login
         FROM users WHERE id = $1 AND deleted_at IS NULL`,
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error finding user: ${error.message}`);
      throw error;
    }
  }

  static async findByEmail(email) {
    try {
      const result = await pool.query(
        `SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL`,
        [email]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error finding user by email: ${error.message}`);
      throw error;
    }
  }

  static async findByUsername(username) {
    try {
      const result = await pool.query(
        `SELECT id, email, username, first_name, last_name, avatar_url, role, status, created_at
         FROM users WHERE username = $1 AND deleted_at IS NULL`,
        [username]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error finding user by username: ${error.message}`);
      throw error;
    }
  }

  static async updatePassword(userId, newPassword) {
    try {
      const hashedPassword = await bcrypt.hash(newPassword, process.env.BCRYPT_ROUNDS || 10);
      
      await pool.query(
        `UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [hashedPassword, userId]
      );
      
      logger.info(`✓ Password updated for user: ${userId}`);
      return true;
    } catch (error) {
      logger.error(`Error updating password: ${error.message}`);
      throw error;
    }
  }

  static async verifyPassword(password, hashedPassword) {
    try {
      return await bcrypt.compare(password, hashedPassword);
    } catch (error) {
      logger.error(`Error verifying password: ${error.message}`);
      throw error;
    }
  }

  static async updateProfile(userId, userData) {
    const { firstName, lastName, phone, bio, avatarUrl } = userData;
    
    try {
      const result = await pool.query(
        `UPDATE users 
         SET first_name = COALESCE($1, first_name),
             last_name = COALESCE($2, last_name),
             phone = COALESCE($3, phone),
             bio = COALESCE($4, bio),
             avatar_url = COALESCE($5, avatar_url),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $6 AND deleted_at IS NULL
         RETURNING id, email, username, first_name, last_name, avatar_url, phone, bio, updated_at`,
        [firstName, lastName, phone, bio, avatarUrl, userId]
      );
      
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error updating profile: ${error.message}`);
      throw error;
    }
  }

  static async updateLastLogin(userId) {
    try {
      await pool.query(
        `UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1`,
        [userId]
      );
    } catch (error) {
      logger.error(`Error updating last login: ${error.message}`);
    }
  }

  static async getAllUsers(filters = {}, limit = 10, offset = 0) {
    try {
      let query = `SELECT id, email, username, first_name, last_name, role, status, created_at
                   FROM users WHERE deleted_at IS NULL`;
      let countQuery = `SELECT COUNT(*) FROM users WHERE deleted_at IS NULL`;
      const params = [];
      let paramIndex = 1;

      if (filters.role) {
        query += ` AND role = $${paramIndex}`;
        countQuery += ` AND role = $${paramIndex}`;
        params.push(filters.role);
        paramIndex++;
      }

      if (filters.status) {
        query += ` AND status = $${paramIndex}`;
        countQuery += ` AND status = $${paramIndex}`;
        params.push(filters.status);
        paramIndex++;
      }

      query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);

      const [users, count] = await Promise.all([
        pool.query(query, params),
        pool.query(countQuery, params.slice(0, paramIndex - 2))
      ]);

      return {
        users: users.rows,
        total: parseInt(count.rows[0].count)
      };
    } catch (error) {
      logger.error(`Error getting users: ${error.message}`);
      throw error;
    }
  }

  static async softDelete(userId) {
    try {
      await pool.query(
        `UPDATE users SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [userId]
      );
      logger.info(`✓ User soft deleted: ${userId}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting user: ${error.message}`);
      throw error;
    }
  }

  static async updateRole(userId, newRole) {
    try {
      const result = await pool.query(
        `UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $2 AND deleted_at IS NULL
         RETURNING id, role`,
        [newRole, userId]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error updating user role: ${error.message}`);
      throw error;
    }
  }

  static async updateStatus(userId, newStatus) {
    try {
      const result = await pool.query(
        `UPDATE users SET status = $1, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $2 AND deleted_at IS NULL
         RETURNING id, status`,
        [newStatus, userId]
      );
      return result.rows[0] || null;
    } catch (error) {
      logger.error(`Error updating user status: ${error.message}`);
      throw error;
    }
  }
}

module.exports = User;
