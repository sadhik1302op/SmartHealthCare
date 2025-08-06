const express = require('express');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const MedicalRecord = require('../models/MedicalRecord');
const User = require('../models/User');

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer for file upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow only specific file types
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, PDF, and TXT files are allowed.'), false);
    }
  }
});

/**
 * @route   GET /api/records
 * @desc    Get medical records for the authenticated user
 * @access  Private
 */
router.get('/', async (req, res) => {
  try {
    const { recordType, category, search, page = 1, limit = 10 } = req.query;
    const userId = req.user._id;
    const userType = req.user.userType;

    // Build query
    let query = { status: 'active' };
    
    if (userType === 'patient') {
      query.patient = userId;
    } else {
      // For doctors, get records they created or have access to
      query.$or = [
        { doctor: userId },
        { 'sharedWith.doctor': userId }
      ];
    }

    if (recordType) {
      query.recordType = recordType;
    }

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { diagnosis: { $regex: search, $options: 'i' } },
        { symptoms: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get records with populated user data
    const records = await MedicalRecord.find(query)
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName specialization')
      .sort({ recordDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await MedicalRecord.countDocuments(query);

    res.json({
      success: true,
      data: {
        records,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get medical records error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get medical records',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/records
 * @desc    Upload a new medical record
 * @access  Private
 */
router.post('/', [
  upload.single('file'),
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  
  body('recordType')
    .isIn(['lab-report', 'prescription', 'x-ray', 'mri', 'ct-scan', 'blood-test', 'vaccination', 'surgery-report', 'consultation-note', 'other'])
    .withMessage('Invalid record type'),
  
  body('category')
    .optional()
    .isIn(['diagnostic', 'treatment', 'preventive', 'emergency', 'routine'])
    .withMessage('Invalid category'),
  
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  
  body('diagnosis')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Diagnosis cannot exceed 500 characters'),
  
  body('symptoms')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Symptoms cannot exceed 500 characters'),
  
  body('treatment')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Treatment cannot exceed 1000 characters'),
  
  body('recordDate')
    .isISO8601()
    .withMessage('Valid record date is required'),
  
  body('patientId')
    .isMongoId()
    .withMessage('Valid patient ID is required')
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

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File is required'
      });
    }

    const {
      title,
      recordType,
      category = 'diagnostic',
      description,
      diagnosis,
      symptoms,
      treatment,
      recordDate,
      patientId,
      tags
    } = req.body;

    // Check if user is a doctor
    if (req.user.userType !== 'doctor') {
      return res.status(403).json({
        success: false,
        message: 'Only doctors can upload medical records'
      });
    }

    // Verify patient exists
    const patient = await User.findOne({ 
      _id: patientId, 
      userType: 'patient', 
      isActive: true 
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found or inactive'
      });
    }

    // Upload file to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'medical-records',
          resource_type: 'auto',
          allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'txt']
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      uploadStream.end(req.file.buffer);
    });

    // Create medical record
    const medicalRecord = new MedicalRecord({
      patient: patientId,
      doctor: req.user._id,
      title,
      description,
      recordType,
      category,
      fileUrl: uploadResult.secure_url,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      cloudinaryId: uploadResult.public_id,
      diagnosis,
      symptoms,
      treatment,
      recordDate: new Date(recordDate),
      tags: tags ? tags.split(',').map(tag => tag.trim()) : []
    });

    await medicalRecord.save();

    // Populate user data for response
    await medicalRecord.populate('patient', 'firstName lastName');
    await medicalRecord.populate('doctor', 'firstName lastName specialization');

    res.status(201).json({
      success: true,
      message: 'Medical record uploaded successfully',
      data: {
        record: medicalRecord
      }
    });

  } catch (error) {
    console.error('Upload medical record error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload medical record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/records/:id
 * @desc    Get specific medical record details
 * @access  Private
 */
router.get('/:id', async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id)
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName specialization');

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Medical record not found'
      });
    }

    // Check if user has access to this record
    if (!record.canBeViewedBy(req.user._id, req.user.userType)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this medical record'
      });
    }

    res.json({
      success: true,
      data: {
        record
      }
    });

  } catch (error) {
    console.error('Get medical record error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get medical record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   PUT /api/records/:id
 * @desc    Update medical record
 * @access  Private
 */
router.put('/:id', [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  
  body('diagnosis')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Diagnosis cannot exceed 500 characters'),
  
  body('symptoms')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Symptoms cannot exceed 500 characters'),
  
  body('treatment')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Treatment cannot exceed 1000 characters')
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

    const record = await MedicalRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Medical record not found'
      });
    }

    // Check if user can edit this record
    if (!record.canBeEditedBy(req.user._id, req.user.userType)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to edit this medical record'
      });
    }

    const {
      title,
      description,
      diagnosis,
      symptoms,
      treatment,
      tags
    } = req.body;

    // Update record
    const updateData = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (diagnosis) updateData.diagnosis = diagnosis;
    if (symptoms) updateData.symptoms = symptoms;
    if (treatment) updateData.treatment = treatment;
    if (tags) updateData.tags = tags.split(',').map(tag => tag.trim());

    const updatedRecord = await MedicalRecord.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
    .populate('patient', 'firstName lastName')
    .populate('doctor', 'firstName lastName specialization');

    res.json({
      success: true,
      message: 'Medical record updated successfully',
      data: {
        record: updatedRecord
      }
    });

  } catch (error) {
    console.error('Update medical record error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update medical record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   DELETE /api/records/:id
 * @desc    Delete medical record
 * @access  Private
 */
router.delete('/:id', async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Medical record not found'
      });
    }

    // Check if user can delete this record
    if (!record.canBeEditedBy(req.user._id, req.user.userType)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to delete this medical record'
      });
    }

    // Delete file from Cloudinary
    if (record.cloudinaryId) {
      await cloudinary.uploader.destroy(record.cloudinaryId);
    }

    // Soft delete the record
    record.status = 'deleted';
    await record.save();

    res.json({
      success: true,
      message: 'Medical record deleted successfully'
    });

  } catch (error) {
    console.error('Delete medical record error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete medical record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/records/statistics
 * @desc    Get medical record statistics
 * @access  Private
 */
router.get('/statistics', async (req, res) => {
  try {
    const userId = req.user._id;
    const userType = req.user.userType;

    let statistics;
    if (userType === 'patient') {
      statistics = await MedicalRecord.getStatistics(userId);
    } else {
      // For doctors, get statistics of records they created
      statistics = await MedicalRecord.aggregate([
        { $match: { doctor: userId, status: 'active' } },
        {
          $group: {
            _id: '$recordType',
            count: { $sum: 1 }
          }
        }
      ]);
    }

    res.json({
      success: true,
      data: {
        statistics
      }
    });

  } catch (error) {
    console.error('Get medical record statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get medical record statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router; 