const express = require('express');
const router = express.Router();
const directMessageController = require('../controllers/directMessageController');
const authMiddleware = require('../middleware/auth');

router.get('/conversations', authMiddleware, directMessageController.getAllConversations);
router.get('/:userId', authMiddleware, directMessageController.getConversation);

module.exports = router;
