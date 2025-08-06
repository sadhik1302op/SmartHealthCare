const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender is required']
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'file', 'system'],
    default: 'text'
  },
  fileUrl: {
    type: String
  },
  fileName: {
    type: String
  },
  fileSize: {
    type: Number
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const chatSchema = new mongoose.Schema({
  // Chat Participants
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['doctor', 'patient'],
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  
  // Chat Information
  chatType: {
    type: String,
    enum: ['appointment', 'consultation', 'general'],
    default: 'general'
  },
  title: {
    type: String,
    maxlength: [100, 'Chat title cannot exceed 100 characters']
  },
  
  // Related Appointment (if chat is for appointment)
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  
  // Messages
  messages: [messageSchema],
  
  // Chat Status
  status: {
    type: String,
    enum: ['active', 'archived', 'closed'],
    default: 'active'
  },
  
  // Last Activity
  lastMessageAt: {
    type: Date,
    default: Date.now
  },
  
  // Unread counts for each participant
  unreadCounts: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    count: {
      type: Number,
      default: 0
    }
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

// Virtual for last message
chatSchema.virtual('lastMessage').get(function() {
  if (this.messages.length > 0) {
    return this.messages[this.messages.length - 1];
  }
  return null;
});

// Virtual for participant names
chatSchema.virtual('participantNames').get(function() {
  return this.participants.map(p => p.user).join(', ');
});

// Indexes for better query performance
chatSchema.index({ 'participants.user': 1 });
chatSchema.index({ appointment: 1 });
chatSchema.index({ status: 1 });
chatSchema.index({ lastMessageAt: -1 });

// Pre-save middleware to update updatedAt and lastMessageAt
chatSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Update lastMessageAt if there are messages
  if (this.messages.length > 0) {
    this.lastMessageAt = this.messages[this.messages.length - 1].createdAt;
  }
  
  next();
});

// Instance method to add message
chatSchema.methods.addMessage = function(senderId, content, messageType = 'text', fileData = null) {
  const message = {
    sender: senderId,
    content,
    messageType,
    createdAt: new Date()
  };
  
  if (fileData) {
    message.fileUrl = fileData.url;
    message.fileName = fileData.name;
    message.fileSize = fileData.size;
  }
  
  this.messages.push(message);
  this.lastMessageAt = message.createdAt;
  
  // Update unread counts for other participants
  this.participants.forEach(participant => {
    if (participant.user.toString() !== senderId.toString()) {
      const unreadCount = this.unreadCounts.find(u => u.user.toString() === participant.user.toString());
      if (unreadCount) {
        unreadCount.count += 1;
      } else {
        this.unreadCounts.push({
          user: participant.user,
          count: 1
        });
      }
    }
  });
  
  return message;
};

// Instance method to mark messages as read
chatSchema.methods.markAsRead = function(userId) {
  // Mark all unread messages as read
  this.messages.forEach(message => {
    if (message.sender.toString() !== userId.toString() && !message.isRead) {
      message.isRead = true;
      message.readAt = new Date();
    }
  });
  
  // Reset unread count for the user
  const unreadCount = this.unreadCounts.find(u => u.user.toString() === userId.toString());
  if (unreadCount) {
    unreadCount.count = 0;
  }
};

// Instance method to get unread count for user
chatSchema.methods.getUnreadCount = function(userId) {
  const unreadCount = this.unreadCounts.find(u => u.user.toString() === userId.toString());
  return unreadCount ? unreadCount.count : 0;
};

// Instance method to check if user is participant
chatSchema.methods.isParticipant = function(userId) {
  return this.participants.some(p => p.user.toString() === userId.toString());
};

// Static method to find chat between two users
chatSchema.statics.findChatBetweenUsers = function(user1Id, user2Id) {
  return this.findOne({
    'participants.user': { $all: [user1Id, user2Id] },
    status: 'active'
  });
};

// Static method to find chats for user
chatSchema.statics.findChatsForUser = function(userId) {
  return this.find({
    'participants.user': userId,
    status: { $ne: 'closed' }
  })
  .populate('participants.user', 'firstName lastName profileImage userType')
  .populate('appointment', 'appointmentDate appointmentTime status')
  .sort({ lastMessageAt: -1 });
};

// Static method to find appointment chat
chatSchema.statics.findAppointmentChat = function(appointmentId) {
  return this.findOne({
    appointment: appointmentId,
    status: 'active'
  });
};

// Static method to create chat for appointment
chatSchema.statics.createAppointmentChat = function(appointmentId, patientId, doctorId) {
  return this.create({
    participants: [
      { user: patientId, role: 'patient' },
      { user: doctorId, role: 'doctor' }
    ],
    chatType: 'appointment',
    appointment: appointmentId,
    title: `Appointment Chat`,
    messages: [],
    unreadCounts: [
      { user: patientId, count: 0 },
      { user: doctorId, count: 0 }
    ]
  });
};

// Static method to get chat statistics
chatSchema.statics.getChatStatistics = function(userId) {
  return this.aggregate([
    { $match: { 'participants.user': mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalMessages: { $sum: { $size: '$messages' } }
      }
    }
  ]);
};

module.exports = mongoose.model('Chat', chatSchema); 