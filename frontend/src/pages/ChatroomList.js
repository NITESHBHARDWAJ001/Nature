import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ChatroomList = () => {
  const [chatrooms, setChatrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSecretCodeModal, setShowSecretCodeModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [secretCode, setSecretCode] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'public',
    pincode: '',
    secretCode: ''
  });

  useEffect(() => {
    fetchChatrooms();
  }, []);

  const fetchChatrooms = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/chatrooms');
      setChatrooms(response.data);
    } catch (error) {
      console.error('Error fetching chatrooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChatroom = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/chatrooms', formData);
      setChatrooms([response.data.chatroom, ...chatrooms]);
      setShowCreateModal(false);
      setFormData({ name: '', description: '', type: 'public', pincode: '', secretCode: '' });
      alert('Chatroom created successfully!');
    } catch (error) {
      console.error('Error creating chatroom:', error);
      alert(error.response?.data?.error || 'Failed to create chatroom');
    }
  };

  const handleJoinChatroom = async (chatroomId, code = '') => {
    try {
      const payload = code ? { secretCode: code } : {};
      const response = await axios.post(
        `http://localhost:5000/api/chatrooms/${chatroomId}/join`, 
        payload
      );
      alert(response.data.message || 'Joined successfully!');
      setShowSecretCodeModal(false);
      setSecretCode('');
      fetchChatrooms();
    } catch (error) {
      console.error('Error joining chatroom:', error);
      alert(error.response?.data?.error || 'Failed to join chatroom');
    }
  };

  const handleSecretCodeSubmit = (e) => {
    e.preventDefault();
    if (selectedRoom && secretCode) {
      handleJoinChatroom(selectedRoom._id, secretCode);
    }
  };

  const openSecretCodeModal = (room) => {
    setSelectedRoom(room);
    setShowSecretCodeModal(true);
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Chatrooms 💬</h2>
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
          + Create Chatroom
        </button>
      </div>

      <div className="grid">
        {chatrooms.map(room => (
          <div key={room._id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <h3 style={{ margin: '0 0 8px 0' }}>{room.name}</h3>
              <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                {room.type === 'private' && <span>🔒</span>}
                {room.hasSecretCode && <span>🔑</span>}
                {room.isAdmin && (
                  <span style={{
                    background: '#ff9800',
                    color: 'white',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: '600'
                  }}>
                    ADMIN
                  </span>
                )}
              </div>
            </div>
            <p style={{ color: '#666', fontSize: '14px', margin: '8px 0' }}>{room.description}</p>
            <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ 
                background: room.type === 'public' ? '#4CAF50' : room.type === 'private' ? '#2196F3' : '#FF9800',
                color: 'white',
                padding: '4px 10px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                {room.type.toUpperCase()}
              </span>
              <span style={{ 
                background: '#f5f5f5',
                color: '#666',
                padding: '4px 10px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '500'
              }}>
                👥 {room.members?.length || 0} members
              </span>
              {room.isPending && (
                <span style={{
                  background: '#fff3e0',
                  color: '#f57c00',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600'
                }}>
                  ⏳ PENDING
                </span>
              )}
            </div>
            <div style={{ marginTop: '15px', display: 'flex', gap: '8px' }}>
              {room.isMember ? (
                <Link to={`/chatroom/${room._id}`} style={{ flex: 1 }}>
                  <button className="btn btn-primary" style={{ width: '100%' }}>
                    Open Chat
                  </button>
                </Link>
              ) : room.isPending ? (
                <button className="btn" disabled style={{ flex: 1, opacity: 0.6, cursor: 'not-allowed' }}>
                  Waiting for Approval
                </button>
              ) : room.hasSecretCode ? (
                <button 
                  className="btn btn-secondary"
                  onClick={() => openSecretCodeModal(room)}
                  style={{ flex: 1 }}
                >
                  🔑 Join with Code
                </button>
              ) : room.canJoin ? (
                <button 
                  className="btn btn-secondary"
                  onClick={() => handleJoinChatroom(room._id)}
                  style={{ flex: 1 }}
                >
                  {room.type === 'private' ? 'Request to Join' : 'Join'}
                </button>
              ) : (
                <button className="btn" disabled style={{ flex: 1, opacity: 0.6, cursor: 'not-allowed' }}>
                  Cannot Join
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Chatroom</h2>
              <button className="close-button" onClick={() => setShowCreateModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateChatroom}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                  <option value="location">Location-based</option>
                </select>
              </div>
              {formData.type === 'location' && (
                <div className="form-group">
                  <label>Pincode</label>
                  <input
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    required
                  />
                </div>
              )}
              {formData.type === 'private' && (
                <div className="form-group">
                  <label>Secret Code (Optional)</label>
                  <input
                    type="text"
                    value={formData.secretCode}
                    onChange={(e) => setFormData({ ...formData, secretCode: e.target.value })}
                    placeholder="Leave empty for approval-only"
                  />
                  <small style={{ color: '#666', fontSize: '12px' }}>
                    If set, users can join instantly with the code. Otherwise, you'll need to approve requests.
                  </small>
                </div>
              )}
              <button type="submit" className="btn btn-primary">Create</button>
            </form>
          </div>
        </div>
      )}

      {/* Secret Code Modal */}
      {showSecretCodeModal && selectedRoom && (
        <div className="modal-overlay" onClick={() => setShowSecretCodeModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2>🔑 Enter Secret Code</h2>
              <button className="close-button" onClick={() => setShowSecretCodeModal(false)}>&times;</button>
            </div>
            <div style={{ padding: '20px 0' }}>
              <p style={{ color: '#666', marginBottom: '15px' }}>
                Enter the secret code to join <strong>{selectedRoom.name}</strong>
              </p>
              <form onSubmit={handleSecretCodeSubmit}>
                <div className="form-group">
                  <input
                    type="text"
                    value={secretCode}
                    onChange={(e) => setSecretCode(e.target.value)}
                    placeholder="Enter secret code"
                    required
                    autoFocus
                    style={{ 
                      padding: '12px',
                      fontSize: '16px',
                      letterSpacing: '2px',
                      textAlign: 'center'
                    }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Join Chatroom
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatroomList;
