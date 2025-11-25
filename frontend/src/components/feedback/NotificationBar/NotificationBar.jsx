/**
 * @file NotificationBar.jsx - Toast notification display component
 * @purpose Show floating toast notifications for user feedback (success, error, info, warnings)
 * 
 * @description
 * This component displays temporary notification toasts in the top-right corner of the screen.
 * Notifications are managed by AppContext and auto-dismiss after 2 seconds.
 * 
 * **Notification Types:**
 * - success: Green, for successful operations
 * - error: Red, for failed operations
 * - warning: Amber, for warnings
 * - info: Blue, for informational messages
 * - dark-mode: Special notification when switching to dark mode
 * - light-mode: Special notification when switching to light mode
 * 
 * **Features:**
 * - Auto-dismiss after 2 seconds
 * - Hover to scale (subtle animation)
 * - Dark mode support
 * - Icon indicators per notification type
 * - Fixed position (top-right, z-index 60)
 * 
 * @component NotificationBar
 * @dependencies
 * - React
 * - useAppContext (for notifications array)
 * 
 * @usage
 * // In Layout or main.jsx:
 * import NotificationBar from '../components/feedback/NotificationBar';
 * 
 * function Layout() {
 *   return (
 *     <div>
 *       <NotificationBar />
 *       {children}
 *     </div>
 *   );
 * }
 * 
 * // To trigger a notification:
 * const { addNotification } = useAppContext();
 * addNotification('Operation successful!', 'success');
 * 
 * @see src/context/AppContext.jsx - Notification management (addNotification method)
 * @see src/components/Layout/Layout.jsx - Where this is rendered
 */

import React from "react";
import { useAppContext } from '../../hooks/useAppContext.js';

// ============================================================================
// COMPONENT: NotificationBar
// ============================================================================

function NotificationBar() {
  const { notifications } = useAppContext();

  const getNotificationStyle = (type) => {
    switch (type) {
      case "success":
        return "bg-emerald-500 dark:bg-emerald-600 text-white border-l-4 border-emerald-300";
      case "warning":
        return "bg-amber-500 dark:bg-amber-600 text-white border-l-4 border-amber-300";
      case "error":
        return "bg-red-500 dark:bg-red-600 text-white border-l-4 border-red-300";
      case "info":
        return "bg-blue-500 dark:bg-blue-600 text-white border-l-4 border-blue-300";
      case "dark-mode":
        return "bg-gradient-to-r from-slate-800 to-gray-900 text-white border-l-4 border-slate-600 shadow-2xl";
      case "light-mode":
        return "bg-gradient-to-r from-blue-50 to-indigo-100 text-gray-800 border-l-4 border-blue-400 shadow-2xl";
      default:
        return "bg-gray-500 dark:bg-gray-600 text-white border-l-4 border-gray-300";
    }
  };

  return (
    <div className="fixed top-4 right-4 z-[60] space-y-2">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`p-4 rounded-lg shadow-lg transform transition-all duration-300 ease-in-out hover:scale-105 ${getNotificationStyle(
            notification.type
          )}`}
        >
          <div className="flex items-center space-x-2">
            {notification.type === "dark-mode" && (
              <svg
                className="w-5 h-5 text-slate-300"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            {notification.type === "light-mode" && (
              <svg
                className="w-5 h-5 text-amber-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.464 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            <span className="font-medium">{notification.message}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default NotificationBar;