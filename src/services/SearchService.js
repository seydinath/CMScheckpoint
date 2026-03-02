/**
 * Elasticsearch Search Service
 * Full-text search capabilities for articles
 */

const { Client } = require('@elastic/elasticsearch');
const logger = require('../utils/logger');

let elasticClient = null;

// Initialize Elasticsearch client if enabled
if (process.env.ELASTICSEARCH_ENABLED === 'true') {
  elasticClient = new Client({
    node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200'
  });

  // Test connection
  elasticClient.ping()
    .then(() => {
      logger.info('[OK] Elasticsearch client connected');
    })
    .catch((error) => {
      logger.warn(`Elasticsearch connection error: ${error.message}`);
    });
}

class SearchService {
  /**
   * Index article for full-text search
   * @param {Object} article - Article object
   * @returns {Promise<boolean>}
   */
  static async indexArticle(article) {
    if (!elasticClient) {
      return false; // Fail silently if ES not enabled
    }

    try {
      const document = {
        id: article.id,
        title: article.title,
        content: article.content,
        excerpt: article.excerpt,
        slug: article.slug,
        author_id: article.author_id,
        category_id: article.category_id,
        status: article.status,
        published_at: article.published_at,
        created_at: article.created_at,
        meta_description: article.meta_description,
        meta_keywords: article.meta_keywords,
        tags: article.tags || [],
        view_count: article.view_count,
        reading_time: article.reading_time
      };

      await elasticClient.index({
        index: 'articles',
        id: String(article.id),
        body: document
      });

      logger.debug(`✓ Article indexed: ${article.id}`);
      return true;
    } catch (error) {
      logger.error(`Elasticsearch indexing error: ${error.message}`);
      return false;
    }
  }

  /**
   * Update article index
   * @param {number} articleId - Article ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<boolean>}
   */
  static async updateArticleIndex(articleId, updates) {
    if (!elasticClient) return false;

    try {
      await elasticClient.update({
        index: 'articles',
        id: String(articleId),
        body: {
          doc: updates
        }
      });

      logger.debug(`✓ Article index updated: ${articleId}`);
      return true;
    } catch (error) {
      logger.error(`Elasticsearch update error: ${error.message}`);
      return false;
    }
  }

  /**
   * Delete article from index
   * @param {number} articleId - Article ID
   * @returns {Promise<boolean>}
   */
  static async deleteArticleIndex(articleId) {
    if (!elasticClient) return false;

    try {
      await elasticClient.delete({
        index: 'articles',
        id: String(articleId)
      });

      logger.debug(`✓ Article removed from index: ${articleId}`);
      return true;
    } catch (error) {
      logger.error(`Elasticsearch delete error: ${error.message}`);
      return false;
    }
  }

  /**
   * Search articles
   * @param {string} query - Search query
   * @param {Object} options - Search options (filters, pagination)
   * @returns {Promise<Object>} Search results
   */
  static async searchArticles(query, options = {}) {
    if (!elasticClient) {
      throw new Error('Elasticsearch is not enabled');
    }

    try {
      const {
        status = 'published',
        category_id = null,
        author_id = null,
        from = 0,
        size = 20,
        sort = '_score'
      } = options;

      // Build must clauses
      const must = [];

      if (status) {
        must.push({ term: { status } });
      }

      if (category_id) {
        must.push({ term: { category_id } });
      }

      if (author_id) {
        must.push({ term: { author_id } });
      }

      // Multi-field query
      const searchQuery = {
        multi_match: {
          query,
          fields: ['title^3', 'meta_description^2', 'content', 'excerpt', 'tags'],
          fuzziness: 'AUTO'
        }
      };

      const response = await elasticClient.search({
        index: 'articles',
        body: {
          query: {
            bool: {
              must: [searchQuery, ...must]
            }
          },
          from,
          size,
          sort: [sort]
        }
      });

      // Format results
      const articles = response.body.hits.hits.map((hit) => ({
        ...hit._source,
        score: hit._score
      }));

      return {
        total: response.body.hits.total.value,
        articles,
        page: Math.floor(from / size) + 1,
        pages: Math.ceil(response.body.hits.total.value / size)
      };
    } catch (error) {
      logger.error(`Elasticsearch search error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Suggest search terms (autocomplete)
   * @param {string} prefix - Search prefix
   * @param {number} size - Number of suggestions
   * @returns {Promise<Array>}
   */
  static async suggestTerms(prefix, size = 10) {
    if (!elasticClient) return [];

    try {
      const response = await elasticClient.search({
        index: 'articles',
        body: {
          suggest: {
            article_suggest: {
              prefix,
              completion: {
                field: 'title.completion',
                size,
                skip_duplicates: true
              }
            }
          }
        }
      });

      const suggestions = response.body.suggest.article_suggest[0].options.map(
        (option) => option.text
      );

      return suggestions;
    } catch (error) {
      logger.error(`Elasticsearch suggest error: ${error.message}`);
      return [];
    }
  }

  /**
   * Get trending articles
   * @param {number} days - Days to consider
   * @param {number} limit - Limit results
   * @returns {Promise<Array>}
   */
  static async getTrendingArticles(days = 7, limit = 10) {
    if (!elasticClient) return [];

    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - days);

      const response = await elasticClient.search({
        index: 'articles',
        body: {
          query: {
            bool: {
              must: [
                { term: { status: 'published' } },
                { range: { published_at: { gte: sevenDaysAgo } } }
              ]
            }
          },
          sort: [{ view_count: { order: 'desc' } }],
          size: limit
        }
      });

      return response.body.hits.hits.map((hit) => hit._source);
    } catch (error) {
      logger.error(`Elasticsearch trending error: ${error.message}`);
      return [];
    }
  }

  /**
   * Initialize index with mappings
   * @returns {Promise<boolean>}
   */
  static async initializeIndex() {
    if (!elasticClient) return false;

    try {
      // Check if index exists
      const indexExists = await elasticClient.indices.exists({ index: 'articles' });

      if (!indexExists.body) {
        await elasticClient.indices.create({
          index: 'articles',
          body: {
            settings: {
              number_of_shards: 1,
              number_of_replicas: 0
            },
            mappings: {
              properties: {
                id: { type: 'keyword' },
                title: {
                  type: 'text',
                  fields: {
                    completion: { type: 'completion' }
                  }
                },
                content: { type: 'text' },
                excerpt: { type: 'text' },
                slug: { type: 'keyword' },
                author_id: { type: 'keyword' },
                category_id: { type: 'keyword' },
                status: { type: 'keyword' },
                published_at: { type: 'date' },
                created_at: { type: 'date' },
                meta_description: { type: 'text' },
                meta_keywords: { type: 'keyword' },
                tags: { type: 'keyword' },
                view_count: { type: 'integer' },
                reading_time: { type: 'integer' }
              }
            }
          }
        });

        logger.info('✓ Elasticsearch articles index created');
      }

      return true;
    } catch (error) {
      logger.error(`Elasticsearch index creation error: ${error.message}`);
      return false;
    }
  }

  /**
   * Check if Elasticsearch is enabled
   * @returns {boolean}
   */
  static isEnabled() {
    return elasticClient !== null;
  }
}

module.exports = SearchService;
