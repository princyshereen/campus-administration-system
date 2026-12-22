const express = require('express');
const {
    register,
    receiveProfilePicture,
    login,
    me,
    logout
} = require('../controllers/auth.controller');

const router = express.Router();

router.post('/auth/register', receiveProfilePicture, register);
router.post('/auth/login', login);
router.get('/auth/me', me);
router.post('/auth/logout', logout);

module.exports = router;
