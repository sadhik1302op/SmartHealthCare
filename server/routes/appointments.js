const express = require('express');
const { body, validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Chat = require('../models/Chat');

const router = express.Router();

/**
 * @route   GET /api/appointments
 * @desc    Get appointments for the authenticated user
 * @access  Private
 */
router.get('/', async (req, res) => {
  try {
    const { status, date, page = 1, limit = 10 } = req.query;
    const userId = req.user._id;
    const userType = req.user.userType;

    // Build query
    let query = {};
    if (userType === 'doctor') {
      query.doctor = userId;
    } else {
      query.patient = userId;
    }

    if (status) {
      query.status = status;
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.appointmentDate = {
        $gte: startDate,
        $lt: endDate
      };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get appointments with populated user data
    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName specialization profileImage')
      .sort({ appointmentDate: 1, appointmentTime: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Appointment.countDocuments(query);

    res.json({
      success: true,
      data: {
        appointments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get appointments',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/appointments
 * @desc    Create a new appointment
 * @access  Private
 */
router.post('/', [
  body('doctorId')
    .isMongoId()
    .withMessage('Valid doctor ID is required'),
  
  body('appointmentDate')
    .isISO8601()
    .withMessage('Valid appointment date is required'),
  
  body('appointmentTime')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Valid appointment time is required (HH:MM format)'),
  
  body('appointmentType')
    .optional()
    .isIn(['consultation', 'follow-up', 'emergency', 'routine-checkup'])
    .withMessage('Invalid appointment type'),
  
  body('symptoms')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Symptoms cannot exceed 500 characters'),
  
  body('fee')
    .isFloat({ min: 0 })
    .withMessage('Valid fee amount is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      doctorId,
      appointmentDate,
      appointmentTime,
      appointmentType = 'consultation',
      symptoms,
      fee
    } = req.body;

    // Check if user is a patient
    if (req.user.userType !== 'patient') {
      return res.status(403).json({
        success: false,
        message: 'Only patients can book appointments'
      });
    }

    // Verify doctor exists and is active
    const doctor = await User.findOne({ 
      _id: doctorId, 
      userType: 'doctor', 
      isActive: true 
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found or inactive'
      });
    }

    // Check if appointment date is in the future
    const appointmentDateTime = new Date(appointmentDate);
    const [hours, minutes] = appointmentTime.split(':');
    appointmentDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    if (appointmentDateTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Appointment must be scheduled for a future date and time'
      });
    }

    // Check for scheduling conflicts (30-minute buffer)
    const bufferTime = 30 * 60 * 1000; // 30 minutes in milliseconds
    const appointmentStart = appointmentDateTime.getTime();
    const appointmentEnd = appointmentStart + (30 * 60 * 1000); // 30 minutes duration

    const conflictingAppointment = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate: appointmentDate,
      status: { $in: ['scheduled', 'confirmed'] },
      $or: [
        {
          appointmentTime: {
            $gte: new Date(appointmentStart - bufferTime).toTimeString().slice(0, 5),
            $lt: new Date(appointmentEnd + bufferTime).toTimeString().slice(0, 5)
          }
        }
      ]
    });

    if (conflictingAppointment) {
      return res.status(400).json({
        success: false,
        message: 'Time slot is not available. Please choose another time.'
      });
    }

    // Create appointment
    const appointment = new Appointment({
      patient: req.user._id,
      doctor: doctorId,
      appointmentDate,
      appointmentTime,
      appointmentType,
      symptoms,
      fee
    });

    await appointment.save();

    // Create chat for this appointment
    await Chat.createAppointmentChat(appointment._id, req.user._id, doctorId);

    // Populate user data for response
    await appointment.populate('patient', 'firstName lastName email');
    await appointment.populate('doctor', 'firstName lastName specialization');

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: {
        appointment
      }
    });

  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to book appointment',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/appointments/:id
 * @desc    Get specific appointment details
 * @access  Private
 */
router.get('/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName specialization profileImage');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user has access to this appointment
    if (appointment.patient._id.toString() !== req.user._id.toString() &&
        appointment.doctor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this appointment'
      });
    }

    res.json({
      success: true,
      data: {
        appointment
      }
    });

  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get appointment',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   PUT /api/appointments/:id
 * @desc    Update appointment (status, notes, etc.)
 * @access  Private
 */
router.put('/:id', [
  body('status')
    .optional()
    .isIn(['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'])
    .withMessage('Invalid appointment status'),
  
  body('diagnosis')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Diagnosis cannot exceed 500 characters'),
  
  body('prescription')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Prescription cannot exceed 1000 characters'),
  
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user has access to update this appointment
    if (appointment.patient.toString() !== req.user._id.toString() &&
        appointment.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this appointment'
      });
    }

    const { status, diagnosis, prescription, notes, cancellationReason } = req.body;

    // Update appointment
    const updateData = {};
    if (status) updateData.status = status;
    if (diagnosis) updateData.diagnosis = diagnosis;
    if (prescription) updateData.prescription = prescription;
    if (notes) updateData.notes = notes;

    // Handle cancellation
    if (status === 'cancelled') {
      updateData.cancelledBy = req.user.userType;
      updateData.cancellationReason = cancellationReason;
      updateData.cancelledAt = new Date();
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
    .populate('patient', 'firstName lastName email')
    .populate('doctor', 'firstName lastName specialization');

    res.json({
      success: true,
      message: 'Appointment updated successfully',
      data: {
        appointment: updatedAppointment
      }
    });

  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update appointment',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   DELETE /api/appointments/:id
 * @desc    Cancel appointment
 * @access  Private
 */
router.delete('/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user can cancel this appointment
    if (appointment.patient.toString() !== req.user._id.toString() &&
        appointment.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this appointment'
      });
    }

    // Check if appointment can be cancelled
    if (!appointment.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'Appointment cannot be cancelled at this stage'
      });
    }

    // Cancel appointment
    appointment.status = 'cancelled';
    appointment.cancelledBy = req.user.userType;
    appointment.cancelledAt = new Date();
    await appointment.save();

    res.json({
      success: true,
      message: 'Appointment cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel appointment',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/appointments/upcoming
 * @desc    Get upcoming appointments
 * @access  Private
 */
router.get('/upcoming', async (req, res) => {
  try {
    const upcomingAppointments = await Appointment.findUpcoming(
      req.user._id,
      req.user.userType
    );

    res.json({
      success: true,
      data: {
        appointments: upcomingAppointments
      }
    });

  } catch (error) {
    console.error('Get upcoming appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get upcoming appointments',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/appointments/statistics
 * @desc    Get appointment statistics
 * @access  Private
 */
router.get('/statistics', async (req, res) => {
  try {
    const statistics = await Appointment.getStatistics(req.user._id, req.user.userType);

    res.json({
      success: true,
      data: {
        statistics
      }
    });

  } catch (error) {
    console.error('Get appointment statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get appointment statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router; 