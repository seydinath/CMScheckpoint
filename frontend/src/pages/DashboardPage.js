import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { analyticsAPI } from '../services/api';
import { toast } from 'react-toastify';
import './DashboardPage.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, trendingRes] = await Promise.all([
        analyticsAPI.getStats(),
        analyticsAPI.getTrendingArticles(),
      ]);
      setStats(statsRes.data);
      setTrending(trendingRes.data.data || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="page"><div className="loading-state">Loading dashboard...</div></div>;
  }

  const weeklyData = [
    { name: 'Mon', users: 64, articles: 12, views: 240 },
    { name: 'Tue', users: 78, articles: 18, views: 300 },
    { name: 'Wed', articles: 16, views: 280, users: 65 },
    { name: 'Thu', users: 87, articles: 22, views: 320 },
    { name: 'Fri', users: 95, articles: 25, views: 380 },
    { name: 'Sat', users: 72, articles: 14, views: 290 },
    { name: 'Sun', users: 58, articles: 10, views: 210 },
  ];

  const pieData = [
    { name: 'Published', value: stats?.published_articles || 0 },
    { name: 'Draft', value: stats?.draft_articles || 0 },
  ];

  const COLORS = ['#667eea', '#f093fb'];

  // Recent articles data
  const recentArticles = [
    { id: 1, title: 'Getting Started with React', author: 'John Doe', date: '2 hours ago', views: 542 },
    { id: 2, title: 'Advanced JavaScript Concepts', author: 'Jane Smith', date: '5 hours ago', views: 328 },
    { id: 3, title: 'Web Design Best Practices', author: 'Mike Johnson', date: '1 day ago', views: 215 },
  ];

  // Recent comments
  const recentComments = [
    { id: 1, author: 'Alice', content: 'Great article! Very helpful...', article: 'Getting Started with React', time: '30 min ago' },
    { id: 2, author: 'Bob', content: 'Can you elaborate more on this?', article: 'Advanced JavaScript', time: '1 hour ago' },
    { id: 3, author: 'Carol', content: 'Thanks for sharing this knowledge!', article: 'Web Design Best Practices', time: '2 hours ago' },
  ];

  return (
    <div className="page">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p className="text-muted">Welcome back! Here's what's happening with your content today.</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => navigate('/articles/new')}>
            New Article
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/users')}>
            Manage Users
          </button>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card stat-card-primary">
          <div className="stat-icon">[ARTICLES]</div>
          <div className="stat-info">
            <p className="stat-label">Total Articles</p>
            <h3 className="stat-value">{stats?.total_articles || 0}</h3>
            <p className="stat-change">+12% from last month</p>
          </div>
        </div>
        
        <div className="stat-card stat-card-success">
          <div className="stat-icon">[USERS]</div>
          <div className="stat-info">
            <p className="stat-label">Total Users</p>
            <h3 className="stat-value">{stats?.total_users || 0}</h3>
            <p className="stat-change">+5% active today</p>
          </div>
        </div>
        
        <div className="stat-card stat-card-info">
          <div className="stat-icon">[VIEWS]</div>
          <div className="stat-info">
            <p className="stat-label">Total Views</p>
            <h3 className="stat-value">{(stats?.total_views || 0).toLocaleString()}</h3>
            <p className="stat-change">+18% this week</p>
          </div>
        </div>
        
        <div className="stat-card stat-card-warning">
          <div className="stat-icon">[ENGAGEMENT]</div>
          <div className="stat-info">
            <p className="stat-label">Engagement</p>
            <h3 className="stat-value">87%</h3>
            <p className="stat-change">Very good engagement rate</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        {/* Activity Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Weekly Activity</h3>
            <span className="chart-period">Last 7 days</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#667eea" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#667eea" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="views" stroke="#667eea" fillOpacity={1} fill="url(#colorViews)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Article Status Pie */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Article Status</h3>
            <span className="chart-period">{(stats?.published_articles || 0) + (stats?.draft_articles || 0)} total</span>
          </div>
          <div className="pie-container">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Two Column Content */}
      <div className="dashboard-content">
        {/* Recent Articles */}
        <div className="card">
          <div className="card-header">
            <h3>Recent Articles</h3>
            <a href="/articles" className="card-link">View All</a>
          </div>
          <div className="recent-list">
            {recentArticles.length === 0 ? (
              <p className="text-muted text-center">No recent articles</p>
            ) : (
              recentArticles.map((article) => (
                <div key={article.id} className="recent-item">
                  <div className="recent-item-info">
                    <p className="recent-title">{article.title}</p>
                    <p className="recent-meta">{article.author} • {article.date}</p>
                  </div>
                  <div className="recent-stats">
                    <span className="recent-views">{article.views} views</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Comments */}
        <div className="card">
          <div className="card-header">
            <h3>Recent Activity</h3>
            <a href="/comments" className="card-link">View All</a>
          </div>
          <div className="recent-list">
            {recentComments.length === 0 ? (
              <p className="text-muted text-center">No recent activity</p>
            ) : (
              recentComments.map((comment) => (
                <div key={comment.id} className="activity-item">
                  <div className="activity-avatar">{comment.author.charAt(0).toUpperCase()}</div>
                  <div className="activity-info">
                    <p className="activity-author"><strong>{comment.author}</strong> commented on <strong>{comment.article}</strong></p>
                    <p className="activity-content">{comment.content}</p>
                    <p className="activity-time">{comment.time}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Trending Articles */}
      {trending.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3>🔥 Trending Articles</h3>
            <span className="card-link">Top performers</span>
          </div>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Views</th>
                  <th>Comments</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {trending.slice(0, 5).map((article, idx) => (
                  <tr key={article.id} className="trending-row">
                    <td>
                      <span className="trending-badge">{idx + 1}</span>
                      {article.title}
                    </td>
                    <td>{article.view_count || 0}</td>
                    <td>{article.comment_count || 0}</td>
                    <td>
                      <span className={`badge badge-${article.status}`}>
                        {article.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
