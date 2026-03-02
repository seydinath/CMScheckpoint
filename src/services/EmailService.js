/**
 * Email Service
 * Send emails for notifications
 */

const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

let transporter = null;

// Initialize email transporter if configured
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  // Verify connection
  transporter.verify((error) => {
    if (error) {
      logger.warn(`Email transporter error: ${error.message}`);
    } else {
      logger.info('[OK] Email transporter ready');
    }
  });
}

class EmailService {
  /**
   * Send welcome email
   * @param {string} email - User email
   * @param {string} username - Username
   * @returns {Promise<boolean>}
   */
  static async sendWelcomeEmail(email, username) {
    if (!transporter) {
      logger.warn('Email service not configured');
      return false;
    }

    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@educms.com',
        to: email,
        subject: 'Welcome to EduCMS!',
        html: `
          <h1>Welcome to EduCMS!</h1>
          <p>Hello ${username},</p>
          <p>Your account has been created successfully.</p>
          <p>You can now log in to access your dashboard.</p>
          <a href="${process.env.FRONTEND_URL}/login">Login to your account</a>
          <p>Happy learning!</p>
        `
      };

      await transporter.sendMail(mailOptions);
      logger.info(`✓ Welcome email sent to ${email}`);
      return true;
    } catch (error) {
      logger.error(`Email send error: ${error.message}`);
      return false;
    }
  }

  /**
   * Send article published notification
   * @param {string} email - User email
   * @param {string} title - Article title
   * @param {string} articleUrl - Article URL
   * @returns {Promise<boolean>}
   */
  static async sendArticlePublishedEmail(email, title, articleUrl) {
    if (!transporter) return false;

    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@educms.com',
        to: email,
        subject: `New Article Published: ${title}`,
        html: `
          <h2>${title}</h2>
          <p>A new article has been published on EduCMS.</p>
          <a href="${articleUrl}">Read the article</a>
        `
      };

      await transporter.sendMail(mailOptions);
      logger.info(`✓ Article published email sent to ${email}`);
      return true;
    } catch (error) {
      logger.error(`Email send error: ${error.message}`);
      return false;
    }
  }

  /**
   * Send comment notification
   * @param {string} email - User email
   * @param {string} articleTitle - Article title
   * @param {string} articleUrl - Article URL
   * @returns {Promise<boolean>}
   */
  static async sendCommentNotificationEmail(email, articleTitle, articleUrl) {
    if (!transporter) return false;

    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@educms.com',
        to: email,
        subject: `New comment on: ${articleTitle}`,
        html: `
          <p>Someone commented on your article: ${articleTitle}</p>
          <a href="${articleUrl}#comments">View comments</a>
        `
      };

      await transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      logger.error(`Email send error: ${error.message}`);
      return false;
    }
  }

  /**
   * Send password reset email
   * @param {string} email - User email
   * @param {string} resetLink - Password reset link
   * @returns {Promise<boolean>}
   */
  static async sendPasswordResetEmail(email, resetLink) {
    if (!transporter) return false;

    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@educms.com',
        to: email,
        subject: 'Reset your EduCMS password',
        html: `
          <h2>Password Reset Request</h2>
          <p>Click the link below to reset your password:</p>
          <a href="${resetLink}">Reset Password</a>
          <p>This link will expire in 24 hours.</p>
          <p>If you didn't request this, please ignore this email.</p>
        `
      };

      await transporter.sendMail(mailOptions);
      logger.info(`✓ Password reset email sent to ${email}`);
      return true;
    } catch (error) {
      logger.error(`Email send error: ${error.message}`);
      return false;
    }
  }

  /**
   * Check if email service is available
   * @returns {boolean}
   */
  static isAvailable() {
    return transporter !== null;
  }
}

module.exports = EmailService;
