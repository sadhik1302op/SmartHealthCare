const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to authenticate JWT token
 * Verifies the token and attaches user data to request object
 */
const authenticateToken = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

/**
 * Middleware to check if user is a doctor
 */
const requireDoctor = (req, res, next) => {
  if (req.user.userType !== 'doctor') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Doctor privileges required.'
    });
  }
  next();
};

/**
 * Middleware to check if user is a patient
 */
const requirePatient = (req, res, next) => {
  if (req.user.userType !== 'patient') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Patient privileges required.'
    });
  }
  next();
};

/**
 * Middleware to check if user is verified
 */
const requireVerified = (req, res, next) => {
  if (!req.user.isVerified) {
    return res.status(403).json({
      success: false,
      message: 'Account verification required'
    });
  }
  next();
};

/**
 * Middleware to generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

/**
 * Middleware to check if user can access specific resource
 * For example: patient can only access their own data
 */
const checkResourceAccess = (resourceType) => {
  return (req, res, next) => {
    const userId = req.user._id.toString();
    
    switch (resourceType) {
      case 'appointment':
        // Check if user is part of the appointment
        if (req.appointment.patient.toString() !== userId && 
            req.appointment.doctor.toString() !== userId) {
          return res.status(403).json({
            success: false,
            message: 'Access denied to this appointment'
          });
        }
        break;
        
      case 'medicalRecord':
        // Check if user can access the medical record
        if (!req.medicalRecord.canBeViewedBy(userId, req.user.userType)) {
          return res.status(403).json({
            success: false,
            message: 'Access denied to this medical record'
          });
        }
        break;
        
      case 'chat':
        // Check if user is participant in the chat
        if (!req.chat.isParticipant(userId)) {
          return res.status(403).json({
            success: false,
            message: 'Access denied to this chat'
          });
        }
        break;
        
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid resource type'
        });
    }
    
    next();
  };
};

/**
 * Middleware to rate limit specific actions
 */
const rateLimit = (maxRequests, windowMs) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const userId = req.user._id.toString();
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Clean old requests
    if (requests.has(userId)) {
      requests.set(userId, requests.get(userId).filter(time => time > windowStart));
    } else {
      requests.set(userId, []);
    }
    
    const userRequests = requests.get(userId);
    
    if (userRequests.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.'
      });
    }
    
    userRequests.push(now);
    next();
  };
};

module.exports = {
  authenticateToken,
  requireDoctor,
  requirePatient,
  requireVerified,
  generateToken,
  checkResourceAccess,
  rateLimit
}; 