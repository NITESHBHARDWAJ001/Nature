const { createClient } = require('redis');

// Create Redis client (singleton pattern)
let redisClient = null;
let pubClient = null;
let subClient = null;

const connectRedis = async () => {
  try {
    // Main Redis client for caching
    redisClient = createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        reconnectStrategy: false // Disable automatic reconnection attempts
      },
      password: process.env.REDIS_PASSWORD || undefined
    });

    // Suppress error logging - we'll handle it in catch block
    redisClient.on('error', () => {
      // Silent - errors handled in catch block
    });

    redisClient.on('connect', () => {
      console.log('✅ Redis client connected successfully');
    });

    await redisClient.connect();

    // Pub/Sub clients for Socket.io adapter
    pubClient = redisClient.duplicate();
    subClient = redisClient.duplicate();

    await Promise.all([
      pubClient.connect(),
      subClient.connect()
    ]);

    console.log('Redis Pub/Sub clients connected for Socket.io adapter');

    return { redisClient, pubClient, subClient };
  } catch (error) {
    console.log('\n⚠️  Redis Connection Failed - Running without Redis');
    console.log('ℹ️  App will continue with reduced performance:');
    console.log('   • Feed fetched from MongoDB (slower)');
    console.log('   • No online user tracking');
    console.log('   • Single server instance only');
    console.log('   Install Redis to enable caching: https://redis.io/download\n');
    
    // Don't crash the server if Redis is unavailable
    return { redisClient: null, pubClient: null, subClient: null };
  }
};

// Cache helper functions
const cacheGet = async (key) => {
  if (!redisClient || !redisClient.isOpen) {
    return null;
  }
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Redis GET error:', error.message);
    return null;
  }
};

const cacheSet = async (key, value, ttl = 60) => {
  if (!redisClient || !redisClient.isOpen) {
    return false;
  }
  try {
    await redisClient.setEx(key, ttl, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Redis SET error:', error.message);
    return false;
  }
};

const cacheDel = async (key) => {
  if (!redisClient || !redisClient.isOpen) {
    return false;
  }
  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    console.error('Redis DEL error:', error.message);
    return false;
  }
};

// Set operations for online users
const setAdd = async (key, member) => {
  if (!redisClient || !redisClient.isOpen) {
    return false;
  }
  try {
    await redisClient.sAdd(key, member);
    return true;
  } catch (error) {
    console.error('Redis SADD error:', error.message);
    return false;
  }
};

const setRemove = async (key, member) => {
  if (!redisClient || !redisClient.isOpen) {
    return false;
  }
  try {
    await redisClient.sRem(key, member);
    return true;
  } catch (error) {
    console.error('Redis SREM error:', error.message);
    return false;
  }
};

const setMembers = async (key) => {
  if (!redisClient || !redisClient.isOpen) {
    return [];
  }
  try {
    return await redisClient.sMembers(key);
  } catch (error) {
    console.error('Redis SMEMBERS error:', error.message);
    return [];
  }
};

const setIsMember = async (key, member) => {
  if (!redisClient || !redisClient.isOpen) {
    return false;
  }
  try {
    return await redisClient.sIsMember(key, member);
  } catch (error) {
    console.error('Redis SISMEMBER error:', error.message);
    return false;
  }
};

// Graceful shutdown
const disconnectRedis = async () => {
  try {
    if (redisClient && redisClient.isOpen) {
      await redisClient.quit();
    }
    if (pubClient && pubClient.isOpen) {
      await pubClient.quit();
    }
    if (subClient && subClient.isOpen) {
      await subClient.quit();
    }
    console.log('Redis connections closed');
  } catch (error) {
    console.error('Error disconnecting Redis:', error.message);
  }
};

module.exports = {
  connectRedis,
  cacheGet,
  cacheSet,
  cacheDel,
  setAdd,
  setRemove,
  setMembers,
  setIsMember,
  disconnectRedis,
  getClients: () => ({ redisClient, pubClient, subClient })
};
