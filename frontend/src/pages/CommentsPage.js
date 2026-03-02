import React, { useState, useEffect } from 'react';
import { FiCheck, FiX, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { commentsAPI } from '../services/api';
import './Pages.css';

export default function CommentsPage() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadComments();
  }, [filter]);

  const loadComments = async () => {
    setLoading(true);
    try {
      const res = await commentsAPI.getAll({ status: filter !== 'all' ? filter : undefined });
      setComments(res.data.data);
    } catch (err) {
      toast.error('Failed to load comments');
    }
    setLoading(false);
  };

  const handleApprove = async (id) => {
    try {
      await commentsAPI.approve(id);
      toast.success('Comment approved');
      loadComments();
    } catch (err) {
      toast.error('Failed to approve comment');
    }
  };

  const handleReject = async (id) => {
    try {
      await commentsAPI.reject(id);
      toast.success('Comment rejected');
      loadComments();
    } catch (err) {
      toast.error('Failed to reject comment');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await commentsAPI.delete(id);
      toast.success('Comment deleted');
      loadComments();
    } catch (err) {
      toast.error('Failed to delete comment');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Comments</h1>
      </div>

      <div className="card">
        <div className="page-controls">
          <select
            className="form-input"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ maxWidth: '200px' }}
          >
            <option value="all">All Comments</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="loading-state">Loading...</div>
        ) : comments.length === 0 ? (
          <div className="empty-state">No comments found</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Author</th>
                <th>Content</th>
                <th>Article</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {comments.map((comment) => (
                <tr key={comment.id}>
                  <td>{comment.author?.username || 'Anonymous'}</td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {comment.content}
                  </td>
                  <td>{comment.article?.title || '-'}</td>
                  <td>
                    <span className={`badge badge-${comment.status}`}>
                      {comment.status}
                    </span>
                  </td>
                  <td>{new Date(comment.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      {comment.status === 'pending' && (
                        <>
                          <button onClick={() => handleApprove(comment.id)} title="Approve">
                            <FiCheck size={18} />
                          </button>
                          <button onClick={() => handleReject(comment.id)} title="Reject">
                            <FiX size={18} />
                          </button>
                        </>
                      )}
                      <button onClick={() => handleDelete(comment.id)} className="delete-btn" title="Delete">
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
