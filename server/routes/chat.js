const express = require('express');
const { body, validationResult } = require('express-validator');
const Chat = require('../models/Chat');
const User = require('../models/User');

const router = express.Router();

/**
 * @route   GET /api/chat
 * @desc    Get all chats for the authenticated user
 * @access  Private
 */
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user._id;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get chats for user
    const chats = await Chat.findChatsForUser(userId)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Chat.countDocuments({
      'participants.user': userId,
      status: { $ne: 'closed' }
    });

    res.json({
      success: true,
      data: {
        chats,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get chats',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/chat/:chatId
 * @desc    Get specific chat with messages
 * @access  Private
 */
router.get('/:chatId', async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;

    // Find the chat
    const chat = await Chat.findById(chatId)
      .populate('participants.user', 'firstName lastName profileImage userType')
      .populate('appointment', 'appointmentDate appointmentTime status');

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Check if user is participant in this chat
    if (!chat.isParticipant(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this chat'
      });
    }

    // Mark messages as read for this user
    chat.markAsRead(userId);
    await chat.save();

    res.json({
      success: true,
      data: {
        chat
      }
    });

  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get chat',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/chat/:chatId/messages
 * @desc    Send a message in a chat
 * @access  Private
 */
router.post('/:chatId/messages', [
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message content must be between 1 and 1000 characters'),
  
  body('messageType')
    .optional()
    .isIn(['text', 'image', 'file', 'system'])
    .withMessage('Invalid message type')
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

    const { chatId } = req.params;
    const { content, messageType = 'text', fileData } = req.body;
    const userId = req.user._id;

    // Find the chat
    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Check if user is participant in this chat
    if (!chat.isParticipant(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this chat'
      });
    }

    // Add message to chat
    const message = chat.addMessage(userId, content, messageType, fileData);
    await chat.save();

    // Populate sender information
    await chat.populate('participants.user', 'firstName lastName profileImage userType');

    res.json({
      success: true,
      message: 'Message sent successfully',
      data: {
        message,
        chat: {
          id: chat._id,
          lastMessageAt: chat.lastMessageAt,
          unreadCounts: chat.unreadCounts
        }
      }
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/chat/appointment/:appointmentId
 * @desc    Get or create chat for an appointment
 * @access  Private
 */
router.get('/appointment/:appointmentId', async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const userId = req.user._id;

    // Find existing chat for this appointment
    let chat = await Chat.findAppointmentChat(appointmentId);

    if (!chat) {
      // Get appointment to create chat
      const Appointment = require('../models/Appointment');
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

      // Create new chat for appointment
      chat = await Chat.createAppointmentChat(appointmentId, appointment.patient, appointment.doctor);
    } else {
      // Check if user is participant in this chat
      if (!chat.isParticipant(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to this chat'
        });
      }
    }

    // Populate user data
    await chat.populate('participants.user', 'firstName lastName profileImage userType');
    await chat.populate('appointment', 'appointmentDate appointmentTime status');

    res.json({
      success: true,
      data: {
        chat
      }
    });

  } catch (error) {
    console.error('Get appointment chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get appointment chat',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/chat/direct/:userId
 * @desc    Get or create direct chat with another user
 * @access  Private
 */
router.post('/direct/:userId', async (req, res) => {
  try {
    const { userId: otherUserId } = req.params;
    const currentUserId = req.user._id;

    // Check if trying to chat with self
    if (currentUserId.toString() === otherUserId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot create chat with yourself'
      });
    }

    // Verify other user exists
    const otherUser = await User.findById(otherUserId);
    if (!otherUser || !otherUser.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found or inactive'
      });
    }

    // Find existing chat between users
    let chat = await Chat.findChatBetweenUsers(currentUserId, otherUserId);

    if (!chat) {
      // Create new direct chat
      chat = new Chat({
        participants: [
          { user: currentUserId, role: req.user.userType },
          { user: otherUserId, role: otherUser.userType }
        ],
        chatType: 'general',
        title: `Chat with ${otherUser.firstName} ${otherUser.lastName}`,
        messages: [],
        unreadCounts: [
          { user: currentUserId, count: 0 },
          { user: otherUserId, count: 0 }
        ]
      });
      await chat.save();
    }

    // Populate user data
    await chat.populate('participants.user', 'firstName lastName profileImage userType');

    res.json({
      success: true,
      data: {
        chat
      }
    });

  } catch (error) {
    console.error('Create direct chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create direct chat',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   PUT /api/chat/:chatId/read
 * @desc    Mark chat messages as read
 * @access  Private
 */
router.put('/:chatId/read', async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;

    // Find the chat
    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Check if user is participant in this chat
    if (!chat.isParticipant(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this chat'
      });
    }

    // Mark messages as read
    chat.markAsRead(userId);
    await chat.save();

    res.json({
      success: true,
      message: 'Messages marked as read',
      data: {
        unreadCount: chat.getUnreadCount(userId)
      }
    });

  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark messages as read',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/chat/unread/count
 * @desc    Get total unread message count for user
 * @access  Private
 */
router.get('/unread/count', async (req, res) => {
  try {
    const userId = req.user._id;

    // Get all chats for user
    const chats = await Chat.find({
      'participants.user': userId,
      status: { $ne: 'closed' }
    });

    // Calculate total unread count
    let totalUnread = 0;
    chats.forEach(chat => {
      totalUnread += chat.getUnreadCount(userId);
    });

    res.json({
      success: true,
      data: {
        totalUnread
      }
    });

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get unread count',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

/**
 * @route   PUT /api/chat/:chatId/archive
 * @desc    Archive a chat
 * @access  Private
 */
router.put('/:chatId/archive', async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;

    // Find the chat
    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Check if user is participant in this chat
    if (!chat.isParticipant(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this chat'
      });
    }

    // Archive the chat
    chat.status = 'archived';
    await chat.save();

    res.json({
      success: true,
      message: 'Chat archived successfully'
    });

  } catch (error) {
    console.error('Archive chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to archive chat',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router; 