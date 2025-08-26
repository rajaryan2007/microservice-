const express = require('express');
const { registrationUser,loginUser,refreshTokenControler,logoutUser } = require('../controller/identity-controller');
const router = express.Router();

// Only POST allowed for registration
router.post('/register', registrationUser);
router.post('/login',loginUser);
router.post('/refersh',refreshTokenControler);
router.post('/logout',logoutUser);

// Reject all other methods
router.all('/register', (req, res) => {
  res.status(405).json({ success: false, message: 'Method Not Allowed' });
});

module.exports = router;
