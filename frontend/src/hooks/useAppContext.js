/**
 * @file useAppContext.js - Hook to consume AppContext (LEGACY COMPATIBILITY LAYER)
 * @purpose Provide backward compatibility for components using old useAppContext
 * 
 * @description
 * This is a COMPATIBILITY LAYER that merges all 4 new contexts into one object
 * to maintain backward compatibility with components using the old useAppContext hook.
 * 
 * NEW COMPONENTS SHOULD USE INDIVIDUAL HOOKS:
 * - useAuth() for user authentication
 * - useTheme() for theme
 * - useNotification() for notifications
 * - useData() for staff data
 * 
 * @usage
 * // OLD (still works, but deprecated):
 * import { useAppContext } from '../hooks/useAppContext.js';
 * 
 * function MyComponent() {
 *   const { currentUser, staffData, theme } = useAppContext();
 *   // ... use context values
 * }
 * 
 * // NEW (recommended):
 * import { useAuth, useTheme, useData } from '../hooks';
 * 
 * function MyComponent() {
 *   const { currentUser } = useAuth();
 *   const { theme } = useTheme();
 *   const { staffData } = useData();
 * }
 * 
 * @exports
 * - useAppContext: Hook that merges all 4 contexts (DEPRECATED)
 * - AppContext: Raw context object (DEPRECATED)
 * 
 * @see src/context/auth/AuthContext.jsx - Auth context
 * @see src/context/theme/ThemeContext.jsx - Theme context
 * @see src/context/notifications/NotificationContext.jsx - Notification context
 * @see src/context/data/DataContext.jsx - Data context
 * @see docs/guides/technical/react-patterns.md - React hooks guide
 */

import { useAuth } from '../context/auth';
import { useTheme } from '../context/theme';
import { useNotification } from '../context/notifications';
import { useData } from '../context/data';

/**
 * useAppContext - LEGACY compatibility hook
 * Merges all 4 new contexts into one object for backward compatibility
 * @deprecated Use individual hooks (useAuth, useTheme, useNotification, useData) instead
 */
export function useAppContext() {
  const auth = useAuth();
  const theme = useTheme();
  const notification = useNotification();
  const data = useData();
  
  // Merge all contexts into one object for backward compatibility
  return {
    ...auth,
    ...theme,
    ...notification,
    ...data
  };
}

// Re-export raw context for backward compatibility (rarely used)
export { AppContext } from '../context/AppContext.jsx';