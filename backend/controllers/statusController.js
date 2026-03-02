const { setMembers, setIsMember } = require('../config/redis');

// Get all online users
exports.getOnlineUsers = async (req, res) => {
  try {
    const onlineUserIds = await setMembers('users:online');
    res.json({ 
      count: onlineUserIds.length,
      users: onlineUserIds 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Check if a specific user is online
exports.isUserOnline = async (req, res) => {
  try {
    const { userId } = req.params;
    const isOnline = await setIsMember('users:online', userId);
    res.json({ userId, isOnline });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
