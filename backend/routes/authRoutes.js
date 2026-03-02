const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/profile', authMiddleware, authController.getProfile);
router.put('/profile', authMiddleware, authController.updateProfile);
router.get('/users/search', authMiddleware, authController.searchUsers);
router.get('/users', authMiddleware, authController.getAllUsers);
router.get('/users/:id', authMiddleware, authController.getUserById);
router.post('/users/:id/follow', authMiddleware, authController.followUser);
router.post('/users/:id/unfollow', authMiddleware, authController.unfollowUser);
router.post('/users/:id/accept', authMiddleware, authController.acceptFollowRequest);
router.post('/users/:id/reject', authMiddleware, authController.rejectFollowRequest);

module.exports = router;
