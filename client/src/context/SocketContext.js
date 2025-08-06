import React, { createContext, useContext, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

// Create context
const SocketContext = createContext();

// Socket Provider Component
export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    if (isAuthenticated && user) {
      // Create socket connection
      socketRef.current = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        auth: {
          token: localStorage.getItem('token')
        }
      });

      // Socket event listeners
      socketRef.current.on('connect', () => {
        console.log('🔌 Connected to socket server');
        
        // Authenticate user with socket
        socketRef.current.emit('authenticate', user._id);
      });

      socketRef.current.on('disconnect', () => {
        console.log('🔌 Disconnected from socket server');
      });

      socketRef.current.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        toast.error('Connection error. Please refresh the page.');
      });

      // Video call events
      socketRef.current.on('offer', (data) => {
        console.log('📞 Received offer:', data);
        // Handle incoming video call offer
        if (window.videoCallHandler) {
          window.videoCallHandler.handleOffer(data);
        }
      });

      socketRef.current.on('answer', (data) => {
        console.log('📞 Received answer:', data);
        // Handle incoming video call answer
        if (window.videoCallHandler) {
          window.videoCallHandler.handleAnswer(data);
        }
      });

      socketRef.current.on('ice-candidate', (data) => {
        console.log('📞 Received ICE candidate:', data);
        // Handle incoming ICE candidate
        if (window.videoCallHandler) {
          window.videoCallHandler.handleIceCandidate(data);
        }
      });

      // Chat events
      socketRef.current.on('receive-message', (data) => {
        console.log('💬 Received message:', data);
        // Handle incoming chat message
        if (window.chatHandler) {
          window.chatHandler.handleNewMessage(data);
        }
      });

      socketRef.current.on('user-joined', (data) => {
        console.log('👤 User joined:', data);
        toast.success(`${data.userName} joined the chat`);
      });

      socketRef.current.on('user-left', (data) => {
        console.log('👤 User left:', data);
        toast.info(`${data.userName} left the chat`);
      });

      // Call events
      socketRef.current.on('call-started', (data) => {
        console.log('📞 Call started:', data);
        toast.success('Video call started');
      });

      socketRef.current.on('call-ended', (data) => {
        console.log('📞 Call ended:', data);
        toast.info('Video call ended');
      });

      socketRef.current.on('call-rejected', (data) => {
        console.log('📞 Call rejected:', data);
        toast.error('Call was rejected');
      });

      socketRef.current.on('call-missed', (data) => {
        console.log('📞 Call missed:', data);
        toast.error('Call was missed');
      });

      // Error handling
      socketRef.current.on('error', (error) => {
        console.error('Socket error:', error);
        toast.error('Connection error occurred');
      });

      // Cleanup function
      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
          socketRef.current = null;
        }
      };
    }
  }, [isAuthenticated, user]);

  // Socket utility functions
  const socket = {
    // Get socket instance
    getSocket: () => socketRef.current,

    // Join a room (for video calls or chat)
    joinRoom: (roomId) => {
      if (socketRef.current) {
        socketRef.current.emit('join-room', roomId);
      }
    },

    // Leave a room
    leaveRoom: (roomId) => {
      if (socketRef.current) {
        socketRef.current.emit('leave-room', roomId);
      }
    },

    // Join video call
    joinCall: (callId) => {
      if (socketRef.current) {
        socketRef.current.emit('join-call', callId);
      }
    },

    // Leave video call
    leaveCall: (callId) => {
      if (socketRef.current) {
        socketRef.current.emit('leave-call', callId);
      }
    },

    // Send video call offer
    sendOffer: (callId, offer) => {
      if (socketRef.current) {
        socketRef.current.emit('offer', { callId, offer });
      }
    },

    // Send video call answer
    sendAnswer: (callId, answer) => {
      if (socketRef.current) {
        socketRef.current.emit('answer', { callId, answer });
      }
    },

    // Send ICE candidate
    sendIceCandidate: (callId, candidate) => {
      if (socketRef.current) {
        socketRef.current.emit('ice-candidate', { callId, candidate });
      }
    },

    // Join chat room
    joinChat: (roomId) => {
      if (socketRef.current) {
        socketRef.current.emit('join-chat', roomId);
      }
    },

    // Send chat message
    sendMessage: (roomId, message) => {
      if (socketRef.current) {
        socketRef.current.emit('send-message', { roomId, message });
      }
    },

    // Start video call
    startCall: (appointmentId, participants) => {
      if (socketRef.current) {
        socketRef.current.emit('start-call', { appointmentId, participants });
      }
    },

    // End video call
    endCall: (appointmentId) => {
      if (socketRef.current) {
        socketRef.current.emit('end-call', { appointmentId });
      }
    },

    // Send typing indicator
    sendTyping: (roomId, isTyping) => {
      if (socketRef.current) {
        socketRef.current.emit('typing', { roomId, isTyping });
      }
    },

    // Send read receipt
    sendReadReceipt: (roomId, messageId) => {
      if (socketRef.current) {
        socketRef.current.emit('read-receipt', { roomId, messageId });
      }
    },

    // Check if connected
    isConnected: () => {
      return socketRef.current && socketRef.current.connected;
    },

    // Disconnect socket
    disconnect: () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    }
  };

  // Context value
  const value = {
    socket,
    isConnected: socket.isConnected()
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

// Custom hook to use socket context
export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext; 