import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCartCount();
    }
  }, [isAuthenticated, location]);

  const fetchCartCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/cart', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const count = response.data.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      setCartCount(count);
    } catch (error) {
      // Silent fail
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) {
    return null;
  }

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-content" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '15px 30px',
        maxWidth: '1400px',
        margin: '0 auto'
      }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#2e7d32',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            🌿 Nature Community
          </h1>
        </Link>
        
        <div style={{
          display: 'flex',
          gap: '5px',
          alignItems: 'center'
        }}>
          <NavLink to="/" active={isActive('/')} emoji="🏠">Home</NavLink>
          <NavLink to="/search" active={isActive('/search')} emoji="🔍">Search</NavLink>
          <NavLink to="/marketplace" active={isActive('/marketplace')} emoji="🛒">Shop</NavLink>
          <NavLink to="/chatrooms" active={isActive('/chatrooms') || isActive('/chatroom')} emoji="💬">Chat</NavLink>
          <NavLink to="/messages" active={isActive('/messages')} emoji="✉️">DM</NavLink>
          <NavLink to="/events" active={isActive('/events')} emoji="📅">Events</NavLink>
          <Link to="/cart" style={{ textDecoration: 'none', position: 'relative' }}>
            <button style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: 'none',
              backgroundColor: isActive('/cart') ? '#2e7d32' : 'transparent',
              color: isActive('/cart') ? 'white' : '#666',
              fontWeight: isActive('/cart') ? 'bold' : 'normal',
              cursor: 'pointer',
              fontSize: '14px',
              transition: 'all 0.2s',
              position: 'relative'
            }}>
              🛒 Cart
              {cartCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-5px',
                  right: '-5px',
                  backgroundColor: '#f44336',
                  color: 'white',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid white'
                }}>
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </button>
          </Link>
          <NavLink to="/my-orders" active={isActive('/my-orders')} emoji="📦">Orders</NavLink>
          <NavLink to="/profile" active={isActive('/profile')} emoji="👤">Profile</NavLink>
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: 'none',
              backgroundColor: '#f44336',
              color: 'white',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '14px',
              marginLeft: '5px'
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ to, active, emoji, children }) => (
  <Link to={to} style={{ textDecoration: 'none' }}>
    <button style={{
      padding: '8px 16px',
      borderRadius: '20px',
      border: 'none',
      backgroundColor: active ? '#2e7d32' : 'transparent',
      color: active ? 'white' : '#666',
      fontWeight: active ? 'bold' : 'normal',
      cursor: 'pointer',
      fontSize: '14px',
      transition: 'all 0.2s'
    }}>
      <span style={{ marginRight: '5px' }}>{emoji}</span>
      {children}
    </button>
  </Link>
);

export default Navbar;
