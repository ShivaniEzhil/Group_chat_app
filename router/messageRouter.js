const express = require('express');
const router = express.Router();

const messageController = require('../controller/messageController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/message', authMiddleware, messageController.addMessage);
router.get('/message', authMiddleware, messageController.getMessages);

module.exports = router;