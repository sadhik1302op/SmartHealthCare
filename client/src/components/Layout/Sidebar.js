import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HomeIcon,
  CalendarIcon,
  VideoCameraIcon,
  DocumentTextIcon,
  ChatIcon,
  UserIcon,
  CogIcon,
  HeartIcon,
  UserGroupIcon,
  ClipboardListIcon,
  ChartBarIcon
} from '@heroicons/react/outline';

const Sidebar = () => {
  const { user } = useAuth();

  // Navigation items for doctors
  const doctorNavItems = [
    {
      name: 'Dashboard',
      href: '/app/dashboard/doctor',
      icon: HomeIcon
    },
    {
      name: 'Appointments',
      href: '/app/appointments',
      icon: CalendarIcon
    },
    {
      name: 'Video Calls',
      href: '/app/video-calls',
      icon: VideoCameraIcon
    },
    {
      name: 'Medical Records',
      href: '/app/records',
      icon: DocumentTextIcon
    },
    {
      name: 'Chat',
      href: '/app/chat',
      icon: ChatIcon
    },
    {
      name: 'Patients',
      href: '/app/patients',
      icon: UserGroupIcon
    },
    {
      name: 'Analytics',
      href: '/app/analytics',
      icon: ChartBarIcon
    }
  ];

  // Navigation items for patients
  const patientNavItems = [
    {
      name: 'Dashboard',
      href: '/app/dashboard/patient',
      icon: HomeIcon
    },
    {
      name: 'Appointments',
      href: '/app/appointments',
      icon: CalendarIcon
    },
    {
      name: 'Book Appointment',
      href: '/app/appointments/book',
      icon: CalendarIcon
    },
    {
      name: 'Video Calls',
      href: '/app/video-calls',
      icon: VideoCameraIcon
    },
    {
      name: 'Medical Records',
      href: '/app/records',
      icon: DocumentTextIcon
    },
    {
      name: 'Chat',
      href: '/app/chat',
      icon: ChatIcon
    },
    {
      name: 'Health Tracking',
      href: '/app/health',
      icon: HeartIcon
    }
  ];

  // Common navigation items
  const commonNavItems = [
    {
      name: 'Profile',
      href: '/app/profile',
      icon: UserIcon
    },
    {
      name: 'Settings',
      href: '/app/settings',
      icon: CogIcon
    }
  ];

  // Get navigation items based on user type
  const navItems = user?.userType === 'doctor' ? doctorNavItems : patientNavItems;

  return (
    <div className="hidden lg:flex lg:flex-shrink-0">
      <div className="flex flex-col w-64">
        <div className="flex flex-col h-0 flex-1 bg-white border-r border-gray-200">
          {/* Logo */}
          <div className="flex items-center h-16 flex-shrink-0 px-4 bg-primary-600">
            <div className="flex items-center">
              <HeartIcon className="h-8 w-8 text-white" />
              <span className="ml-2 text-xl font-bold text-white">
                Smart Healthcare
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex-1 flex flex-col overflow-y-auto">
            <nav className="flex-1 px-2 py-4 space-y-1">
              {/* Main navigation items */}
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                      isActive
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`
                  }
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </NavLink>
              ))}

              {/* Divider */}
              <div className="border-t border-gray-200 my-4"></div>

              {/* Common navigation items */}
              {commonNavItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                      isActive
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`
                  }
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* User info */}
          <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user.firstName}
                    className="h-8 w-8 rounded-full"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                    <UserIcon className="h-5 w-5 text-primary-600" />
                  </div>
                )}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-700">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {user?.userType}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar; 