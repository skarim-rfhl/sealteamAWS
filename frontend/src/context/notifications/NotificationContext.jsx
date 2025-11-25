/**
 * @file NotificationContext.jsx - Notification management context
 * @purpose Manage application notifications (toasts, alerts)
 * 
 * @description
 * This context handles all notification logic:
 * - Adding notifications (success, error, info, warning)
 * - Auto-dismissing notifications after timeout
 * - Managing notification queue
 * 
 * @state
 * - notifications {Array}: Active notifications
 * 
 * @methods
 * - addNotification(message, type): Show a notification
 * 
 * @usage
 * // In main.jsx or AppProvider:
 * import { NotificationProvider } from '../context/notifications';
 * 
 * function App() {
 *   return (
 *     <NotificationProvider>
 *       <YourApp />
 *     </NotificationProvider>
 *   );
 * }
 * 
 * // In any component:
 * import { useNotification } from '../context/notifications';
 * 
 * function MyComponent() {
 *   const { addNotification } = useNotification();
 *   
 *   const handleClick = () => {
 *     addNotification('Success!', 'success');
 *   };
 * }
 */

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

// ============================================================================
// CREATE CONTEXT
// ============================================================================

const NotificationContext = createContext();

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

/**
 * NotificationProvider - Manages application notifications
 * @param {Object} props
 * @param {React.ReactNode} props.children - Components to wrap
 */
export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  // Add notification
  const addNotification = useCallback((message, type = "info") => {
    const notification = {
      id: Date.now(),
      message,
      type,
      timestamp: Date.now(),
    };
    
    console.log(`📢 [NotificationContext] ${type.toUpperCase()}:`, message);
    
    setNotifications([notification]);
    
    // Auto-dismiss after 2 seconds
    setTimeout(() => {
      setNotifications([]);
    }, 2000);
  }, []);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    notifications,
    addNotification
  }), [notifications, addNotification]);

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
}

// ============================================================================
// CUSTOM HOOK
// ============================================================================

/**
 * useNotification - Hook to access notification context
 * @returns {Object} Notification state and methods
 * @throws {Error} If used outside NotificationProvider
 */
export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
}

export { NotificationContext };

