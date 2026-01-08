import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/transactions" className="navbar-logo">
          Team Fund Manager
        </Link>

        <div className="navbar-menu">
          <Link to="/transactions" className="navbar-link">
            Transactions
          </Link>

          {isAdmin() && (
            <>
              <Link to="/admin" className="navbar-link">
                Admin Dashboard
              </Link>
              <Link to="/users" className="navbar-link">
                Users
              </Link>
            </>
          )}

          <div className="navbar-user">
            <span className="user-info">
              {user.username} ({user.role})
            </span>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
