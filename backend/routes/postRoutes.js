const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware, postController.createPost);
router.get('/', authMiddleware, postController.getFeed);
router.get('/social-feed', authMiddleware, postController.getSocialFeed);
router.get('/user/:userId', authMiddleware, postController.getPostsByUser);
router.get('/:id', authMiddleware, postController.getPostById);
router.post('/:id/like', authMiddleware, postController.likePost);
router.post('/:id/comment', authMiddleware, postController.commentOnPost);
router.post('/:id/repost', authMiddleware, postController.repostPost);
router.delete('/:id', authMiddleware, postController.deletePost);

module.exports = router;
