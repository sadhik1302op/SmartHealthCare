import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { XIcon } from '@heroicons/react/outline';

const MobileSidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  // Navigation items for doctors
  const doctorNavItems = [
    { name: 'Dashboard', href: '/app/dashboard/doctor' },
    { name: 'Appointments', href: '/app/appointments' },
    { name: 'Video Calls', href: '/app/video-calls' },
    { name: 'Medical Records', href: '/app/records' },
    { name: 'Chat', href: '/app/chat' },
    { name: 'Patients', href: '/app/patients' },
    { name: 'Analytics', href: '/app/analytics' }
  ];

  // Navigation items for patients
  const patientNavItems = [
    { name: 'Dashboard', href: '/app/dashboard/patient' },
    { name: 'Appointments', href: '/app/appointments' },
    { name: 'Book Appointment', href: '/app/appointments/book' },
    { name: 'Video Calls', href: '/app/video-calls' },
    { name: 'Medical Records', href: '/app/records' },
    { name: 'Chat', href: '/app/chat' },
    { name: 'Health Tracking', href: '/app/health' }
  ];

  // Common navigation items
  const commonNavItems = [
    { name: 'Profile', href: '/app/profile' },
    { name: 'Settings', href: '/app/settings' }
  ];

  // Get navigation items based on user type
  const navItems = user?.userType === 'doctor' ? doctorNavItems : patientNavItems;

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white transform transition-transform duration-300 ease-in-out lg:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-4 bg-primary-600">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-white rounded-full flex items-center justify-center">
                <span className="text-primary-600 font-bold text-lg">S</span>
              </div>
              <span className="ml-2 text-xl font-bold text-white">
                Smart Healthcare
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 focus:outline-none focus:text-gray-200"
            >
              <XIcon className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 flex flex-col overflow-y-auto">
            <nav className="flex-1 px-2 py-4 space-y-1">
              {/* Main navigation items */}
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`
                  }
                >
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
                  onClick={onClose}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`
                  }
                >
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
                    className="h-10 w-10 rounded-full"
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-600 font-medium">
                      {user?.firstName?.charAt(0)}
                    </span>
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
    </>
  );
};

export default MobileSidebar; 