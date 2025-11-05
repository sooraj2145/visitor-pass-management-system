const express = require('express');
const router = express.Router();

const {
  createAppointment,
  getAllAppointments,
  getAppointment,
  approveAppointment,
  rejectAppointment,
  cancelAppointment,
  updateAppointment,
  getAppointmentStats
} = require('../controllers/appointmentController'); // ✅ fixed typo

const auth = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// all routes require authentication
router.use(auth);

// Create appointment
router.post('/', createAppointment);

// Get appointments
router.get('/', getAllAppointments);

// Get appointment statistics
router.get('/stats', getAppointmentStats);

// Get single appointment
router.get('/:id', getAppointment);

// Approve appointment
router.patch('/:id/approve', checkRole('admin', 'employee'), approveAppointment);

// Reject appointment
router.patch('/:id/reject', checkRole('admin', 'employee'), rejectAppointment);

// Cancel appointment (✅ restricted)
router.patch('/:id/cancel', checkRole('admin', 'employee'), cancelAppointment);

// Update appointment
router.patch('/:id', updateAppointment);

module.exports = router;
