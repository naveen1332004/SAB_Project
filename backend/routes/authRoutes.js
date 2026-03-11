const express = require('express');
const router = express.Router();
const { 
    login, 
    register, 
    getAllUsers,
    forgotUsername,
    forgotPassword 
} = require('../controllers/authController.js');

// POST login
router.post('/login', login);

// POST register new user
router.post('/register', register);

// GET all users (admin only)
router.get('/users', getAllUsers);

// POST forgot username
router.post('/forgot-username', forgotUsername);

// POST forgot password
router.post('/forgot-password', forgotPassword);

module.exports = router;