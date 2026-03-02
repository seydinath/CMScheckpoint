import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { tagsAPI } from '../services/api';

export default function TagsPage() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '' });

  useEffect(() => {
    loadTags();
  }, []);

  const loadTags = async () => {
    setLoading(true);
    try {
      const res = await tagsAPI.getAll();
      setTags(res.data.data);
    } catch (err) {
      toast.error('Failed to load tags');
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await tagsAPI.update(editingId, formData);
        toast.success('Tag updated');
      } else {
        await tagsAPI.create(formData);
        toast.success('Tag created');
      }
      setFormData({ name: '' });
      setShowForm(false);
      setEditingId(null);
      loadTags();
    } catch (err) {
      toast.error('Failed to save tag');
    }
  };

  const handleEdit = (tag) => {
    setFormData({ name: tag.name });
    setEditingId(tag.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await tagsAPI.delete(id);
      toast.success('Tag deleted');
      loadTags();
    } catch (err) {
      toast.error('Failed to delete tag');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Tags</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({ name: '' });
          }}
        >
          <FiPlus size={18} /> New Tag
        </button>
      </div>

      {showForm && (
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Name *</label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ name: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormData({ name: '' });
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="loading-state">Loading...</div>
        ) : tags.length === 0 ? (
          <div className="empty-state">No tags found</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Articles</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tags.map((tag) => (
                <tr key={tag.id}>
                  <td>{tag.name}</td>
                  <td>{tag.article_count || 0}</td>
                  <td>{new Date(tag.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button onClick={() => handleEdit(tag)} title="Edit">
                        <FiEdit size={18} />
                      </button>
                      <button onClick={() => handleDelete(tag.id)} className="delete-btn" title="Delete">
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
