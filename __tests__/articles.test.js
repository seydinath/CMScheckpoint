/**
 * Article Tests
 */

const request = require('supertest');
const app = require('../server');
const Article = require('../src/models/Article');

describe('Article Endpoints', () => {
  const mockArticle = {
    id: 1,
    title: 'Test Article',
    slug: 'test-article',
    content: 'This is a test article with sufficient content length.',
    excerpt: 'Test excerpt',
    authorId: 1,
    categoryId: 1,
    status: 'published',
    visibility: 'public',
    viewCount: 10,
    readingTime: 2,
    createdAt: new Date()
  };

  describe('GET /articles', () => {
    it('should get list of articles', async () => {
      jest.spyOn(Article, 'getList').mockResolvedValueOnce({
        articles: [mockArticle],
        total: 1
      });

      const res = await request(app)
        .get('/api/v1/articles')
        .query({ page: 1, limit: 10 })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.articles).toHaveLength(1);
      expect(res.body.data.pagination).toBeDefined();
    });

    it('should filter articles by category', async () => {
      jest.spyOn(Article, 'getList').mockResolvedValueOnce({
        articles: [mockArticle],
        total: 1
      });

      const res = await request(app)
        .get('/api/v1/articles')
        .query({ categoryId: 1 })
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /articles/:id', () => {
    it('should get article by ID', async () => {
      jest.spyOn(Article, 'findById').mockResolvedValueOnce(mockArticle);
      jest.spyOn(Article, 'incrementViewCount').mockResolvedValueOnce(true);

      const res = await request(app)
        .get('/api/v1/articles/1')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(1);
    });

    it('should return 404 for non-existent article', async () => {
      jest.spyOn(Article, 'findById').mockResolvedValueOnce(null);

      const res = await request(app)
        .get('/api/v1/articles/999')
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /articles', () => {
    it('should create new article (authenticated)', async () => {
      jest.spyOn(Article, 'create').mockResolvedValueOnce({
        id: 2,
        ...mockArticle
      });

      const res = await request(app)
        .post('/api/v1/articles')
        .set('Authorization', 'Bearer valid-token')
        .send({
          title: 'New Article',
          content: 'Article content that is long enough for validation purposes.'
        })
        .expect(201);

      expect(res.body.success).toBe(true);
    });

    it('should fail without authentication', async () => {
      const res = await request(app)
        .post('/api/v1/articles')
        .send({ title: 'Test' })
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /articles/slug/:slug', () => {
    it('should get article by slug', async () => {
      jest.spyOn(Article, 'findBySlug').mockResolvedValueOnce(mockArticle);
      jest.spyOn(Article, 'incrementViewCount').mockResolvedValueOnce(true);

      const res = await request(app)
        .get('/api/v1/articles/slug/test-article')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.slug).toBe('test-article');
    });
  });
});
