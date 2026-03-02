/**
 * Validation Middleware
 */

const { body, validationResult, query } = require('express-validator');
const logger = require('../utils/logger');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn(`Validation error: ${JSON.stringify(errors.array())}`);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

const userValidation = {
  register: [
    body('email').isEmail().normalizeEmail(),
    body('username').isLength({ min: 3, max: 50 }).trim().escape(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('firstName').optional().trim().escape(),
    body('lastName').optional().trim().escape()
  ],
  login: [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ],
  updateProfile: [
    body('firstName').optional().trim().escape(),
    body('lastName').optional().trim().escape(),
    body('phone').optional().isMobilePhone(),
    body('bio').optional().trim().isLength({ max: 500 })
  ]
};

const articleValidation = {
  create: [
    body('title').notEmpty().isLength({ min: 5, max: 255 }).trim().escape(),
    body('content').notEmpty().isLength({ min: 50 }).trim(),
    body('excerpt').optional().trim().isLength({ max: 500 }),
    body('categoryId').optional().isInt(),
    body('metaDescription').optional().isLength({ max: 160 }),
    body('metaKeywords').optional().isLength({ max: 255 }),
    body('seoTitle').optional().isLength({ max: 60 })
  ],
  update: [
    body('title').optional().isLength({ min: 5, max: 255 }).trim().escape(),
    body('content').optional().isLength({ min: 50 }).trim(),
    body('excerpt').optional().trim().isLength({ max: 500 }),
    body('categoryId').optional().isInt()
  ]
};

const categoryValidation = {
  create: [
    body('name').notEmpty().isLength({ min: 2, max: 100 }).trim().escape(),
    body('description').optional().trim().isLength({ max: 500 }),
    body('color').optional().matches(/^#[0-9A-F]{6}$/i)
  ]
};

const commentValidation = {
  create: [
    body('content').notEmpty().isLength({ min: 2, max: 2000 }).trim(),
    body('authorName').notEmpty().isLength({ min: 2, max: 100 }).trim().escape(),
    body('authorEmail').isEmail().normalizeEmail(),
    body('rating').optional().isInt({ min: 1, max: 5 })
  ]
};

const tagValidation = {
  create: [
    body('name').notEmpty().isLength({ min: 2, max: 100 }).trim().escape(),
    body('description').optional().trim().isLength({ max: 500 })
  ]
};

const paginationValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
];

module.exports = {
  validate,
  userValidation,
  articleValidation,
  categoryValidation,
  commentValidation,
  tagValidation,
  paginationValidation
};
