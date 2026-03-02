/**
 * Helper Functions Tests
 */

const {
  generateSlug,
  paginate,
  getPaginationMeta,
  calculateReadingTime,
  isValidEmail,
  generatePassword,
  extractExcerpt
} = require('../src/utils/helpers');

describe('Helper Functions', () => {
  describe('generateSlug', () => {
    it('should convert text to URL-friendly slug', () => {
      const result = generateSlug('Hello World! This is a TEST');
      expect(result).toBe('hello-world-this-is-a-test');
    });

    it('should handle special characters', () => {
      const result = generateSlug('Test @ Article #123');
      expect(result).toContain('test');
    });
  });

  describe('paginate', () => {
    it('should calculate correct offset', () => {
      const result = paginate(2, 10);
      expect(result.offset).toBe(10);
      expect(result.page).toBe(2);
      expect(result.limit).toBe(10);
    });

    it('should enforce max limit', () => {
      const result = paginate(1, 200);
      expect(result.limit).toBe(100);
    });

    it('should handle invalid page', () => {
      const result = paginate(-1, 10);
      expect(result.page).toBe(1);
    });
  });

  describe('getPaginationMeta', () => {
    it('should calculate correct pagination metadata', () => {
      const result = getPaginationMeta(100, 1, 10);
      expect(result.currentPage).toBe(1);
      expect(result.totalPages).toBe(10);
      expect(result.totalItems).toBe(100);
      expect(result.hasNextPage).toBe(true);
      expect(result.hasPrevPage).toBe(false);
    });
  });

  describe('calculateReadingTime', () => {
    it('should calculate reading time correctly', () => {
      const text = 'word '.repeat(400); // 400 words
      const result = calculateReadingTime(text);
      expect(result).toBe(2); // ~400/200 = 2 minutes
    });

    it('should return minimum 1 minute', () => {
      const result = calculateReadingTime('short');
      expect(result).toBe(1);
    });
  });

  describe('isValidEmail', () => {
    it('should validate correct email', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
    });

    it('should reject invalid email', () => {
      expect(isValidEmail('invalid.email')).toBe(false);
      expect(isValidEmail('user@')).toBe(false);
    });
  });

  describe('generatePassword', () => {
    it('should generate password with correct length', () => {
      const password = generatePassword(16);
      expect(password).toHaveLength(16);
    });

    it('should generate different passwords', () => {
      const pass1 = generatePassword(12);
      const pass2 = generatePassword(12);
      expect(pass1).not.toBe(pass2);
    });
  });

  describe('extractExcerpt', () => {
    it('should extract text excerpt', () => {
      const html = '<p>This is a long text with HTML tags</p>';
      const result = extractExcerpt(html, 20);
      expect(result.length).toBeLessThanOrEqual(20);
      expect(result).not.toContain('<p>');
    });

    it('should not add ellipsis for short content', () => {
      const result = extractExcerpt('Short', 50);
      expect(result).toBe('Short');
    });
  });
});
