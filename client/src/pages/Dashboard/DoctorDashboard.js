import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import {
  CalendarIcon,
  UserGroupIcon,
  VideoCameraIcon,
  DocumentTextIcon,
  ChatIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationIcon
} from '@heroicons/react/outline';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalAppointments: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0
  });
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch appointments
      const appointmentsResponse = await axios.get('/api/appointments?limit=5');
      setUpcomingAppointments(appointmentsResponse.data.data.appointments || []);

      // Fetch statistics (you would implement this endpoint)
      // const statsResponse = await axios.get('/api/dashboard/stats');
      // setStats(statsResponse.data.data);

      // Mock stats for now
      setStats({
        totalAppointments: 24,
        todayAppointments: 3,
        pendingAppointments: 8,
        completedAppointments: 16
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      name: 'View Appointments',
      href: '/app/appointments',
      icon: CalendarIcon,
      color: 'bg-blue-500',
      description: 'Manage your appointments'
    },
    {
      name: 'Video Calls',
      href: '/app/video-calls',
      icon: VideoCameraIcon,
      color: 'bg-green-500',
      description: 'Start video consultations'
    },
    {
      name: 'Medical Records',
      href: '/app/records',
      icon: DocumentTextIcon,
      color: 'bg-purple-500',
      description: 'View patient records'
    },
    {
      name: 'Chat',
      href: '/app/chat',
      icon: ChatIcon,
      color: 'bg-orange-500',
      description: 'Message with patients'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, Dr. {user?.lastName}!
        </h1>
        <p className="text-gray-600 mt-1">
          Here's what's happening with your practice today.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="dashboard-stat">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CalendarIcon className="h-8 w-8 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="dashboard-stat-label">Total Appointments</p>
              <p className="dashboard-stat-value">{stats.totalAppointments}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-stat">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ClockIcon className="h-8 w-8 text-yellow-500" />
            </div>
            <div className="ml-4">
              <p className="dashboard-stat-label">Today's Appointments</p>
              <p className="dashboard-stat-value">{stats.todayAppointments}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-stat">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ExclamationIcon className="h-8 w-8 text-orange-500" />
            </div>
            <div className="ml-4">
              <p className="dashboard-stat-label">Pending</p>
              <p className="dashboard-stat-value">{stats.pendingAppointments}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-stat">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-green-500" />
            </div>
            <div className="ml-4">
              <p className="dashboard-stat-label">Completed</p>
              <p className="dashboard-stat-value">{stats.completedAppointments}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              to={action.href}
              className="group relative bg-white p-6 rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center">
                <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${action.color}`}>
                  <action.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900 group-hover:text-primary-600">
                    {action.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {action.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Upcoming Appointments</h2>
          <Link
            to="/app/appointments"
            className="text-sm font-medium text-primary-600 hover:text-primary-500"
          >
            View all
          </Link>
        </div>

        {upcomingAppointments.length > 0 ? (
          <div className="space-y-4">
            {upcomingAppointments.slice(0, 5).map((appointment) => (
              <div
                key={appointment._id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <UserGroupIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">
                      {appointment.patient?.firstName} {appointment.patient?.lastName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(appointment.appointmentDate).toLocaleDateString()} at {appointment.appointmentTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`badge ${
                    appointment.status === 'scheduled' ? 'badge-warning' :
                    appointment.status === 'confirmed' ? 'badge-primary' :
                    appointment.status === 'completed' ? 'badge-success' :
                    'badge-secondary'
                  }`}>
                    {appointment.status}
                  </span>
                  <Link
                    to={`/app/appointments/${appointment._id}`}
                    className="text-sm text-primary-600 hover:text-primary-500"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No upcoming appointments</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard; 