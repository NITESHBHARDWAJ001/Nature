const express = require('express');
const router = express.Router();
const chatroomController = require('../controllers/chatroomController');
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware, chatroomController.createChatroom);
router.get('/', authMiddleware, chatroomController.getChatrooms);
router.get('/:id', authMiddleware, chatroomController.getChatroomById);
router.post('/:id/join', authMiddleware, chatroomController.joinChatroom);
router.post('/:id/approve', authMiddleware, chatroomController.approveJoinRequest);
router.post('/:id/reject', authMiddleware, chatroomController.rejectJoinRequest);
router.get('/:id/messages', authMiddleware, chatroomController.getMessages);

module.exports = router;
