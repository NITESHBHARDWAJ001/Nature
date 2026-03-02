const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/admin');

router.delete('/posts/:id', authMiddleware, adminMiddleware, adminController.deletePost);
router.post('/users/:id/ban', authMiddleware, adminMiddleware, adminController.banUser);
router.post('/users/:id/unban', authMiddleware, adminMiddleware, adminController.unbanUser);
router.post('/users/:id/approve-ngo', authMiddleware, adminMiddleware, adminController.approveNGO);

module.exports = router;
