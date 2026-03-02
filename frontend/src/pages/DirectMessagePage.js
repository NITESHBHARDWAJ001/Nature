import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const DirectMessagePage = () => {
  const { socket } = useSocket();
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (selectedUser) {
      fetchConversation(selectedUser._id);
    }
  }, [selectedUser]);

  useEffect(() => {
    if (socket && user && selectedUser) {
      // Join direct chat
      socket.emit('joinDirectChat', { userId: user.id, otherUserId: selectedUser._id });

      // Listen for new messages
      socket.on('newDirectMessage', (message) => {
        if (
          (message.senderId._id === selectedUser._id && message.receiverId._id === user.id) ||
          (message.senderId._id === user.id && message.receiverId._id === selectedUser._id)
        ) {
          setMessages(prev => [...prev, message]);
        }
      });

      return () => {
        socket.off('newDirectMessage');
      };
    }
  }, [socket, user, selectedUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/auth/users');
      // Filter out current user
      setUsers(response.data.filter(u => u._id !== user?.id));
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchConversation = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/direct-messages/${userId}`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching conversation:', error);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket || !selectedUser) return;

    socket.emit('sendDirectMessage', {
      senderId: user.id,
      receiverId: selectedUser._id,
      message: newMessage,
      imageURL: ''
    });

    setNewMessage('');
  };

  return (
    <div className="container">
      <h2>Direct Messages 💬</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px', marginTop: '20px' }}>
        <div className="card">
          <h3>Users</h3>
          <div style={{ marginTop: '15px' }}>
            {users.map(u => (
              <div
                key={u._id}
                onClick={() => setSelectedUser(u)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px',
                  cursor: 'pointer',
                  background: selectedUser?._id === u._id ? '#f0f2f5' : 'transparent',
                  borderRadius: '5px',
                  marginBottom: '5px'
                }}
              >
                <Link to={`/user/${u._id}`} onClick={(e) => e.stopPropagation()}>
                  <img 
                    src={u.profilePhotoURL || 'https://via.placeholder.com/40'} 
                    alt={u.name}
                    style={{ width: '40px', height: '40px', borderRadius: '50%', marginRight: '10px' }}
                  />
                </Link>
                <div>
                  <strong>{u.name}</strong>
                  <p style={{ fontSize: '12px', color: '#666', margin: '0' }}>{u.email}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedUser ? (
          <div className="chat-container">
            <div style={{ padding: '15px', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link to={`/user/${selectedUser._id}`}>
                <img 
                  src={selectedUser.profilePhotoURL || 'https://via.placeholder.com/40'} 
                  alt={selectedUser.name}
                  style={{ width: '40px', height: '40px', borderRadius: '50%' }}
                />
              </Link>
              <h3 style={{ margin: 0 }}>{selectedUser.name}</h3>
            </div>

            <div className="messages-container">
              {messages.map((msg, index) => (
                <div 
                  key={index} 
                  className="message"
                  style={{
                    flexDirection: msg.senderId._id === user.id ? 'row-reverse' : 'row'
                  }}
                >
                  <Link to={`/user/${msg.senderId._id}`}>
                    <img 
                      src={msg.senderId?.profilePhotoURL || 'https://via.placeholder.com/35'} 
                      alt={msg.senderId?.name}
                    />
                  </Link>
                  <div style={{ 
                    alignItems: msg.senderId._id === user.id ? 'flex-end' : 'flex-start'
                  }}>
                    <div 
                      className="message-content"
                      style={{
                        background: msg.senderId._id === user.id ? '#4CAF50' : '#f0f2f5',
                        color: msg.senderId._id === user.id ? 'white' : 'black'
                      }}
                    >
                      <p>{msg.message}</p>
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
        ) : (
          <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: '#666' }}>Select a user to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DirectMessagePage;
