import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const PostCard = ({ post, onPostUpdated, onPostDeleted }) => {
  const { user } = useAuth();
  const [comment, setComment] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [showRepostModal, setShowRepostModal] = useState(false);
  const [repostCaption, setRepostCaption] = useState('');

  const handleLike = async () => {
    try {
      const response = await axios.post(`http://localhost:5000/api/posts/${post._id}/like`);
      onPostUpdated({ ...post, likes: response.data.likes });
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      const response = await axios.post(`http://localhost:5000/api/posts/${post._id}/comment`, {
        text: comment
      });
      onPostUpdated({ ...post, comments: response.data.comments });
      setComment('');
    } catch (error) {
      console.error('Error commenting:', error);
    }
  };

  const handleRepost = async () => {
    try {
      await axios.post(`http://localhost:5000/api/posts/${post._id}/repost`, {
        repostCaption
      });
      alert('Post reposted successfully!');
      setShowRepostModal(false);
      setRepostCaption('');
      window.location.reload(); // Refresh to show new post
    } catch (error) {
      console.error('Error reposting:', error);
      alert(error.response?.data?.error || 'Failed to repost');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`http://localhost:5000/api/posts/${post._id}`);
        onPostDeleted(post._id);
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  const isLiked = post.likes?.includes(user?.id);
  const canDelete = post.userId?._id === user?.id || user?.role === 'admin';

  return (
    <div className="post card">
      {/* Repost indicator */}
      {post.isRepost && (
        <div style={{ 
          padding: '8px 15px', 
          backgroundColor: '#f0f7f0', 
          borderLeft: '3px solid #4CAF50',
          marginBottom: '10px',
          fontSize: '14px',
          color: '#2e7d32'
        }}>
          <strong>🔄 {post.userId?.name}</strong> reposted
          {post.repostCaption && (
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>"{post.repostCaption}"</p>
          )}
        </div>
      )}
      
      <div className="post-header">
        <Link to={`/user/${post.userId?._id}`} style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
          <img 
            src={post.userId?.profilePhotoURL || 'https://via.placeholder.com/40'} 
            alt={post.userId?.name}
          />
          <div>
            <h3>{post.userId?.name}</h3>
            <span style={{ fontSize: '12px', color: '#666' }}>
              {new Date(post.createdAt).toLocaleDateString()}
            </span>
            <span style={{ 
              marginLeft: '10px', 
              fontSize: '12px', 
              color: '#4CAF50',
              fontWeight: 'bold' 
            }}>
              #{post.category}
            </span>
          </div>
        </Link>
      </div>
      
      <p>{post.caption}</p>
      
      {post.imageURL && (
        <img src={post.imageURL} alt="Post" className="post-image" />
      )}

      <div className="post-actions">
        <button 
          className={`btn ${isLiked ? 'btn-primary' : 'btn-secondary'}`}
          onClick={handleLike}
        >
          👍 {post.likes?.length || 0} Likes
        </button>
        <button 
          className="btn btn-secondary"
          onClick={() => setShowComments(!showComments)}
        >
          💬 {post.comments?.length || 0} Comments
        </button>
        <button 
          className="btn btn-secondary"
          onClick={() => setShowRepostModal(true)}
        >
          🔄 {post.shares?.length || 0} Share
        </button>
        {canDelete && (
          <button className="btn btn-danger" onClick={handleDelete}>
            🗑️ Delete
          </button>
        )}
      </div>

      {/* Repost Modal */}
      {showRepostModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }} onClick={() => setShowRepostModal(false)}>
          <div style={{
            backgroundColor: 'white',
            padding: '30px',
            borderRadius: '12px',
            maxWidth: '500px',
            width: '90%'
          }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '20px' }}>Repost to your feed</h3>
            <textarea
              value={repostCaption}
              onChange={(e) => setRepostCaption(e.target.value)}
              placeholder="Add your thoughts... (optional)"
              style={{
                width: '100%',
                minHeight: '100px',
                padding: '10px',
                borderRadius: '8px',
                border: '1px solid #ddd',
                marginBottom: '15px',
                resize: 'vertical'
              }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleRepost} className="btn btn-primary" style={{ flex: 1 }}>
                Repost
              </button>
              <button onClick={() => setShowRepostModal(false)} className="btn" style={{ flex: 1 }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showComments && (
        <div style={{ marginTop: '15px' }}>
          <form onSubmit={handleComment} style={{ marginBottom: '15px' }}>
            <div className="form-group">
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
              />
            </div>
            <button type="submit" className="btn btn-primary">Post Comment</button>
          </form>

          {post.comments?.map((c, index) => (
            <div key={index} className="comment">
              <Link to={`/user/${c.userId?._id}`} style={{ textDecoration: 'none' }}>
                <strong style={{ color: '#2e7d32' }}>{c.userId?.name}: </strong>
              </Link>
              {c.text}
              <span style={{ fontSize: '11px', color: '#999', marginLeft: '10px' }}>
                {new Date(c.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PostCard;
