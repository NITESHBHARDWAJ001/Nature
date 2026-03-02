const express = require('express');
const router = express.Router();
const { getOnlineUsers, isUserOnline } = require('../controllers/statusController');
const authMiddleware = require('../middleware/auth');

// Get all online users
router.get('/online-users', authMiddleware, getOnlineUsers);

// Check if specific user is online
router.get('/online-users/:userId', authMiddleware, isUserOnline);

module.exports = router;
