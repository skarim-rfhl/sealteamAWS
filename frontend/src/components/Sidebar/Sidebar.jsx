/**
 * @file Sidebar.jsx - Collapsible navigation sidebar component with grouped navigation
 * @purpose Provide main navigation menu with role-based routing, grouped navigation, and user info
 * 
 * @description
 * The Sidebar component provides the main navigation interface for the application.
 * Features include:
 * - Collapsible sidebar for desktop (expand/collapse)
 * - Mobile-friendly drawer that slides in from left
 * - Grouped navigation with dropdowns (Core, Management, Developer Tools)
 * - Dynamic navigation items based on user permissions (RBAC)
 * - User info display with avatar and role
 * - App version display
 * - Active route highlighting
 * 
 * @component Sidebar
 * @dependencies
 * - React (useState)
 * - React Router DOM (Link, useLocation)
 * - useAppContext (for user data, staff data, config)
 * 
 * @props
 * - navGroups: Array of navigation group objects { id, name, icon, items: [{ path, name, icon }] }
 * - sidebarOpen: Boolean for mobile drawer state
 * - setSidebarOpen: Function to toggle mobile drawer
 * - sidebarCollapsed: Boolean for desktop collapse state
 * - setSidebarCollapsed: Function to toggle desktop collapse
 * 
 * @example
 * <Sidebar
 *   navGroups={navGroups}
 *   sidebarOpen={sidebarOpen}
 *   setSidebarOpen={setSidebarOpen}
 *   sidebarCollapsed={sidebarCollapsed}
 *   setSidebarCollapsed={setSidebarCollapsed}
 * />
 * 
 * @see docs/guides/technical/react-patterns.md
 * @see docs/guides/technical/modular-components.md
 */

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../hooks/useAppContext.js';
import { useAuth } from '../../context/auth';
import { useNotification } from '../../context/notifications';
import config from '../../../configs/index.js';
import packageJson from '../../../package.json';

/**
 * Sidebar - Main navigation sidebar component with grouped navigation
 * @param {Array} navGroups - Navigation groups array
 * @param {boolean} sidebarOpen - Mobile drawer open state
 * @param {Function} setSidebarOpen - Toggle mobile drawer
 * @param {boolean} sidebarCollapsed - Desktop collapsed state
 * @param {Function} setSidebarCollapsed - Toggle desktop collapse
 */
