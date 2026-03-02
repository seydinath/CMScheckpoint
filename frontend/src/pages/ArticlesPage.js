import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit, FiTrash2, FiEye } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { articlesAPI } from '../services/api';
import './Pages.css';

export default function ArticlesPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadArticles();
  }, [page, search]);

  const loadArticles = async () => {
    setLoading(true);
    try {
      const res = await articlesAPI.getAll({ page, limit: 10, search });
      setArticles(res.data.data);
    } catch (err) {
      toast.error('Failed to load articles');
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;

    try {
      await articlesAPI.delete(id);
      toast.success('Article deleted');
      loadArticles();
    } catch (err) {
      toast.error('Failed to delete article');
    }
  };

  const handlePublish = async (id) => {
    try {
      await articlesAPI.publish(id);
      toast.success('Article published');
      loadArticles();
    } catch (err) {
      toast.error('Failed to publish article');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Articles</h1>
          <p className="text-muted">Manage your content</p>
        </div>
        <Link to="/articles/new" className="btn btn-primary">
          <FiPlus size={18} /> New Article
        </Link>
      </div>

      <div className="card">
        <div className="page-controls">
          <input
            type="text"
            placeholder="Search articles..."
            className="form-input"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{ maxWidth: '300px' }}
          />
        </div>

        {loading ? (
          <div className="loading-state">Loading...</div>
        ) : articles.length === 0 ? (
          <div className="empty-state">No articles found</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Status</th>
                <th>Views</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article.id}>
                  <td>{article.title}</td>
                  <td>{article.author?.username || 'Unknown'}</td>
                  <td>
                    <span className={`badge badge-${article.status}`}>
                      {article.status}
                    </span>
                  </td>
                  <td>{article.view_count}</td>
                  <td>{new Date(article.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <Link to={`/articles/${article.id}/edit`} title="Edit">
                        <FiEdit size={18} />
                      </Link>
                      {article.status === 'draft' && (
                        <button
                          onClick={() => handlePublish(article.id)}
                          title="Publish"
                        >
                          <FiEye size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(article.id)}
                        title="Delete"
                        className="delete-btn"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
