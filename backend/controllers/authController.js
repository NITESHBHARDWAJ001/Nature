const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Signup
exports.signup = async (req, res) => {
  try {
    const { name, email, password, profilePhotoURL, bio, pincode } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Create user
    const user = new User({
      name,
      email,
      password,
      profilePhotoURL,
      bio,
      pincode
    });

    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePhotoURL: user.profilePhotoURL,
        bio: user.bio,
        pincode: user.pincode,
        isPrivate: user.isPrivate,
        website: user.website,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if banned
    if (user.isBanned) {
      return res.status(403).json({ error: 'Account has been banned' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePhotoURL: user.profilePhotoURL,
        bio: user.bio,
        pincode: user.pincode,
        isPrivate: user.isPrivate,
        website: user.website,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get user by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all users (for chat/search)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ isBanned: false }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Search users
exports.searchUsers = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query || query.trim() === '') {
      return res.json([]);
    }

    const users = await User.find({
      isBanned: false,
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { bio: { $regex: query, $options: 'i' } }
      ]
    }).select('-password').limit(20);

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, profilePhotoURL, pincode, isPrivate, website } = req.body;
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (profilePhotoURL !== undefined) user.profilePhotoURL = profilePhotoURL;
    if (pincode !== undefined) user.pincode = pincode;
    if (isPrivate !== undefined) user.isPrivate = isPrivate;
    if (website !== undefined) user.website = website;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePhotoURL: user.profilePhotoURL,
        bio: user.bio,
        pincode: user.pincode,
        isPrivate: user.isPrivate,
        website: user.website,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Follow user
exports.followUser = async (req, res) => {
  try {
    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.userId);

    if (!userToFollow) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (req.params.id === req.userId.toString()) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    // Check if already following
    if (currentUser.following.includes(req.params.id)) {
      return res.status(400).json({ error: 'Already following this user' });
    }

    // If account is private, send follow request
    if (userToFollow.isPrivate) {
      // Check if request already sent
      if (userToFollow.followRequests.includes(req.userId)) {
        return res.status(400).json({ error: 'Follow request already sent' });
      }
      
      userToFollow.followRequests.push(req.userId);
      await userToFollow.save();
      
      return res.json({ message: 'Follow request sent', status: 'pending' });
    }

    // If public account, follow directly
    currentUser.following.push(req.params.id);
    userToFollow.followers.push(req.userId);

    await currentUser.save();
    await userToFollow.save();

    res.json({ message: 'User followed successfully', status: 'following' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Accept follow request
exports.acceptFollowRequest = async (req, res) => {
  try {
    const currentUser = await User.findById(req.userId);
    const requester = await User.findById(req.params.id);

    if (!requester) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Remove from follow requests
    currentUser.followRequests = currentUser.followRequests.filter(
      id => id.toString() !== req.params.id
    );

    // Add to followers
    currentUser.followers.push(req.params.id);
    requester.following.push(req.userId);

    await currentUser.save();
    await requester.save();

    res.json({ message: 'Follow request accepted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Reject follow request
exports.rejectFollowRequest = async (req, res) => {
  try {
    const currentUser = await User.findById(req.userId);

    currentUser.followRequests = currentUser.followRequests.filter(
      id => id.toString() !== req.params.id
    );

    await currentUser.save();

    res.json({ message: 'Follow request rejected' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Unfollow user
exports.unfollowUser = async (req, res) => {
  try {
    const userToUnfollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.userId);

    if (!userToUnfollow) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Remove from following and followers
    currentUser.following = currentUser.following.filter(
      id => id.toString() !== req.params.id
    );
    userToUnfollow.followers = userToUnfollow.followers.filter(
      id => id.toString() !== req.userId.toString()
    );

    await currentUser.save();
    await userToUnfollow.save();

    res.json({ message: 'User unfollowed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
