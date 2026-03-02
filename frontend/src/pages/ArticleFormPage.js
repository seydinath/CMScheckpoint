import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { articlesAPI, categoriesAPI, tagsAPI } from '../services/api';
import './ArticleForm.css';

// Default categories in case API fails
const DEFAULT_CATEGORIES = [
  { id: 1, name: 'Technology' },
  { id: 2, name: 'Education' },
  { id: 3, name: 'Business' },
  { id: 4, name: 'Programming' },
  { id: 5, name: 'Web Development' },
  { id: 6, name: 'Mobile Apps' },
];

// Default tags in case API fails
const DEFAULT_TAGS = [
  { id: 1, name: 'React' },
  { id: 2, name: 'JavaScript' },
  { id: 3, name: 'Node.js' },
  { id: 4, name: 'Python' },
  { id: 5, name: 'CSS' },
  { id: 6, name: 'HTML' },
  { id: 7, name: 'Database' },
  { id: 8, name: 'API' },
  { id: 9, name: 'Security' },
  { id: 10, name: 'Performance' },
];

export default function ArticleFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [tags, setTags] = useState(DEFAULT_TAGS);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    category_id: '',
    tags: [],
    featured_image: '',
  });

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [catsRes, tagsRes] = await Promise.all([
        categoriesAPI.getAll(),
        tagsAPI.getAll(),
      ]);

      // Use API data if available, otherwise fall back to defaults
      if (catsRes.data.data && catsRes.data.data.length > 0) {
        setCategories(catsRes.data.data);
      }
      if (tagsRes.data.data && tagsRes.data.data.length > 0) {
        setTags(tagsRes.data.data);
      }

      if (id) {
        const res = await articlesAPI.getById(id);
        setFormData({
          title: res.data.title,
          content: res.data.content,
          excerpt: res.data.excerpt || '',
          category_id: res.data.category_id,
          tags: res.data.tags?.map((t) => t.id || t) || [],
          featured_image: res.data.featured_image || '',
        });
      }
    } catch (err) {
      console.error('Failed to load data:', err);
      // Use defaults already set
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleContentChange = (content) => {
    setFormData((prev) => ({ ...prev, content }));
  };

  const handleTagChange = (tagId) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter((t) => t !== tagId)
        : [...prev.tags, tagId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.title.trim()) {
        toast.error('Title is required');
        setLoading(false);
        return;
      }
      if (!formData.content.trim()) {
        toast.error('Content is required');
        setLoading(false);
        return;
      }
      if (!formData.category_id) {
        toast.error('Category is required');
        setLoading(false);
        return;
      }

      if (id) {
        await articlesAPI.update(id, formData);
        toast.success('Article updated successfully');
      } else {
        await articlesAPI.create(formData);
        toast.success('Article created successfully');
      }
      navigate('/articles');
    } catch (err) {
      console.error('Error:', err);
      toast.error(`Failed to ${id ? 'update' : 'create'} article: ${err.response?.data?.error || err.message}`);
    }
    setLoading(false);
  };

  return (
    <div className="page">
      <div className="form-header">
        <h1>{id ? 'Edit Article' : 'Create New Article'}</h1>
        <p className="form-subtitle">Fill in the details below to {id ? 'update' : 'publish'} your article</p>
      </div>

      <form onSubmit={handleSubmit} className="article-form">
        {/* Title */}
        <div className="form-row">
          <div className="form-group full-width">
            <label className="form-label required">Article Title</label>
            <input
              type="text"
              name="title"
              className="form-input form-input-lg"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter article title..."
              required
              disabled={loading}
            />
            <p className="form-hint">Give your article a clear, descriptive title</p>
          </div>
        </div>

        {/* Category and Featured Image */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label required">Category</label>
            <select
              name="category_id"
              className="form-input"
              value={formData.category_id}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="">-- Select a category --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {categories.length === 0 && (
              <p className="form-error">No categories available. <a href="/categories">Create one</a></p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Featured Image URL</label>
            <input
              type="url"
              name="featured_image"
              className="form-input"
              value={formData.featured_image}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
              disabled={loading}
            />
            {formData.featured_image && (
              <div className="image-preview">
                <img src={formData.featured_image} alt="Preview" onError={(e) => e.target.style.display = 'none'} />
              </div>
            )}
          </div>
        </div>

        {/* Excerpt */}
        <div className="form-row">
          <div className="form-group full-width">
            <label className="form-label">Excerpt (Summary)</label>
            <textarea
              name="excerpt"
              className="form-input"
              rows="2"
              value={formData.excerpt}
              onChange={handleChange}
              placeholder="Brief summary of your article (optional)"
              disabled={loading}
            />
            <p className="form-hint">{formData.excerpt.length}/200 characters</p>
          </div>
        </div>

        {/* Content */}
        <div className="form-row">
          <div className="form-group full-width">
            <label className="form-label required">Article Content</label>
            <div className="editor-wrapper">
              <ReactQuill
                value={formData.content}
                onChange={handleContentChange}
                modules={{
                  toolbar: [
                    [{ header: [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ list: 'ordered' }, { list: 'bullet' }],
                    ['blockquote', 'code-block'],
                    ['link', 'image'],
                    ['clean'],
                  ],
                }}
                theme="snow"
                readOnly={loading}
              />
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="form-row">
          <div className="form-group full-width">
            <label className="form-label">Tags</label>
            <p className="form-hint">Select multiple tags to help categorize your article</p>
            <div className="tags-grid">
              {tags.map((tag) => (
                <label key={tag.id} className="tag-checkbox">
                  <input
                    type="checkbox"
                    checked={formData.tags.includes(tag.id)}
                    onChange={() => handleTagChange(tag.id)}
                    disabled={loading}
                  />
                  <span className="tag-label">{tag.name}</span>
                </label>
              ))}
            </div>
            {formData.tags.length > 0 && (
              <div className="selected-tags">
                {formData.tags.map((tagId) => {
                  const tag = tags.find((t) => t.id === tagId);
                  return tag ? (
                    <span key={tagId} className="selected-tag">
                      {tag.name}
                      <button
                        type="button"
                        onClick={() => handleTagChange(tagId)}
                        className="tag-remove"
                      >
                        ×
                      </button>
                    </span>
                  ) : null;
                })}
              </div>
            )}
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
          >
            {loading ? (
              <>{'Saving...'}</>
            ) : (
              <>{id ? 'Update Article' : 'Publish Article'}</>
            )}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={() => navigate('/articles')}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
