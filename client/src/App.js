import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Layout Components
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';

// Auth Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Dashboard Pages
import Dashboard from './pages/Dashboard/Dashboard';
import DoctorDashboard from './pages/Dashboard/DoctorDashboard';
import PatientDashboard from './pages/Dashboard/PatientDashboard';

// Appointment Pages
import Appointments from './pages/Appointments/Appointments';
import AppointmentDetails from './pages/Appointments/AppointmentDetails';
import BookAppointment from './pages/Appointments/BookAppointment';

// Video Call Pages
import VideoCall from './pages/VideoCall/VideoCall';

// Medical Records Pages
import MedicalRecords from './pages/MedicalRecords/MedicalRecords';
import RecordDetails from './pages/MedicalRecords/RecordDetails';
import UploadRecord from './pages/MedicalRecords/UploadRecord';

// Chat Pages
import Chat from './pages/Chat/Chat';
import ChatRoom from './pages/Chat/ChatRoom';

// Profile Pages
import Profile from './pages/Profile/Profile';
import Settings from './pages/Profile/Settings';

// Error Pages
import NotFound from './pages/Error/NotFound';

// Landing Page
import Landing from './pages/Landing/Landing';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="App">
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  theme: {
                    primary: '#4aed88',
                  },
                },
                error: {
                  duration: 5000,
                  theme: {
                    primary: '#ff4b4b',
                  },
                },
              }}
            />
            
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected Routes */}
              <Route path="/app" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                {/* Dashboard Routes */}
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="dashboard/doctor" element={<DoctorDashboard />} />
                <Route path="dashboard/patient" element={<PatientDashboard />} />
                
                {/* Appointment Routes */}
                <Route path="appointments" element={<Appointments />} />
                <Route path="appointments/:id" element={<AppointmentDetails />} />
                <Route path="appointments/book" element={<BookAppointment />} />
                
                {/* Video Call Routes */}
                <Route path="video-call/:appointmentId" element={<VideoCall />} />
                
                {/* Medical Records Routes */}
                <Route path="records" element={<MedicalRecords />} />
                <Route path="records/:id" element={<RecordDetails />} />
                <Route path="records/upload" element={<UploadRecord />} />
                
                {/* Chat Routes */}
                <Route path="chat" element={<Chat />} />
                <Route path="chat/:chatId" element={<ChatRoom />} />
                
                {/* Profile Routes */}
                <Route path="profile" element={<Profile />} />
                <Route path="settings" element={<Settings />} />
              </Route>
              
              {/* Error Routes */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App; 