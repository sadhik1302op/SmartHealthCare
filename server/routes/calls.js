const express = require('express');
const { body, validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');
const User = require('../models/User');

const router = express.Router();

/**
 * @route   POST /api/calls/start
 * @desc    Start a video call for an appointment
 * @access  Private
 */
router.post('/start', [
  body('appointmentId')
    .isMongoId()
    .withMessage('Valid appointment ID is required')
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

    const { appointmentId } = req.body;
    const userId = req.user._id;

    // Find the appointment
    const appointment = await Appointment.findById(appointmentId)
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName specialization');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user is part of this appointment
    if (appointment.patient._id.toString() !== userId.toString() &&
        appointment.doctor._id.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this appointment'
      });
    }

    // Check if appointment is in the correct status
    if (!['scheduled', 'confirmed'].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: 'Appointment is not in a valid state for video call'
      });
    }

    // Check if appointment time is now (with 15-minute buffer)
    const now = new Date();
    const appointmentDateTime = new Date(appointment.appointmentDate);
    const [hours, minutes] = appointment.appointmentTime.split(':');
    appointmentDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    const bufferTime = 15 * 60 * 1000; // 15 minutes
    const timeDiff = Math.abs(now.getTime() - appointmentDateTime.getTime());
    
    if (timeDiff > bufferTime) {
      return res.status(400).json({
        success: false,
        message: 'Video call can only be started within 15 minutes of appointment time'
      });
    }

    // Generate unique call ID
    const callId = `call_${appointmentId}_${Date.now()}`;

    // Update appointment with call information
    appointment.callId = callId;
    appointment.callStartTime = new Date();
    appointment.status = 'in-progress';
    await appointment.save();

    res.json({
      success: true,
      message: 'Video call started successfully',
      data: {
        callId,
        appointment: {
          id: appointment._id,
          patient: appointment.patient,
          doctor: appointment.doctor,
          appointmentDate: appointment.appointmentDate,
          appointmentTime: appointment.appointmentTime,
          status: appointment.status
        }
      }
    });

  } catch (error) {
    console.error('Start call error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start video call',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/calls/end
 * @desc    End a video call
 * @access  Private
 */
router.post('/end', [
  body('appointmentId')
    .isMongoId()
    .withMessage('Valid appointment ID is required'),
  
  body('callDuration')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Call duration must be a non-negative integer')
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

    const { appointmentId, callDuration } = req.body;
    const userId = req.user._id;

    // Find the appointment
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user is part of this appointment
    if (appointment.patient.toString() !== userId.toString() &&
        appointment.doctor.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this appointment'
      });
    }

    // Check if call is in progress
    if (appointment.status !== 'in-progress' || !appointment.callStartTime) {
      return res.status(400).json({
        success: false,
        message: 'No active call found for this appointment'
      });
    }

    // End the call
    appointment.callEndTime = new Date();
    appointment.status = 'completed';
    
    // Calculate call duration if not provided
    if (callDuration) {
      appointment.callDuration = callDuration;
    } else {
      const duration = Math.floor((appointment.callEndTime - appointment.callStartTime) / 1000);
      appointment.callDuration = duration;
    }

    await appointment.save();

    res.json({
      success: true,
      message: 'Video call ended successfully',
      data: {
        appointment: {
          id: appointment._id,
          callDuration: appointment.callDuration,
          status: appointment.status
        }
      }
    });

  } catch (error) {
    console.error('End call error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to end video call',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/calls/appointment/:appointmentId
 * @desc    Get call information for an appointment
 * @access  Private
 */
router.get('/appointment/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const userId = req.user._id;

    // Find the appointment
    const appointment = await Appointment.findById(appointmentId)
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName specialization');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user is part of this appointment
    if (appointment.patient._id.toString() !== userId.toString() &&
        appointment.doctor._id.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this appointment'
      });
    }

    // Check if call can be started
    const now = new Date();
    const appointmentDateTime = new Date(appointment.appointmentDate);
    const [hours, minutes] = appointment.appointmentTime.split(':');
    appointmentDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    const bufferTime = 15 * 60 * 1000; // 15 minutes
    const timeDiff = Math.abs(now.getTime() - appointmentDateTime.getTime());
    const canStartCall = timeDiff <= bufferTime && 
                        ['scheduled', 'confirmed'].includes(appointment.status);

    res.json({
      success: true,
      data: {
        appointment: {
          id: appointment._id,
          patient: appointment.patient,
          doctor: appointment.doctor,
          appointmentDate: appointment.appointmentDate,
          appointmentTime: appointment.appointmentTime,
          status: appointment.status,
          callId: appointment.callId,
          callStartTime: appointment.callStartTime,
          callEndTime: appointment.callEndTime,
          callDuration: appointment.callDuration
        },
        canStartCall,
        isInProgress: appointment.status === 'in-progress'
      }
    });

  } catch (error) {
    console.error('Get call info error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get call information',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/calls/active
 * @desc    Get active calls for the user
 * @access  Private
 */
router.get('/active', async (req, res) => {
  try {
    const userId = req.user._id;
    const userType = req.user.userType;

    // Build query
    let query = { status: 'in-progress' };
    if (userType === 'doctor') {
      query.doctor = userId;
    } else {
      query.patient = userId;
    }

    // Get active calls
    const activeCalls = await Appointment.find(query)
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName specialization')
      .sort({ callStartTime: -1 });

    res.json({
      success: true,
      data: {
        activeCalls
      }
    });

  } catch (error) {
    console.error('Get active calls error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get active calls',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/calls/history
 * @desc    Get call history for the user
 * @access  Private
 */
router.get('/history', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const userId = req.user._id;
    const userType = req.user.userType;

    // Build query for completed calls
    let query = { 
      status: 'completed',
      callStartTime: { $exists: true },
      callEndTime: { $exists: true }
    };
    
    if (userType === 'doctor') {
      query.doctor = userId;
    } else {
      query.patient = userId;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get call history
    const callHistory = await Appointment.find(query)
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName specialization')
      .sort({ callEndTime: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Appointment.countDocuments(query);

    res.json({
      success: true,
      data: {
        callHistory,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get call history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get call history',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router; 