const Sidebar = ({
  navGroups = [],
  sidebarOpen = false,
  setSidebarOpen = () => {},
  sidebarCollapsed = false,
  setSidebarCollapsed = () => {},
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, staffData, userLoading } = useAppContext();
  const { isAuthenticated, user, logout } = useAuth();
  const { addNotification } = useNotification();
  const [openGroups, setOpenGroups] = React.useState(new Set(['core'])); // Core group open by default

  // Handle logout
  const handleLogout = () => {
    logout();
    addNotification('Logged out successfully', 'success');
  };

  // Toggle group dropdown
  const toggleGroup = (groupId) => {
    setOpenGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  };

  const getActiveClass = (path) => {
    const isActive = location.pathname === path;
    return `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-300 ease-out cursor-pointer ${
      isActive
        ? "text-white"
        : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
    }`;
  };

  const getIconClass = (path) => {
    const isActive = location.pathname === path;
    return `w-5 h-5 mr-3 transition-all duration-300 ease-out ${
      isActive ? "text-white" : "text-gray-400 group-hover:text-gray-600"
    }`;
  };

  return (
    <div
      className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"} ${
        sidebarCollapsed ? "lg:w-16" : "lg:w-64"
      } fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-gray-800 shadow-xl transform transition-all duration-500 ease-out lg:translate-x-0 lg:static lg:inset-0 border-r border-gray-200 dark:border-gray-700 flex flex-col`}
    >
      {/* Header */}
      <div className="h-16 px-4 bg-[var(--color-primary)] dark:bg-[var(--color-primary-hover)] border-b border-[var(--color-primary-hover)] dark:border-[#176f96]">
        <div className={`flex items-center h-full ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
          {/* Logo - Clickable when collapsed */}
          <div 
            className={`flex items-center ${
              sidebarCollapsed 
                ? 'cursor-pointer hover:bg-[var(--color-primary-hover)] hover:bg-opacity-50 dark:hover:bg-[#176f96] dark:hover:bg-opacity-50 rounded-lg p-1 transition-all duration-200 hover:scale-105 justify-center w-full' 
                : 'space-x-3'
            }`}
            onClick={sidebarCollapsed ? () => setSidebarCollapsed(false) : undefined}
            title={sidebarCollapsed ? "Click logo to expand sidebar" : ""}
          >
            <div
              className={`transition-all duration-300 ease-out ${
                sidebarCollapsed ? "lg:w-8 lg:h-8" : "w-9 h-9"
              } flex-shrink-0`}
            >
              <img
                src={config.branding.logo.dataverse}
                alt={config.branding.logo.alt}
                className="w-full h-full object-contain"
                style={{
                  filter: 'brightness(0) invert(1)',
                  WebkitFilter: 'brightness(0) invert(1)',
                  MozFilter: 'brightness(0) invert(1)',
                  msFilter: 'brightness(0) invert(1)',
                  OFilter: 'brightness(0) invert(1)'
                }}
                onError={(e) => {
                  e.target.src = config.branding.logo.fallback;
                  e.target.style.filter = 'brightness(0) invert(1)';
                  e.target.style.WebkitFilter = 'brightness(0) invert(1)';
                  e.target.style.MozFilter = 'brightness(0) invert(1)';
                  e.target.style.msFilter = 'brightness(0) invert(1)';
                  e.target.style.OFilter = 'brightness(0) invert(1)';
                }}
              />
            </div>

            <div
              className={`transition-all duration-300 ease-out ${
                sidebarCollapsed
                  ? "lg:opacity-0 lg:hidden lg:w-0"
                  : "opacity-100"
              }`}
            >
              <h1 className="text-sm font-bold text-white leading-tight">
                {config.appName}
              </h1>
              <p className="text-xs text-blue-100 font-medium">RFHL Apps</p>
            </div>
          </div>

          {/* Collapse Button - Only visible when expanded */}
          {!sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(true)}
              className="hidden lg:flex items-center justify-center w-8 h-8 text-white hover:bg-[var(--color-primary-hover)] dark:hover:bg-[#176f96] rounded-lg transition-colors duration-200 cursor-pointer"
              title="Collapse sidebar"
            >
              <svg
                className="w-4 h-4 transition-transform duration-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className={`mt-8 space-y-2 ${sidebarCollapsed ? 'px-2' : 'px-4'}`}>
        {navGroups.map((group) => {
          const isGroupOpen = openGroups.has(group.id);
          const hasActiveItem = group.items.some(item => location.pathname === item.path);
          
          return (
            <div key={group.id} className="space-y-1">
              {/* Group Header */}
              <button
                onClick={() => toggleGroup(group.id)}
                className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-300 ease-out cursor-pointer ${
                  hasActiveItem
                    ? "text-white bg-[var(--color-primary)]"
                    : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                } ${sidebarCollapsed ? "lg:justify-center lg:p-2 lg:w-12 lg:h-12 lg:mx-auto" : ""}`}
                title={sidebarCollapsed ? group.name : ""}
              >
                <svg
                  className={`w-5 h-5 transition-all duration-300 ease-out ${
                    sidebarCollapsed ? "lg:mr-0" : "mr-3"
                  } ${hasActiveItem ? "text-white" : "text-gray-400 group-hover:text-gray-600"}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={group.icon}
                  />
                </svg>
                <span
                  className={`transition-opacity duration-500 ease-out ${
                    sidebarCollapsed ? "lg:opacity-0 lg:hidden" : "opacity-100"
                  }`}
                >
                  {group.name}
                </span>
                {!sidebarCollapsed && (
                  <svg
                    className={`w-4 h-4 ml-auto transition-transform duration-300 ${
                      isGroupOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                )}
              </button>

              {/* Group Items */}
              {!sidebarCollapsed && isGroupOpen && (
                <div className="ml-4 space-y-1">
                  {group.items.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`group ${getActiveClass(item.path)} ${
                          isActive ? "bg-[var(--color-primary)]" : ""
                        }`}
                        onClick={() => setSidebarOpen(false)}
                      >
                        <svg
                          className={`${getIconClass(item.path)} transition-all duration-500 ease-out`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d={item.icon}
                          />
                        </svg>
                        <span className="transition-opacity duration-500 ease-out opacity-100">
                          {item.name}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      
      {/* User Info Section */}
      <div className="mt-auto">
        <div className={`px-4 py-3 border-t border-gray-200 dark:border-gray-700 ${sidebarCollapsed ? 'lg:opacity-0 lg:hidden' : 'opacity-100'}`}>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-[var(--color-primary)] rounded-full flex items-center justify-center">
              {isAuthenticated && user?.profile?.email ? (
                <span className="text-xs font-bold text-white">
                  {user.profile.email.charAt(0).toUpperCase()}
                </span>
              ) : (
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {isAuthenticated && user?.profile?.email ? user.profile.email : 'Not logged in'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {isAuthenticated ? 'OneBankRail User' : 'Please log in'}
              </p>
            </div>
          </div>
          {/* Logout Button */}
          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="mt-3 w-full px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span>Logout</span>
            </button>
          )}
        </div>
        
        {/* Version Number */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className={`text-center ${sidebarCollapsed ? 'lg:opacity-0 lg:hidden' : 'opacity-100'}`}>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
              v{packageJson.version}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

