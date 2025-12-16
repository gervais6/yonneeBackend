const express = require('express');
const router = express.Router();
const { 
  getDashboardStats,
  getAllUsers,
  getAllReservations,
  updateReservationStatus,
  deleteReservation,
  getAllSubmissions,
  createSubmission,
  updateSubmission,
  deleteSubmission
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

// Toutes les routes admin nécessitent une authentification et le rôle admin
router.use(protect);
router.use(admin);

// Dashboard
router.get('/dashboard', getDashboardStats);

// Gestion des utilisateurs
router.get('/users', getAllUsers);

// Gestion des réservations
router.get('/reservations', getAllReservations);
router.put('/reservations/:id/status', updateReservationStatus);
router.delete('/reservations/:id', deleteReservation);

// Gestion des soumissions (départs)
router.get('/submissions', getAllSubmissions);
router.post('/submissions', createSubmission);
router.put('/submissions/:id', updateSubmission);
router.delete('/submissions/:id', deleteSubmission);

module.exports = router;