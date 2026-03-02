const Message = require('../models/Message');
const DirectMessage = require('../models/DirectMessage');
const Chatroom = require('../models/Chatroom');
const { setAdd, setRemove, setMembers } = require('../config/redis');

// Map to track socket ID to user ID
const socketToUser = new Map();

const setupSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Track user online status
    socket.on('userOnline', async (userId) => {
      socketToUser.set(socket.id, userId);
      await setAdd('users:online', userId);
      
      // Broadcast online user count to all clients
      const onlineUsers = await setMembers('users:online');
      io.emit('onlineUsersCount', onlineUsers.length);
      io.emit('userStatusChange', { userId, status: 'online' });
    });

    // Join chatroom
    socket.on('joinRoom', async ({ roomId, userId }) => {
      try {
        // Verify user is member of the room
        const chatroom = await Chatroom.findById(roomId);
        if (chatroom && chatroom.members.includes(userId)) {
          socket.join(roomId);
          console.log(`User ${userId} joined room ${roomId}`);
        }
      } catch (error) {
        console.error('Error joining room:', error);
      }
    });

    // Leave chatroom
    socket.on('leaveRoom', ({ roomId }) => {
      socket.leave(roomId);
      console.log(`User left room ${roomId}`);
    });

    // Send message to chatroom
    socket.on('sendMessage', async ({ roomId, senderId, message, imageURL }) => {
      try {
        const newMessage = new Message({
          roomId,
          senderId,
          message,
          imageURL
        });

        await newMessage.save();
        await newMessage.populate('senderId', 'name profilePhotoURL');

        // Emit to all users in the room
        io.to(roomId).emit('newMessage', newMessage);
      } catch (error) {
        console.error('Error sending message:', error);
      }
    });

    // Join direct message room
    socket.on('joinDirectChat', ({ userId, otherUserId }) => {
      // Create a unique room ID for the two users
      const roomId = [userId, otherUserId].sort().join('-');
      socket.join(roomId);
      console.log(`User ${userId} joined direct chat with ${otherUserId}`);
    });

    // Send direct message
    socket.on('sendDirectMessage', async ({ senderId, receiverId, message, imageURL }) => {
      try {
        const newMessage = new DirectMessage({
          senderId,
          receiverId,
          message,
          imageURL
        });

        await newMessage.save();
        await newMessage.populate('senderId', 'name profilePhotoURL');
        await newMessage.populate('receiverId', 'name profilePhotoURL');

        // Create room ID and emit to both users
        const roomId = [senderId, receiverId].sort().join('-');
        io.to(roomId).emit('newDirectMessage', newMessage);
      } catch (error) {
        console.error('Error sending direct message:', error);
      }
    });

    // Disconnect
    socket.on('disconnect', async () => {
      console.log('User disconnected:', socket.id);
      
      // Remove user from online set
      const userId = socketToUser.get(socket.id);
      if (userId) {
        await setRemove('users:online', userId);
        socketToUser.delete(socket.id);
        
        // Broadcast updated online user count
        const onlineUsers = await setMembers('users:online');
        io.emit('onlineUsersCount', onlineUsers.length);
        io.emit('userStatusChange', { userId, status: 'offline' });
      }
    });
  });
};

module.exports = setupSocket;
