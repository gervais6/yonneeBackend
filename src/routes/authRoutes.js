const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  getMe,
  adminLogin 
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Routes publiques
router.post('/register', register);
router.post('/login', login);
router.post('/admin/login', adminLogin);

// Routes protégées
router.get('/me', protect, getMe);

module.exports = router;