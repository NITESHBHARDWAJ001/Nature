const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware, eventController.createEvent);
router.get('/', authMiddleware, eventController.getEvents);
router.get('/:id', authMiddleware, eventController.getEventById);
router.post('/:id/join', authMiddleware, eventController.joinEvent);

module.exports = router;
