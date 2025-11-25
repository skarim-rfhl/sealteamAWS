/**
 * @file AppProvider.jsx - Composed application provider
 * @purpose Wraps all context providers in correct order
 * 
 * @description
 * This is the main provider that composes all individual contexts:
 * 1. AuthProvider - User authentication (outer layer)
 * 2. ThemeProvider - Theme switching
 * 3. NotificationProvider - Notification management
 * 4. DataProvider - Data management (inner layer, needs notifications)
 * 
 * **Why this order?**
 * - Auth is outermost (needed by all)
 * - Theme is next (independent, minimal re-renders)
 * - Notifications are before Data (Data needs to show notifications)
 * - Data is innermost (most frequent updates)
 * 
 * @usage
 * // In main.jsx:
 * import { AppProvider } from './context';
 * 
 * root.render(
 *   <AppProvider>
 *     <App />
 *   </AppProvider>
 * );
 * 
 * // Then in any component, use individual hooks:
 * import { useAuth, useTheme, useNotification, useData } from '../context';
 * 
 * function MyComponent() {
 *   const { currentUser } = useAuth();           // Only re-renders on auth change
 *   const { theme } = useTheme();                 // Only re-renders on theme change
 *   const { addNotification } = useNotification(); // Only re-renders on notification
 *   const { staffData } = useData();              // Only re-renders on data change
 * }
 * 
 * @see src/context/auth/ - Authentication context
 * @see src/context/theme/ - Theme context
 * @see src/context/notifications/ - Notification context
 * @see src/context/data/ - Data management context
 */

import React from 'react';
import { AuthProvider } from './auth';
import { ThemeProvider } from './theme';
import { NotificationProvider, useNotification } from './notifications';
import { DataProvider } from './data';

/**
 * AppProvider - Main application provider that composes all contexts
 * @param {Object} props
 * @param {React.ReactNode} props.children - Application components to wrap
 */
export function AppProvider({ children }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          <DataProviderWrapper>
            {children}
          </DataProviderWrapper>
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

/**
 * DataProviderWrapper - Wrapper to inject addNotification into DataProvider
 * @param {Object} props
 * @param {React.ReactNode} props.children - Components to wrap
 */
function DataProviderWrapper({ children }) {
  const { addNotification } = useNotification();
  
  return (
    <DataProvider addNotification={addNotification}>
      {children}
    </DataProvider>
  );
}

