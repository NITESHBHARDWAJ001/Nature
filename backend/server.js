require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/db');
const { connectRedis, disconnectRedis, getClients } = require('./config/redis');
const { createAdapter } = require('@socket.io/redis-adapter');
const setupSocket = require('./socket/socketHandler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const chatroomRoutes = require('./routes/chatroomRoutes');
const directMessageRoutes = require('./routes/directMessageRoutes');
const eventRoutes = require('./routes/eventRoutes');
const adminRoutes = require('./routes/adminRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const statusRoutes = require('./routes/statusRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Connect to database and Redis
const initializeApp = async () => {
  // Connect MongoDB
  await connectDB();

  // Connect Redis and setup Socket.io adapter
  const { pubClient, subClient } = await connectRedis();
  
  // If Redis is available, use it for Socket.io adapter
  if (pubClient && subClient) {
    io.adapter(createAdapter(pubClient, subClient));
    console.log('✅ Socket.io Redis adapter configured - Multi-server support enabled');
  } else {
    console.log('⚠️  Socket.io running in single-instance mode (no Redis adapter)');
  }

  // Setup Socket.io handlers
  setupSocket(io);
};

initializeApp();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/chatrooms', chatroomRoutes);
app.use('/api/direct-messages', directMessageRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/status', statusRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Nature Community API is running' });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  await disconnectRedis();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', async () => {
  console.log('\nShutting down gracefully...');
  await disconnectRedis();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
