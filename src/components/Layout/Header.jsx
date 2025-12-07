import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { APP_CONSTANTS } from '../../utils/constants';

const Header = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/analysis', label: 'Analysis', icon: '🔍' },
    { path: '/history', label: 'History', icon: '📊' },
    { path: '/guide', label: 'Guide', icon: '📚' }
  ];

  return (
    <header className="app-header">
      <div className="header-container">
        <div className="logo-section">
          <Link to="/" className="logo">
            <span className="logo-icon">👁️</span>
            <div>
              <h1>EyeCheck AI</h1>
              <p className="tagline">Vision Health Screening</p>
            </div>
          </Link>
          <span className="version">v{APP_CONSTANTS.APP_VERSION}</span>
        </div>
        
        <nav className="main-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>
        
        <div className="header-actions">
          <button className="btn-icon" title="Settings">
            ⚙️
          </button>
          <button className="btn-icon" title="Help">
            ❓
          </button>
        </div>
      </div>
      
      <div className="header-warning">
        <p>⚠️ This is a screening tool only. Consult an ophthalmologist for medical diagnosis.</p>
      </div>
    </header>
  );
};

export default Header;