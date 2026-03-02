import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const SearchPage = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:5000/api/auth/users/search?query=${query}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResults(response.data);
    } catch (error) {
      console.error('Error searching users:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ padding: '20px', marginBottom: '20px' }}>
        <h2 style={{ marginBottom: '20px' }}>🔍 Search Users</h2>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or bio..."
            style={{ flex: 1, padding: '12px', fontSize: '16px' }}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      <div className="users-grid">
        {results.map((user) => (
          <Link 
            to={`/user/${user._id}`} 
            key={user._id}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div className="card user-card" style={{ 
              padding: '20px', 
              display: 'flex', 
              alignItems: 'center',
              gap: '15px',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'pointer'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
            }}>
              <img
                src={user.profilePhotoURL || 'https://via.placeholder.com/60'}
                alt={user.name}
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  objectFit: 'cover'
                }}
              />
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '18px' }}>{user.name}</h3>
                <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
                  {user.bio || 'No bio available'}
                </p>
                <div style={{ marginTop: '8px', display: 'flex', gap: '15px', fontSize: '13px', color: '#888' }}>
                  <span>📍 {user.pincode || 'Not specified'}</span>
                  {user.isPrivate && <span>🔒 Private</span>}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2e7d32' }}>
                  {user.followers?.length || 0}
                </div>
                <div style={{ fontSize: '12px', color: '#666' }}>followers</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {results.length === 0 && query && !loading && (
        <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
          <p>No users found matching "{query}"</p>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
