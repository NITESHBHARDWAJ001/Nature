import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PostCard from '../components/PostCard';
import ProductFeedCard from '../components/ProductFeedCard';
import CreatePostModal from '../components/CreatePostModal';
import SearchUsers from '../components/SearchUsers';

const Home = () => {
  const [feedItems, setFeedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchSocialFeed();
  }, []);

  const fetchSocialFeed = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/posts/social-feed');
      setFeedItems(response.data);
    } catch (error) {
      console.error('Error fetching social feed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = (newPost) => {
    setFeedItems([{ ...newPost, itemType: 'post' }, ...feedItems]);
  };

  const handlePostUpdated = (updatedPost) => {
    setFeedItems(feedItems.map(item => 
      item._id === updatedPost._id ? { ...updatedPost, itemType: 'post' } : item
    ));
  };

  const handlePostDeleted = (postId) => {
    setFeedItems(feedItems.filter(item => item._id !== postId));
  };

  if (loading) {
    return (
      <div className="container" style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', paddingTop: '40px' }}>
        <div className="spinner"></div>
        <p style={{ marginTop: '20px', color: '#666' }}>Loading your feed...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Search Users */}
      <SearchUsers />

      {/* Create Post Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold' }}>🌿 Social Feed</h2>
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
          + Create Post
        </button>
      </div>

      {feedItems.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>
            No posts or products yet. Be the first to share!
          </p>
        </div>
      ) : (
        feedItems.map(item => (
          item.itemType === 'post' ? (
            <PostCard
              key={`post-${item._id}`}
              post={item}
              onPostUpdated={handlePostUpdated}
              onPostDeleted={handlePostDeleted}
            />
          ) : (
            <ProductFeedCard
              key={`product-${item._id}`}
              product={item}
            />
          )
        ))
      )}

      {showCreateModal && (
        <CreatePostModal
          onClose={() => setShowCreateModal(false)}
          onPostCreated={handlePostCreated}
        />
      )}
    </div>
  );
};

export default Home;
