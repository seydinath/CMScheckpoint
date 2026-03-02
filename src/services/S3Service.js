/**
 * AWS S3 Integration Service
 * Cloud storage for media uploads
 */

const AWS = require('aws-sdk');
const logger = require('../utils/logger');

let s3Client = null;

// Initialize S3 client if enabled
if (process.env.AWS_S3_ENABLED === 'true') {
  s3Client = new AWS.S3({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION || 'us-east-1'
  });

  logger.info('[OK] AWS S3 client initialized');
}

class S3Service {
  /**
   * Upload file to S3
   * @param {Buffer} fileBuffer - File content as buffer
   * @param {string} fileName - File name
   * @param {string} mimeType - MIME type
   * @param {string} folder - Folder path in S3
   * @returns {Promise<Object>} S3 upload result
   */
  static async uploadFile(fileBuffer, fileName, mimeType, folder = 'general') {
    if (!s3Client) {
      throw new Error('AWS S3 is not enabled');
    }

    try {
      const key = `${folder}/${Date.now()}-${fileName}`;

      const params = {
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
        Body: fileBuffer,
        ContentType: mimeType,
        ACL: 'public-read',
        Metadata: {
          'uploadedAt': new Date().toISOString()
        }
      };

      const result = await s3Client.upload(params).promise();

      logger.info(`✓ File uploaded to S3: ${key}`);

      return {
        key: result.Key,
        url: result.Location,
        bucket: result.Bucket,
        etag: result.ETag
      };
    } catch (error) {
      logger.error(`S3 upload error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete file from S3
   * @param {string} key - S3 object key
   * @returns {Promise<boolean>}
   */
  static async deleteFile(key) {
    if (!s3Client) {
      throw new Error('AWS S3 is not enabled');
    }

    try {
      const params = {
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key
      };

      await s3Client.deleteObject(params).promise();

      logger.info(`✓ File deleted from S3: ${key}`);
      return true;
    } catch (error) {
      logger.error(`S3 delete error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get file from S3
   * @param {string} key - S3 object key
   * @returns {Promise<Buffer>}
   */
  static async getFile(key) {
    if (!s3Client) {
      throw new Error('AWS S3 is not enabled');
    }

    try {
      const params = {
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key
      };

      const data = await s3Client.getObject(params).promise();
      return data.Body;
    } catch (error) {
      logger.error(`S3 get error: ${error.message}`);
      throw error;
    }
  }

  /**
   * List files in S3 folder
   * @param {string} folder - Folder path
   * @param {number} maxKeys - Maximum number of keys to return
   * @returns {Promise<Array>}
   */
  static async listFiles(folder, maxKeys = 100) {
    if (!s3Client) {
      throw new Error('AWS S3 is not enabled');
    }

    try {
      const params = {
        Bucket: process.env.AWS_S3_BUCKET,
        Prefix: folder,
        MaxKeys: maxKeys
      };

      const result = await s3Client.listObjectsV2(params).promise();

      return result.Contents || [];
    } catch (error) {
      logger.error(`S3 list error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate pre-signed URL for direct upload
   * @param {string} key - S3 object key
   * @param {number} expiresIn - Expiration time in seconds
   * @returns {Promise<string>} Pre-signed URL
   */
  static async getPreSignedUrl(key, expiresIn = 3600) {
    if (!s3Client) {
      throw new Error('AWS S3 is not enabled');
    }

    try {
      const params = {
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
        Expires: expiresIn
      };

      const url = await s3Client.getSignedUrlPromise('putObject', params);
      return url;
    } catch (error) {
      logger.error(`S3 pre-signed URL error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Check if S3 is enabled
   * @returns {boolean}
   */
  static isEnabled() {
    return s3Client !== null;
  }
}

module.exports = S3Service;
