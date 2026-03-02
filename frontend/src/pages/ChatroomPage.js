import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const ChatroomPage = () => {
  const { id } = useParams();
  const { socket } = useSocket();
  const { user } = useAuth();
  const [chatroom, setChatroom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchChatroom();
    fetchMessages();
  }, [id]);

  useEffect(() => {
    if (socket && user && id) {
      // Join the room
      socket.emit('joinRoom', { roomId: id, userId: user.id });

      // Listen for new messages
      socket.on('newMessage', (message) => {
        setMessages(prev => [...prev, message]);
      });

      return () => {
        socket.emit('leaveRoom', { roomId: id });
        socket.off('newMessage');
      };
    }
  }, [socket, user, id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchChatroom = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/chatrooms/${id}`);
      setChatroom(response.data);
    } catch (error) {
      console.error('Error fetching chatroom:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/chatrooms/${id}/messages`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    socket.emit('sendMessage', {
      roomId: id,
      senderId: user.id,
      message: newMessage,
      imageURL: ''
    });

    setNewMessage('');
  };

  const handleApproveRequest = async (userId) => {
    try {
      await axios.post(`http://localhost:5000/api/chatrooms/${id}/approve`, { userId });
      alert('Request approved!');
      fetchChatroom(); // Refresh chatroom data
    } catch (error) {
      console.error('Error approving request:', error);
      alert(error.response?.data?.error || 'Failed to approve request');
    }
  };

  const handleRejectRequest = async (userId) => {
    try {
      await axios.post(`http://localhost:5000/api/chatrooms/${id}/reject`, { userId });
      alert('Request rejected');
      fetchChatroom(); // Refresh chatroom data
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert(error.response?.data?.error || 'Failed to reject request');
    }
  };

  const isAdmin = chatroom && user && chatroom.admins?.some(admin => 
    (admin._id || admin) === user.id
  );

  if (!chatroom) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="card" style={{ padding: '15px', marginBottom: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <div>
            <h2 style={{ margin: '0 0 8px 0' }}>{chatroom.name}</h2>
            <p style={{ color: '#666', margin: '0 0 8px 0' }}>{chatroom.description}</p>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: '#666' }}>
                👥 {chatroom.members?.length || 0} members
              </span>
              {chatroom.pendingRequests && chatroom.pendingRequests.length > 0 && isAdmin && (
                <span style={{
                  background: '#ff9800',
                  color: 'white',
                  padding: '3px 10px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600'
                }}>
                  {chatroom.pendingRequests.length} pending request(s)
                </span>
              )}
            </div>
          </div>
          {isAdmin && (
            <button 
              className="btn btn-secondary"
              onClick={() => setShowAdminPanel(!showAdminPanel)}
              style={{ fontSize: '14px' }}
            >
              {showAdminPanel ? 'Hide Admin Panel' : '⚙️ Manage'}
            </button>
          )}
        </div>

        {/* Admin Panel */}
        {showAdminPanel && isAdmin && (
          <div style={{ 
            marginTop: '15px', 
            padding: '15px', 
            background: '#f5f5f5', 
            borderRadius: '8px' 
          }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '16px' }}>Admin Panel</h4>
            
            {/* Secret Code Display */}
            {chatroom.secretCode && (
              <div style={{ 
                marginBottom: '15px', 
                padding: '10px', 
                background: '#fff', 
                borderRadius: '6px',
                border: '1px dashed #2e7d32'
              }}>
                <strong>🔑 Secret Code:</strong> 
                <code style={{ 
                  marginLeft: '10px', 
                  padding: '4px 10px', 
                  background: '#e8f5e9',
                  borderRadius: '4px',
                  fontSize: '16px',
                  letterSpacing: '2px'
                }}>
                  {chatroom.secretCode}
                </code>
              </div>
            )}

            {/* Pending Requests */}
            <div>
              <strong style={{ display: 'block', marginBottom: '10px' }}>
                Pending Join Requests ({chatroom.pendingRequests?.length || 0})
              </strong>
              {chatroom.pendingRequests && chatroom.pendingRequests.length > 0 ? (
                chatroom.pendingRequests.map(request => (
                  <div 
                    key={request._id || request} 
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      padding: '10px',
                      background: '#fff',
                      borderRadius: '6px',
                      marginBottom: '8px'
                    }}
                  >
                    <div>
                      <strong>{request.name || 'User'}</strong>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        {request.email || request._id || request}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleApproveRequest(request._id || request)}
                        style={{ padding: '6px 12px', fontSize: '13px' }}
                      >
                        ✓ Approve
                      </button>
                      <button
                        className="btn"
                        onClick={() => handleRejectRequest(request._id || request)}
                        style={{ 
                          padding: '6px 12px', 
                          fontSize: '13px',
                          background: '#ffebee',
                          color: '#c62828'
                        }}
                      >
                        ✗ Reject
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ color: '#666', fontSize: '14px', margin: 0 }}>
                  No pending requests
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="chat-container">
        <div className="messages-container">
          {messages.map((msg, index) => (
            <div key={index} className="message">
              <Link to={`/user/${msg.senderId?._id}`}>
                <img 
                  src={msg.senderId?.profilePhotoURL || 'https://via.placeholder.com/35'} 
                  alt={msg.senderId?.name}
                />
              </Link>
              <div>
                <div className="message-content">
                  <Link to={`/user/${msg.senderId?._id}`} style={{ textDecoration: 'none' }}>
                    <strong style={{ color: '#2e7d32' }}>{msg.senderId?.name}</strong>
                  </Link>
                  <p>{msg.message}</p>
                  {msg.imageURL && (
                    <img src={msg.imageURL} alt="attachment" style={{ maxWidth: '200px', marginTop: '5px' }} />
                  )}
                </div>
                <span style={{ fontSize: '11px', color: '#999', marginLeft: '10px' }}>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="message-input">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
          />
          <button type="submit" className="btn btn-primary">Send</button>
        </form>
      </div>
    </div>
  );
};

export default ChatroomPage;
