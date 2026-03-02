import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';

const UserProfile = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followStatus, setFollowStatus] = useState('none'); // none, following, requested

  useEffect(() => {
    fetchUserProfile();
    fetchUserPosts();
  }, [userId]);

  useEffect(() => {
    if (user && currentUser) {
      const isFollower = user.followers?.includes(currentUser.id);
      const isRequested = user.followRequests?.includes(currentUser.id);
      setIsFollowing(isFollower);
      if (isFollower) {
        setFollowStatus('following');
      } else if (isRequested) {
        setFollowStatus('requested');
      } else {
        setFollowStatus('none');
      }
    }
  }, [user, currentUser]);

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/auth/users/${userId}`);
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/posts/user/${userId}`);
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching user posts:', error);
    }
  };

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await axios.post(`http://localhost:5000/api/auth/users/${userId}/unfollow`);
        setUser({
          ...user,
          followers: user.followers.filter(id => id !== currentUser.id)
        });
        setIsFollowing(false);
        setFollowStatus('none');
      } else {
        const response = await axios.post(`http://localhost:5000/api/auth/users/${userId}/follow`);
        
        if (response.data.status === 'pending') {
          // Follow request sent (private account)
          setFollowStatus('requested');
          alert('Follow request sent!');
        } else {
          // Followed successfully (public account)
          setUser({
            ...user,
            followers: [...(user.followers || []), currentUser.id]
          });
          setIsFollowing(true);
          setFollowStatus('following');
        }
      }
    } catch (error) {
      console.error('Error following/unfollowing user:', error);
      alert(error.response?.data?.error || 'Failed to follow/unfollow');
    }
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts(posts.map(p => p._id === updatedPost._id ? updatedPost : p));
  };

  const handlePostDeleted = (postId) => {
    setPosts(posts.filter(p => p._id !== postId));
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!user) {
    return <div className="container">User not found</div>;
  }

  const isOwnProfile = currentUser?.id === userId;

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '30px' }}>
          <img 
            src={user.profilePhotoURL || 'https://via.placeholder.com/150'} 
            alt={user.name}
            style={{ 
              width: '150px', 
              height: '150px', 
              borderRadius: '50%',
              objectFit: 'cover',
              border: '3px solid #4CAF50'
            }}
          />
          
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
              <h2 style={{ margin: 0 }}>{user.name}</h2>
              {user.role !== 'user' && (
                <span style={{ 
                  background: '#4CAF50', 
                  color: 'white', 
                  padding: '5px 15px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {user.role.toUpperCase()}
                </span>
              )}
              {user.isPrivate && (
                <span style={{ 
                  background: '#666', 
                  color: 'white', 
                  padding: '5px 15px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  🔒 PRIVATE
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '30px', marginBottom: '20px' }}>
              <div>
                <strong style={{ fontSize: '20px' }}>{posts.length}</strong>
                <span style={{ marginLeft: '5px', color: '#666' }}>posts</span>
              </div>
              <div>
                <strong style={{ fontSize: '20px' }}>{user.followers?.length || 0}</strong>
                <span style={{ marginLeft: '5px', color: '#666' }}>followers</span>
              </div>
              <div>
                <strong style={{ fontSize: '20px' }}>{user.following?.length || 0}</strong>
                <span style={{ marginLeft: '5px', color: '#666' }}>following</span>
              </div>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <p style={{ color: '#666', fontSize: '14px', margin: 0 }}>{user.email}</p>
              {user.pincode && (
                <p style={{ color: '#666', fontSize: '14px', margin: '5px 0 0 0' }}>
                  📍 {user.pincode}
                </p>
              )}
              {user.website && (
                <p style={{ color: '#666', fontSize: '14px', margin: '5px 0 0 0' }}>
                  🔗 <a href={user.website} target="_blank" rel="noopener noreferrer">{user.website}</a>
                </p>
              )}
            </div>

            {user.bio && (
              <p style={{ marginBottom: '20px' }}>{user.bio}</p>
            )}

            {!isOwnProfile && (
              <button 
                className={`btn ${followStatus === 'following' ? 'btn-secondary' : followStatus === 'requested' ? 'btn' : 'btn-primary'}`}
                onClick={handleFollow}
                disabled={followStatus === 'requested'}
              >
                {followStatus === 'following' ? 'Unfollow' : followStatus === 'requested' ? 'Requested' : 'Follow'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #ddd', margin: '20px 0' }}></div>

      <h3 style={{ marginBottom: '20px' }}>
        {isOwnProfile ? 'Your Posts' : `${user.name}'s Posts`}
      </h3>

      {/* Private account post visibility */}
      {user.isPrivate && !isOwnProfile && !isFollowing ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>🔒</div>
          <h3 style={{ margin: '0 0 10px 0' }}>This Account is Private</h3>
          <p style={{ color: '#666', margin: 0 }}>
            Follow this account to see their posts
          </p>
        </div>
      ) : posts.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>
            {isOwnProfile ? 'You haven\'t posted anything yet' : 'No posts yet'}
          </p>
        </div>
      ) : (
        posts.map(post => (
          <PostCard
            key={post._id}
            post={post}
            onPostUpdated={handlePostUpdated}
            onPostDeleted={handlePostDeleted}
          />
        ))
      )}
    </div>
  );
};

export default UserProfile;
