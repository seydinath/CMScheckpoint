/**
 * Media Routes
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const MediaController = require('../controllers/MediaController');
const authMiddleware = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.body.folder || 'general';
    const uploadDir = path.join(process.cwd(), process.env.UPLOAD_DIR || './uploads', folder);
    
    // Create directory if it doesn't exist
    const fs = require('fs');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = process.env.ALLOWED_FILE_TYPES?.split(',') || ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE || 5242880) }
});

// Public routes
router.get('/folder/:folder', MediaController.getByFolder);
router.get('/recent', MediaController.getRecent);
router.get('/:id', MediaController.getById);

// Protected routes
router.post('/upload', authMiddleware, upload.single('file'), MediaController.upload);
router.get('/user/media', authMiddleware, MediaController.getUserMedia);
router.put('/:id', authMiddleware, MediaController.update);
router.delete('/:id', authMiddleware, MediaController.delete);

module.exports = router;
