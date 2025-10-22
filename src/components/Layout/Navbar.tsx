import React from 'react';
import './Navbar.css';

const Navbar: React.FC = () => {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h1>DevSolutions Inventory</h1>
      </div>
      <div className="navbar-actions">
        <div className="user-info">
          <span>Admin</span>
          <div className="user-avatar">
            <i className="fas fa-user"></i>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;