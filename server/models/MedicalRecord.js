const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  // Record Details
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
  
  // Record Information
  title: {
    type: String,
    required: [true, 'Record title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  // Record Type and Category
  recordType: {
    type: String,
    enum: ['lab-report', 'prescription', 'x-ray', 'mri', 'ct-scan', 'blood-test', 'vaccination', 'surgery-report', 'consultation-note', 'other'],
    required: [true, 'Record type is required']
  },
  category: {
    type: String,
    enum: ['diagnostic', 'treatment', 'preventive', 'emergency', 'routine'],
    default: 'diagnostic'
  },
  
  // File Information
  fileUrl: {
    type: String,
    required: [true, 'File URL is required']
  },
  fileName: {
    type: String,
    required: [true, 'File name is required']
  },
  fileSize: {
    type: Number, // in bytes
    required: [true, 'File size is required']
  },
  fileType: {
    type: String,
    required: [true, 'File type is required']
  },
  cloudinaryId: {
    type: String,
    required: [true, 'Cloudinary ID is required']
  },
  
  // Medical Information
  diagnosis: {
    type: String,
    maxlength: [500, 'Diagnosis cannot exceed 500 characters']
  },
  symptoms: {
    type: String,
    maxlength: [500, 'Symptoms cannot exceed 500 characters']
  },
  treatment: {
    type: String,
    maxlength: [1000, 'Treatment cannot exceed 1000 characters']
  },
  medications: [{
    name: String,
    dosage: String,
    frequency: String,
    duration: String
  }],
  
  // Test Results (for lab reports)
  testResults: {
    testName: String,
    result: String,
    normalRange: String,
    unit: String,
    isAbnormal: {
      type: Boolean,
      default: false
    }
  },
  
  // Record Date
  recordDate: {
    type: Date,
    required: [true, 'Record date is required']
  },
  
  // Privacy and Access
  isPrivate: {
    type: Boolean,
    default: false
  },
  sharedWith: [{
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    }
  }],
  
  // Status
  status: {
    type: String,
    enum: ['active', 'archived', 'deleted'],
    default: 'active'
  },
  
  // Tags for easy search
  tags: [{
    type: String,
    trim: true
  }],
  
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

// Virtual for file size in human readable format
medicalRecordSchema.virtual('fileSizeFormatted').get(function() {
  const bytes = this.fileSize;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
});

// Virtual for record type display
medicalRecordSchema.virtual('recordTypeDisplay').get(function() {
  const typeMap = {
    'lab-report': 'Lab Report',
    'prescription': 'Prescription',
    'x-ray': 'X-Ray',
    'mri': 'MRI',
    'ct-scan': 'CT Scan',
    'blood-test': 'Blood Test',
    'vaccination': 'Vaccination',
    'surgery-report': 'Surgery Report',
    'consultation-note': 'Consultation Note',
    'other': 'Other'
  };
  return typeMap[this.recordType] || this.recordType;
});

// Virtual for category display
medicalRecordSchema.virtual('categoryDisplay').get(function() {
  const categoryMap = {
    'diagnostic': 'Diagnostic',
    'treatment': 'Treatment',
    'preventive': 'Preventive',
    'emergency': 'Emergency',
    'routine': 'Routine'
  };
  return categoryMap[this.category] || this.category;
});

// Indexes for better query performance
medicalRecordSchema.index({ patient: 1, recordDate: -1 });
medicalRecordSchema.index({ doctor: 1, recordDate: -1 });
medicalRecordSchema.index({ recordType: 1 });
medicalRecordSchema.index({ category: 1 });
medicalRecordSchema.index({ tags: 1 });

// Pre-save middleware to update updatedAt
medicalRecordSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Instance method to check if record can be viewed by user
medicalRecordSchema.methods.canBeViewedBy = function(userId, userType) {
  // Patient can always view their own records
  if (this.patient.toString() === userId.toString()) {
    return true;
  }
  
  // Doctor who created the record can view it
  if (this.doctor.toString() === userId.toString()) {
    return true;
  }
  
  // Check if record is shared with the user
  const shared = this.sharedWith.find(share => 
    share.doctor.toString() === userId.toString()
  );
  
  return !!shared;
};

// Instance method to check if record can be edited by user
medicalRecordSchema.methods.canBeEditedBy = function(userId, userType) {
  // Only the doctor who created the record can edit it
  return this.doctor.toString() === userId.toString();
};

// Static method to find records by patient
medicalRecordSchema.statics.findByPatient = function(patientId, userId, userType) {
  const query = { patient: patientId, status: 'active' };
  
  // If user is not the patient, check permissions
  if (userId.toString() !== patientId.toString()) {
    query.$or = [
      { doctor: userId },
      { 'sharedWith.doctor': userId }
    ];
  }
  
  return this.find(query)
    .populate('doctor', 'firstName lastName specialization')
    .sort({ recordDate: -1 });
};

// Static method to find records by type
medicalRecordSchema.statics.findByType = function(patientId, recordType) {
  return this.find({
    patient: patientId,
    recordType: recordType,
    status: 'active'
  }).sort({ recordDate: -1 });
};

// Static method to search records
medicalRecordSchema.statics.searchRecords = function(patientId, searchTerm) {
  return this.find({
    patient: patientId,
    status: 'active',
    $or: [
      { title: { $regex: searchTerm, $options: 'i' } },
      { description: { $regex: searchTerm, $options: 'i' } },
      { diagnosis: { $regex: searchTerm, $options: 'i' } },
      { symptoms: { $regex: searchTerm, $options: 'i' } },
      { tags: { $in: [new RegExp(searchTerm, 'i')] } }
    ]
  }).sort({ recordDate: -1 });
};

// Static method to get record statistics
medicalRecordSchema.statics.getStatistics = function(patientId) {
  return this.aggregate([
    { $match: { patient: mongoose.Types.ObjectId(patientId), status: 'active' } },
    {
      $group: {
        _id: '$recordType',
        count: { $sum: 1 }
      }
    }
  ]);
};

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema); 