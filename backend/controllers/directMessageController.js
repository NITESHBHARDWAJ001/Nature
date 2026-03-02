const DirectMessage = require('../models/DirectMessage');

// Get conversation with a user
exports.getConversation = async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await DirectMessage.find({
      $or: [
        { senderId: req.userId, receiverId: userId },
        { senderId: userId, receiverId: req.userId }
      ]
    })
    .sort({ timestamp: 1 })
    .populate('senderId', 'name profilePhotoURL')
    .populate('receiverId', 'name profilePhotoURL');

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all conversations (list of users you've chatted with)
exports.getAllConversations = async (req, res) => {
  try {
    const messages = await DirectMessage.find({
      $or: [
        { senderId: req.userId },
        { receiverId: req.userId }
      ]
    })
    .populate('senderId', 'name profilePhotoURL')
    .populate('receiverId', 'name profilePhotoURL')
    .sort({ timestamp: -1 });

    // Get unique users
    const userMap = new Map();
    messages.forEach(msg => {
      const otherUser = msg.senderId._id.toString() === req.userId.toString() 
        ? msg.receiverId 
        : msg.senderId;
      
      if (!userMap.has(otherUser._id.toString())) {
        userMap.set(otherUser._id.toString(), {
          user: otherUser,
          lastMessage: msg.message,
          timestamp: msg.timestamp
        });
      }
    });

    const conversations = Array.from(userMap.values());
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
