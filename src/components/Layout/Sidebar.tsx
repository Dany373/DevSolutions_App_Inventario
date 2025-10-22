import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar: React.FC = () => {
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: 'fas fa-tachometer-alt' },
    { path: '/inventory', label: 'Inventario', icon: 'fas fa-boxes' },
    { path: '/items', label: 'Ítems', icon: 'fas fa-cube' },
    { path: '/categories', label: 'Categorías', icon: 'fas fa-tags' },
    { path: '/warehouses', label: 'Bodegas', icon: 'fas fa-warehouse' },
    { path: '/movements', label: 'Movimientos', icon: 'fas fa-exchange-alt' },
    { path: '/reports', label: 'Reportes', icon: 'fas fa-chart-bar' },
  ];

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {menuItems.map((item) => (
            <li key={item.path} className="nav-item">
              <Link
                to={item.path}
                className={`nav-link ${
                  location.pathname === item.path ? 'active' : ''
                }`}
              >
                <i className={item.icon}></i>
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;