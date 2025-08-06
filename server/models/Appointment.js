const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  // Appointment Details
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Patient is required']
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Doctor is required']
  },
  
  // Appointment Information
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required']
  },
  appointmentTime: {
    type: String,
    required: [true, 'Appointment time is required']
  },
  duration: {
    type: Number,
    default: 30, // minutes
    min: [15, 'Duration must be at least 15 minutes'],
    max: [120, 'Duration cannot exceed 120 minutes']
  },
  
  // Appointment Type and Status
  appointmentType: {
    type: String,
    enum: ['consultation', 'follow-up', 'emergency', 'routine-checkup'],
    default: 'consultation'
  },
  status: {
    type: String,
    enum: ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'],
    default: 'scheduled'
  },
  
  // Consultation Details
  symptoms: {
    type: String,
    maxlength: [500, 'Symptoms description cannot exceed 500 characters']
  },
  diagnosis: {
    type: String,
    maxlength: [500, 'Diagnosis cannot exceed 500 characters']
  },
  prescription: {
    type: String,
    maxlength: [1000, 'Prescription cannot exceed 1000 characters']
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  
  // Video Call Information
  callId: {
    type: String,
    unique: true,
    sparse: true
  },
  callStartTime: {
    type: Date
  },
  callEndTime: {
    type: Date
  },
  callDuration: {
    type: Number, // in seconds
    default: 0
  },
  
  // Payment Information
  fee: {
    type: Number,
    required: [true, 'Appointment fee is required'],
    min: [0, 'Fee cannot be negative']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['credit-card', 'debit-card', 'paypal', 'cash'],
    default: 'credit-card'
  },
  
  // Reminders and Notifications
  reminderSent: {
    type: Boolean,
    default: false
  },
  reminderSentAt: {
    type: Date
  },
  
  // Cancellation Information
  cancelledBy: {
    type: String,
    enum: ['patient', 'doctor', 'system']
  },
  cancellationReason: {
    type: String,
    maxlength: [200, 'Cancellation reason cannot exceed 200 characters']
  },
  cancelledAt: {
    type: Date
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Virtual for appointment status display
appointmentSchema.virtual('statusDisplay').get(function() {
  const statusMap = {
    'scheduled': 'Scheduled',
    'confirmed': 'Confirmed',
    'in-progress': 'In Progress',
    'completed': 'Completed',
    'cancelled': 'Cancelled',
    'no-show': 'No Show'
  };
  return statusMap[this.status] || this.status;
});

// Virtual for appointment type display
appointmentSchema.virtual('appointmentTypeDisplay').get(function() {
  const typeMap = {
    'consultation': 'Consultation',
    'follow-up': 'Follow-up',
    'emergency': 'Emergency',
    'routine-checkup': 'Routine Checkup'
  };
  return typeMap[this.appointmentType] || this.appointmentType;
});

// Virtual for formatted date and time
appointmentSchema.virtual('formattedDateTime').get(function() {
  const date = new Date(this.appointmentDate);
  return {
    date: date.toLocaleDateString(),
    time: this.appointmentTime,
    fullDateTime: `${date.toLocaleDateString()} at ${this.appointmentTime}`
  };
});

// Indexes for better query performance
appointmentSchema.index({ patient: 1, appointmentDate: 1 });
appointmentSchema.index({ doctor: 1, appointmentDate: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ appointmentDate: 1, status: 1 });

// Pre-save middleware to update updatedAt
appointmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Instance method to check if appointment is in the future
appointmentSchema.methods.isFuture = function() {
  const now = new Date();
  const appointmentDateTime = new Date(this.appointmentDate);
  const [hours, minutes] = this.appointmentTime.split(':');
  appointmentDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  
  return appointmentDateTime > now;
};

// Instance method to check if appointment can be cancelled
appointmentSchema.methods.canBeCancelled = function() {
  return this.status === 'scheduled' || this.status === 'confirmed';
};

// Instance method to calculate call duration
appointmentSchema.methods.calculateCallDuration = function() {
  if (this.callStartTime && this.callEndTime) {
    const duration = Math.floor((this.callEndTime - this.callStartTime) / 1000);
    this.callDuration = duration;
    return duration;
  }
  return 0;
};

// Static method to find upcoming appointments
appointmentSchema.statics.findUpcoming = function(userId, userType) {
  const query = userType === 'doctor' ? { doctor: userId } : { patient: userId };
  return this.find({
    ...query,
    appointmentDate: { $gte: new Date() },
    status: { $in: ['scheduled', 'confirmed'] }
  }).populate('patient', 'firstName lastName email').populate('doctor', 'firstName lastName specialization');
};

// Static method to find appointments by date range
appointmentSchema.statics.findByDateRange = function(startDate, endDate, userId, userType) {
  const query = userType === 'doctor' ? { doctor: userId } : { patient: userId };
  return this.find({
    ...query,
    appointmentDate: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  }).populate('patient', 'firstName lastName').populate('doctor', 'firstName lastName specialization');
};

// Static method to get appointment statistics
appointmentSchema.statics.getStatistics = function(userId, userType) {
  const query = userType === 'doctor' ? { doctor: userId } : { patient: userId };
  
  return this.aggregate([
    { $match: query },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

module.exports = mongoose.model('Appointment', appointmentSchema); 