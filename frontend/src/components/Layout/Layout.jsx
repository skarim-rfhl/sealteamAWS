/**
 * @file Layout.jsx - Main application shell layout
 * @purpose Provide the core layout structure for the entire application
 * 
 * @description
 * This component defines the main layout shell of the application, including:
 * - Loading screen with progress indicator
 * - Notification bar for system messages
 * - Sidebar navigation (desktop + mobile drawer)
 * - Mobile header (hamburger menu, logo, theme toggle)
 * - Main content area for routing
 * 
 * The Layout handles app initialization state, navigation setup, RBAC filtering,
 * and responsive design (mobile/desktop views).
 * 
 * @component Layout
 * @dependencies
 * - React (useState, useEffect, useMemo)
 * - react-router-dom (useLocation)
 * - useAppContext (theme, auth, initialization)
 * - Sidebar, MobileHeader, NotificationBar components
 * - config (appName)
 * - canAccessStaffManagement (RBAC utility)
 * 
 * @props
 * - children {React.ReactNode} (required): Route components to render in main content area
 * 
 * @state
 * - sidebarOpen {boolean}: Controls mobile sidebar drawer visibility
 * - sidebarCollapsed {boolean}: Controls desktop sidebar collapsed state
 * 
 * @features
 * - Full-screen loading animation during app initialization
 * - Role-based navigation (hides management pages from Clerical users)
 * - Responsive sidebar (drawer on mobile, fixed on desktop)
 * - Mobile header with hamburger menu and theme toggle
 * - Backdrop overlay for mobile sidebar
 * - Dynamic document title from config
 * 
 * @example
 * // In main.jsx:
 * import { Layout } from './components';
 * 
 * function App() {
 *   return (
 *     <AppProvider>
 *       <HashRouter>
 *         <Layout>
 *           <Routes>
 *             <Route path="/" element={<Dashboard />} />
 *             <Route path="/entries" element={<Entries />} />
 *           </Routes>
 *         </Layout>
 *       </HashRouter>
 *     </AppProvider>
 *   );
 * }
 * 
 * @see src/components/Sidebar/Sidebar.jsx - Main navigation sidebar
 * @see src/components/MobileHeader/MobileHeader.jsx - Mobile-only header
 * @see src/context/AppContext.jsx - Global state management
 * @see src/main.jsx - App entry point and routing
 */

import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAppContext } from '../../hooks/useAppContext.js';
import { useAuth } from '../../context/auth';
import { canAccessStaffManagement } from '../../utils/roleBasedAccess.js';
import config from '../../../configs/index.js';
import { Sidebar, NotificationBar } from '../index.js';
import MobileHeader from '../MobileHeader/MobileHeader.jsx';
import LoginView from '../../pages/LoginView.jsx';

// ============================================================================
// COMPONENT: Layout
// ============================================================================

