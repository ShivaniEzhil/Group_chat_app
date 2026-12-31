const express = require('express');
const router = express.Router();

const signupController = require('../controller/signupController');
const loginController = require('../controller/loginController');
const authMiddleware = require('../middleware/authMiddleware')

router.post('/signup', signupController.addUser);

router.get('/profile', authMiddleware, signupController.getUser);

router.post('/login', loginController.addLogin);

module.exports = router;