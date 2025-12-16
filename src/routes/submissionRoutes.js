const express = require('express');
const router = express.Router();
const {
  getAllSubmissionsPublic,
  getSubmissionByIdPublic,
  createReservationForSubmission
} = require('../controllers/submissionController');

// Routes publiques
router.get('/', getAllSubmissionsPublic);
router.get('/:id', getSubmissionByIdPublic);
router.post('/:id/reservations', createReservationForSubmission);

module.exports = router;