const Layout = ({ children }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  
  const { isAuthenticated } = useAuth();
  const { 
    theme, 
    toggleTheme, 
    appInitialized, 
    initializationStep, 
    initializationProgress,
    currentUser,
    userLoading,
    staffData
  } = useAppContext();

  // Check if current route is a One Bank Rail route
  const isOneBankRailRoute = location.pathname.startsWith('/one-bank') || 
                             location.pathname === '/login';

  // Set document title dynamically from config
  // Standard format: "App Name - RFHL Apps"
  React.useEffect(() => {
    document.title = `${config.appName} - RFHL Apps`;
  }, []);

  // Check user permissions for role-based navigation
  const userCanAccessStaffManagement = React.useMemo(() => {
    if (!currentUser || !staffData || staffData.length === 0) {
      return false;
    }
    
    return canAccessStaffManagement(currentUser, staffData).hasAccess;
  }, [currentUser, staffData]);

  // Check if user is Developer (for dev-only tools)
  const userIsDeveloper = React.useMemo(() => {
    if (!currentUser || !staffData || staffData.length === 0) {
      return false;
    }
    
    // Find user's staff record
    const userStaffRecord = staffData.find(staff => {
      const staffName = staff.sk_name || '';
      const currentUserName = currentUser.fullName || '';
      return staffName.toLowerCase() === currentUserName.toLowerCase();
    });
    
    if (!userStaffRecord) {
      return false;
    }
    
    // Get position value (could be numeric choice value or text string)
    const positionNumeric = userStaffRecord.sk_position; // e.g., 126480004
    const positionText = userStaffRecord['sk_position@OData.Community.Display.V1.FormattedValue'] || 
                         userStaffRecord.position || 
                         '';
    
    // Check if position is EXACTLY "Developer" (case-insensitive)
    // Developer choice value is 126480004 in Dataverse
    const isDeveloperByValue = positionNumeric === 126480004;
    const isDeveloperByText = String(positionText).toLowerCase() === 'developer';
    
    const result = isDeveloperByValue || isDeveloperByText;
    
    console.log('Developer check:', {
      userName: currentUser.fullName,
      positionNumeric,
      positionText,
      isDeveloper: result
    });
    
    return result;
  }, [currentUser, staffData]);

  // Navigation groups (filtered by user permissions)
  const navGroups = [
    // Core - Hidden for hackathon demo
    // {
    //   id: "core",
    //   name: "Core",
    //   icon: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z",
    //   items: [
    //     {
    //       path: "/entries",
    //       name: "Applications / Entries",
    //       icon: "M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
    //     },
    //     {
    //       path: "/staff-workspace",
    //       name: "Staff Workspace",
    //       icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
    //     },
    //     {
    //       path: "/",
    //       name: "KPIs Dashboard",
    //       icon: "M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z",
    //     },
    //     {
    //       path: "/charts",
    //       name: "Interactive Charts",
    //       icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
    //     },
    //   ]
    // },
    
    // Management - Hidden for hackathon demo
    // ...(userCanAccessStaffManagement ? [{
    //   id: "management",
    //   name: "Management",
    //   icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    //   items: [
    //     {
    //       path: "/staff",
    //       name: "Staff Management",
    //       icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
    //     },
    //     {
    //       path: "/choice-fields",
    //       name: "Choice Fields",
    //       icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    //     },
    //     {
    //       path: "/field-relationships",
    //       name: "Field Relationships",
    //       icon: "M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1",
    //     },
    //   ]
    // }] : []),
    
    // One Bank Rail - Always visible
    {
      id: "oneBankRail",
      name: "One Bank Rail",
      icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
      items: [
        {
          path: "/one-bank/transfers",
          name: "Transfers",
          icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
        },
        {
          path: "/one-bank/metrics",
          name: "Metrics",
          icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
        },
        {
          path: "/one-bank/reconciliation",
          name: "Reconciliation",
          icon: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
        },
      ]
    },
    
    // Developer Tools - Only show if user is Developer
    ...(userIsDeveloper ? [{
      id: "developer",
      name: "Developer Tools",
      icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
      items: [
        {
          path: "/config-editor",
          name: "Config Editor",
          icon: "M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4",
        },
        {
          path: "/dataverse-schema",
          name: "Schema Inspector",
          icon: "M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4",
        },
      ]
    }] : [])
  ];

  // ============================================================================
  // AUTHENTICATION CHECK (BEFORE LOADING SCREEN)
  // ============================================================================
  // For One Bank Rail routes (except /login), check authentication first
  // Show login screen without sidebar if not authenticated
  // This ensures login prompt appears before loading screen and data retrieval
  if (isOneBankRailRoute && !isAuthenticated && location.pathname !== '/login') {
    return (
      <div className="h-screen flex overflow-hidden bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <NotificationBar />
        <div className="flex flex-col w-full flex-1 overflow-hidden">
          <LoginView />
        </div>
      </div>
    );
  }

  // ============================================================================
  // LOADING SCREEN
  // ============================================================================
  // Show loading screen if app is not initialized (only after authentication)
  if (!appInitialized) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-hover)] flex items-center justify-center z-50">
        <div className="text-center">
          {/* Rotating RFHL Logo */}
          <div className="mb-8">
            <div className="relative">
              {/* Main logo */}
              <img
                src={config.branding.logo.dataverse}
                alt={config.branding.logo.alt}
                className="w-24 h-24 mx-auto animate-spin"
                style={{ 
                  animation: 'spin 2s linear infinite',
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
              {/* Outer ring */}
              <div className="absolute inset-0 w-24 h-24 mx-auto border-4 border-white/30 border-t-white rounded-full animate-spin"
                   style={{ animation: 'spin 3s linear infinite reverse' }}></div>
              {/* Inner ring */}
              <div className="absolute inset-2 w-20 h-20 mx-auto border-2 border-white/20 border-r-white rounded-full animate-spin"
                   style={{ animation: 'spin 1.5s linear infinite' }}></div>
            </div>
          </div>

          {/* App Title */}
          <h1 className="text-3xl font-bold text-white mb-2">
            {config.appName}
          </h1>
          <p className="text-xl text-blue-100 font-medium mb-8">
            RFHL Apps
          </p>

          {/* Loading Progress */}
          <div className="w-80 mx-auto">
            {/* Progress Bar */}
            <div className="w-full bg-white/20 rounded-full h-3 mb-4 overflow-hidden">
              <div 
                className="h-3 bg-gradient-to-r from-white to-blue-100 rounded-full transition-all duration-500 ease-out"
                style={{ 
                    width: `${initializationProgress}%`,
                  boxShadow: '0 0 10px rgba(255,255,255,0.5)'
                }}
              ></div>
            </div>

            {/* Loading Step */}
            <div className="flex flex-col items-center justify-center mb-2">
              <p className="text-white text-lg font-medium mb-1">
                  {initializationStep}
              </p>
              {/* Show helpful info during long data loads */}
                {(initializationStep.includes('Fetching') || initializationStep.includes('Processing')) && (
                <p className="text-blue-100 text-sm opacity-80">
                  Loading 25,000+ records from Dataverse...
                </p>
              )}
            </div>

            {/* Progress Percentage */}
              <p className="text-white text-sm font-medium">
                {initializationProgress}% Complete
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // MAIN LAYOUT
  // ============================================================================
  // Hide sidebar on login screen and for unauthenticated One Bank Rail routes
  const isLoginScreen = location.pathname === '/login';
  const showSidebar = !isLoginScreen && (!isOneBankRailRoute || isAuthenticated);

  // If login screen, render without sidebar
  if (isLoginScreen) {
    return (
      <div className="h-screen flex overflow-hidden bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <NotificationBar />
        <div className="flex flex-col w-full flex-1 overflow-hidden">
          {children}
        </div>
      </div>
    );
  }
  
  return (
    <div className="h-screen flex overflow-hidden bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <NotificationBar />

      {/* Mobile sidebar overlay */}
      {showSidebar && sidebarOpen && (
        <div
          className="fixed inset-0 bg-white/20 dark:bg-black/20 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Only show if authenticated and not on login */}
      {showSidebar && (
      <Sidebar
        navGroups={navGroups}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
      />
      )}

      {/* Main content area */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        {/* Mobile header - Only show if authenticated and not on login */}
        {showSidebar && (
        <MobileHeader
          onMenuClick={() => setSidebarOpen(true)}
          onThemeToggle={toggleTheme}
          theme={theme}
        />
        )}

        {/* Main content */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;



