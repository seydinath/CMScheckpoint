import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { toast } from 'react-toastify';
import { analyticsAPI } from '../services/api';
import './Pages.css';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('7days');

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await analyticsAPI.getDetailedStats({ period });
      setData(res.data);
    } catch (err) {
      toast.error('Failed to load analytics');
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="page"><div className="loading-state">Loading analytics...</div></div>;
  }

  const chartData = [
    { date: 'Mon', views: 240, users: 100, comments: 20 },
    { date: 'Tue', views: 300, users: 120, comments: 25 },
    { date: 'Wed', views: 280, users: 110, comments: 22 },
    { date: 'Thu', views: 320, users: 140, comments: 30 },
    { date: 'Fri', views: 380, users: 160, comments: 35 },
    { date: 'Sat', views: 320, users: 130, comments: 28 },
    { date: 'Sun', views: 290, users: 120, comments: 24 },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <h1>Analytics</h1>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="form-input"
          style={{ maxWidth: '150px' }}
        >
          <option value="7days">Last 7 days</option>
          <option value="30days">Last 30 days</option>
          <option value="90days">Last 90 days</option>
        </select>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Views</h3>
          <p className="stat-value">{(data?.total_views || 0).toLocaleString()}</p>
        </div>
        <div className="stat-card">
          <h3>Unique Users</h3>
          <p className="stat-value">{data?.unique_users || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Total Comments</h3>
          <p className="stat-value">{data?.total_comments || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Avg. Session</h3>
          <p className="stat-value">{(data?.avg_session || 0).toFixed(1)}m</p>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Views & Users Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="views" stroke="#667eea" />
              <Line type="monotone" dataKey="users" stroke="#f093fb" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Comments Activity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="comments" fill="#667eea" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3>Top Articles</h3>
        {data?.top_articles && data.top_articles.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Views</th>
                <th>Engagement</th>
                <th>Top Article</th>
              </tr>
            </thead>
            <tbody>
              {data.top_articles.map((article, idx) => (
                <tr key={idx}>
                  <td>{article.title}</td>
                  <td>{article.views}</td>
                  <td>{article.engagement}%</td>
                  <td>{idx === 0 ? '🌟' : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-muted">No data available</p>
        )}
      </div>
    </div>
  );
}
