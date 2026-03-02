import React, { useState, useEffect } from 'react';
import { FiEdit, FiTrash2, FiLock } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { usersAPI } from '../services/api';
import './Pages.css';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editRole, setEditRole] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await usersAPI.getAll();
      setUsers(res.data.data);
    } catch (err) {
      toast.error('Failed to load users');
    }
    setLoading(false);
  };

  const handleEditRole = (user) => {
    setEditingId(user.id);
    setEditRole(user.role);
  };

  const handleSaveRole = async (id) => {
    try {
      await usersAPI.updateRole(id, { role: editRole });
      toast.success('User role updated');
      setEditingId(null);
      loadUsers();
    } catch (err) {
      toast.error('Failed to update user role');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await usersAPI.updateStatus(id, { status: currentStatus === 'active' ? 'inactive' : 'active' });
      toast.success('User status updated');
      loadUsers();
    } catch (err) {
      toast.error('Failed to update user status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await usersAPI.delete(id);
      toast.success('User deleted');
      loadUsers();
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  return (
    <div className="page">
      <h1>Users</h1>

      <div className="card">
        {loading ? (
          <div className="loading-state">Loading...</div>
        ) : users.length === 0 ? (
          <div className="empty-state">No users found</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>
                    {editingId === user.id ? (
                      <select
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value)}
                      >
                        <option value="subscriber">Subscriber</option>
                        <option value="author">Author</option>
                        <option value="editor">Editor</option>
                        <option value="admin">Admin</option>
                      </select>
                    ) : (
                      <span className={`badge badge-${user.role}`}>{user.role}</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge badge-${user.status}`}>{user.status}</span>
                  </td>
                  <td>{new Date(user.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      {editingId === user.id ? (
                        <>
                          <button
                            onClick={() => handleSaveRole(user.id)}
                            title="Save"
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            title="Cancel"
                          >
                            ✕
                          </button>
                        </>
                      ) : (
                        <button onClick={() => handleEditRole(user)} title="Edit">
                          <FiEdit size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => handleToggleStatus(user.id, user.status)}
                        title="Toggle Status"
                      >
                        <FiLock size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="delete-btn"
                        title="Delete"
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
