import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const SearchUsers = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchQuery.trim()) {
        searchUsers();
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const searchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:5000/api/auth/users/search?query=${searchQuery}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error searching users:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-container" style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      marginBottom: '20px'
    }}>
      <div style={{ position: 'relative' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 Search users by name, email or bio..."
          style={{
            width: '100%',
            padding: '12px 20px',
            fontSize: '15px',
            border: '2px solid #e0e0e0',
            borderRadius: '25px',
            outline: 'none',
            transition: 'border 0.3s'
          }}
          onFocus={(e) => e.target.style.border = '2px solid #2e7d32'}
          onBlur={(e) => e.target.style.border = '2px solid #e0e0e0'}
        />
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
          Searching...
        </div>
      )}

      {searchResults.length > 0 && (
        <div style={{ marginTop: '15px' }}>
          {searchResults.map(user => (
            <Link
              key={user._id}
              to={`/user/${user._id}`}
              style={{ textDecoration: 'none' }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                padding: '12px',
                borderRadius: '8px',
                transition: 'background 0.2s',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <img
                  src={user.profilePhotoURL || 'https://via.placeholder.com/50'}
                  alt={user.name}
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    marginRight: '15px',
                    border: '2px solid #e0e0e0'
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontWeight: '600',
                    fontSize: '15px',
                    color: '#262626',
                    marginBottom: '3px'
                  }}>
                    {user.name}
                    {user.isPrivate && (
                      <span style={{
                        marginLeft: '8px',
                        fontSize: '12px',
                        color: '#8e8e8e',
                        fontWeight: 'normal'
                      }}>
                        🔒 Private
                      </span>
                    )}
                  </div>
                  <div style={{
                    fontSize: '13px',
                    color: '#8e8e8e'
                  }}>
                    {user.bio || user.email}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && searchQuery && searchResults.length === 0 && (
        <div style={{ textAlign: 'center', padding: '20px', color: '#8e8e8e' }}>
          No users found
        </div>
      )}
    </div>
  );
};

export default SearchUsers;
