const Chatroom = require('../models/Chatroom');
const Message = require('../models/Message');
const User = require('../models/User');

// Create chatroom
exports.createChatroom = async (req, res) => {
  try {
    const { name, description, type, pincode, secretCode } = req.body;

    const chatroom = new Chatroom({
      name,
      description,
      type,
      creatorId: req.userId,
      pincode: type === 'location' ? pincode : '',
      secretCode: type === 'private' && secretCode ? secretCode : '',
      admins: [req.userId],
      members: [req.userId]
    });

    await chatroom.save();
    await chatroom.populate('creatorId', 'name profilePhotoURL');

    res.status(201).json({ message: 'Chatroom created successfully', chatroom });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all chatrooms (shows all types including private)
exports.getChatrooms = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    // Get all chatrooms with filtering
    const chatrooms = await Chatroom.find()
      .populate('creatorId', 'name profilePhotoURL')
      .populate('admins', 'name')
      .sort({ createdAt: -1 });

    // Add metadata for each chatroom
    const chatroomsWithMeta = chatrooms.map(room => {
      const roomObj = room.toObject();
      return {
        ...roomObj,
        isMember: room.members.includes(req.userId),
        isPending: room.pendingRequests.includes(req.userId),
        isAdmin: room.admins.some(admin => admin._id.toString() === req.userId.toString()),
        hasSecretCode: !!room.secretCode,
        canJoin: room.type === 'public' || 
                (room.type === 'location' && room.pincode === user.pincode) ||
                !!room.secretCode
      };
    });

    res.json(chatroomsWithMeta);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get chatroom by ID
exports.getChatroomById = async (req, res) => {
  try {
    const chatroom = await Chatroom.findById(req.params.id)
      .populate('creatorId', 'name profilePhotoURL')
      .populate('members', 'name profilePhotoURL')
      .populate('pendingRequests', 'name profilePhotoURL');
    
    if (!chatroom) {
      return res.status(404).json({ error: 'Chatroom not found' });
    }

    res.json(chatroom);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Join chatroom
exports.joinChatroom = async (req, res) => {
  try {
    const { secretCode } = req.body;
    const chatroom = await Chatroom.findById(req.params.id);
    
    if (!chatroom) {
      return res.status(404).json({ error: 'Chatroom not found' });
    }

    // Check if already a member
    if (chatroom.members.includes(req.userId)) {
      return res.status(400).json({ error: 'Already a member' });
    }

    if (chatroom.type === 'private') {
      // Check if secret code is provided and matches
      if (chatroom.secretCode && secretCode) {
        if (chatroom.secretCode === secretCode) {
          // Join directly with correct code
          chatroom.members.push(req.userId);
          await chatroom.save();
          return res.json({ message: 'Joined chatroom successfully with code' });
        } else {
          return res.status(400).json({ error: 'Invalid secret code' });
        }
      }
      
      // No code or code doesn't match - send join request
      if (!chatroom.pendingRequests.includes(req.userId)) {
        chatroom.pendingRequests.push(req.userId);
        await chatroom.save();
      }
      res.json({ message: 'Join request sent. Waiting for admin approval.' });
    } else {
      // Public or location - join directly
      chatroom.members.push(req.userId);
      await chatroom.save();
      res.json({ message: 'Joined chatroom successfully' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Approve join request
exports.approveJoinRequest = async (req, res) => {
  try {
    const { userId } = req.body;
    const chatroom = await Chatroom.findById(req.params.id);
    
    if (!chatroom) {
      return res.status(404).json({ error: 'Chatroom not found' });
    }

    // Check if requester is admin or creator
    const isAdmin = chatroom.admins.some(adminId => adminId.toString() === req.userId.toString());
    if (!isAdmin) {
      return res.status(403).json({ error: 'Only admins can approve requests' });
    }

    // Move from pending to members
    chatroom.pendingRequests = chatroom.pendingRequests.filter(
      id => id.toString() !== userId
    );
    
    if (!chatroom.members.includes(userId)) {
      chatroom.members.push(userId);
    }

    await chatroom.save();
    res.json({ message: 'Request approved' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get messages for a chatroom
exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.find({ roomId: req.params.id })
      .sort({ timestamp: 1 })
      .populate('senderId', 'name profilePhotoURL');
    
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Reject join request
exports.rejectJoinRequest = async (req, res) => {
  try {
    const { userId } = req.body;
    const chatroom = await Chatroom.findById(req.params.id);
    
    if (!chatroom) {
      return res.status(404).json({ error: 'Chatroom not found' });
    }

    // Check if requester is admin or creator
    const isAdmin = chatroom.admins.some(adminId => adminId.toString() === req.userId.toString());
    if (!isAdmin) {
      return res.status(403).json({ error: 'Only admins can reject requests' });
    }

    // Remove from pending requests
    chatroom.pendingRequests = chatroom.pendingRequests.filter(
      id => id.toString() !== userId
    );

    await chatroom.save();
    res.json({ message: 'Request rejected' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
