import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiMenu, FiX, FiLogOut, FiUser } from 'react-icons/fi';
import {
  FiHome,
  FiFileText,
  FiFolder,
  FiTag,
  FiMessageSquare,
  FiUsers,
  FiBarChart2,
} from 'react-icons/fi';
import { useAuthStore } from '../store/authStore';
import './Layout.css';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { logout, user } = useAuthStore((state) => ({
    logout: state.logout,
    user: state.user,
  }));
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { label: 'Dashboard', icon: FiHome, path: '/' },
    { label: 'Articles', icon: FiFileText, path: '/articles' },
    { label: 'Categories', icon: FiFolder, path: '/categories' },
    { label: 'Tags', icon: FiTag, path: '/tags' },
    { label: 'Comments', icon: FiMessageSquare, path: '/comments' },
    ...(user?.role === 'admin' ? [{ label: 'Users', icon: FiUsers, path: '/users' }] : []),
    { label: 'Analytics', icon: FiBarChart2, path: '/analytics' },
  ];

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h1 className="logo">EduCMS</h1>
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={20} />
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-item" onClick={handleLogout}>
            <FiLogOut size={20} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="layout-main">
        {/* Top Bar */}
        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>

          <div className="topbar-spacer"></div>

          <div className="topbar-user">
            <Link to="/profile" className="user-profile">
              <FiUser size={20} />
              {sidebarOpen && <span>{user?.username || 'User'}</span>}
            </Link>
          </div>
        </header>

        {/* Content */}
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
