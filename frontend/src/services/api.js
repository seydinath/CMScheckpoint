import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle token expiration
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(`${API_URL}/auth/refresh-token`, {
          refreshToken,
        });

        localStorage.setItem('accessToken', response.data.data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${response.data.data.accessToken}`;

        return apiClient(originalRequest);
      } catch (err) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => apiClient.post('/auth/register', userData),
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  getCurrentUser: () => apiClient.get('/auth/me'),
  changePassword: (data) => apiClient.post('/auth/change-password', data),
};

// Articles API
export const articlesAPI = {
  getAll: (params) => apiClient.get('/articles', { params }),
  getById: (id) => apiClient.get(`/articles/${id}`),
  getBySlug: (slug) => apiClient.get(`/articles/slug/${slug}`),
  create: (data) => apiClient.post('/articles', data),
  update: (id, data) => apiClient.put(`/articles/${id}`, data),
  delete: (id) => apiClient.delete(`/articles/${id}`),
  publish: (id) => apiClient.post(`/articles/${id}/publish`, {}),
  getUserArticles: () => apiClient.get('/articles/user/me'),
};

// Categories API
export const categoriesAPI = {
  getAll: () => apiClient.get('/categories'),
  getById: (id) => apiClient.get(`/categories/${id}`),
  getTree: () => apiClient.get('/categories/tree'),
  create: (data) => apiClient.post('/categories', data),
  update: (id, data) => apiClient.put(`/categories/${id}`, data),
  delete: (id) => apiClient.delete(`/categories/${id}`),
};

// Tags API
export const tagsAPI = {
  getAll: () => apiClient.get('/tags'),
  getPopular: () => apiClient.get('/tags/popular'),
  getById: (id) => apiClient.get(`/tags/${id}`),
  create: (data) => apiClient.post('/tags', data),
  update: (id, data) => apiClient.put(`/tags/${id}`, data),
  delete: (id) => apiClient.delete(`/tags/${id}`),
};

// Comments API
export const commentsAPI = {
  getAll: (params) => apiClient.get('/comments', { params }),
  getByArticle: (articleId) => apiClient.get(`/comments/article/${articleId}`),
  create: (data) => apiClient.post('/comments', data),
  update: (id, data) => apiClient.put(`/comments/${id}`, data),
  updateStatus: (id, status) => apiClient.post(`/comments/${id}/status`, { status }),
  approve: (id) => apiClient.post(`/comments/${id}/approve`, {}),
  reject: (id) => apiClient.post(`/comments/${id}/reject`, {}),
  delete: (id) => apiClient.delete(`/comments/${id}`),
  getPending: () => apiClient.get('/comments/pending'),
};

// Media API
export const mediaAPI = {
  upload: (formData) =>
    apiClient.post('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getById: (id) => apiClient.get(`/media/${id}`),
  delete: (id) => apiClient.delete(`/media/${id}`),
  getRecent: () => apiClient.get('/media/user/recent'),
};

// Users API
export const usersAPI = {
  getProfile: () => apiClient.get('/users/me'),
  updateProfile: (data) => apiClient.put('/users/me', data),
  changePassword: (data) => apiClient.post('/users/change-password', data),
  getAll: (params) => apiClient.get('/users', { params }),
  getById: (id) => apiClient.get(`/users/${id}`),
  updateRole: (id, data) => apiClient.put(`/users/${id}/role`, data),
  updateStatus: (id, data) => apiClient.put(`/users/${id}/status`, data),
  delete: (id) => apiClient.delete(`/users/${id}`),
};

// Analytics API
export const analyticsAPI = {
  getStats: () => apiClient.get('/analytics/stats'),
  getTrendingArticles: (params) => apiClient.get('/analytics/trending', { params }),
  getDetailedStats: (params) => apiClient.get('/analytics/detailed', { params }),
  getArticleStats: (id) => apiClient.get(`/analytics/articles/${id}`),
  getDashboard: () => apiClient.get('/analytics/dashboard'),
  getMostCommented: (params) => apiClient.get('/analytics/most-commented', { params }),
  getTopCategories: () => apiClient.get('/analytics/top-categories'),
  getTopTags: () => apiClient.get('/analytics/top-tags'),
};

export default apiClient;
