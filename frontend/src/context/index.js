/**
 * @file index.js - Barrel export for React Context
 * @purpose Centralized export point for application contexts
 *
 * @example
 * // Import main Provider (recommended):
 * import { AppProvider } from '../context';
 * 
 * // Import individual hooks:
 * import { useAuth, useTheme, useNotification, useData } from '../context';
 * 
 * // Import individual providers (for custom composition):
 * import { AuthProvider, ThemeProvider, NotificationProvider, DataProvider } from '../context';
 *
 * @description
 * This file exports ALL contexts in the application:
 * 
 * **Main Composed Provider:**
 * - AppProvider: Wraps all 4 contexts (Auth + Theme + Notification + Data)
 * 
 * **Individual Contexts:**
 * - AuthContext: User authentication (currentUser, loadCurrentUser)
 * - ThemeContext: Theme switching (theme, toggleTheme)
 * - NotificationContext: Notifications (addNotification)
 * - DataContext: Staff data, entries, choice fields (staffData, addStaffEntry, etc.)
 * 
 * **Legacy Export:**
 * - useAppContext: DEPRECATED - Use individual hooks instead
 *   (useAuth, useTheme, useNotification, useData)
 *
 * @architecture
 * Modern multi-context pattern (October 2025 standard):
 * - 4 separate contexts for separation of concerns
 * - Each context is memoized to prevent unnecessary re-renders
 * - Composed AppProvider for easy setup
 * - Individual hooks for granular control
 *
 * @see src/context/auth/ - Authentication context
 * @see src/context/theme/ - Theme context
 * @see src/context/notifications/ - Notification context
 * @see src/context/data/ - Data management context
 * @see docs/guides/technical/react-patterns.md
 */

// ============================================================================
// INDIVIDUAL CONTEXTS (Modern pattern - use these!)
// ============================================================================

export { AuthProvider, useAuth } from './auth';
export { ThemeProvider, useTheme, ThemeContext } from './theme';
export { NotificationProvider, useNotification, NotificationContext } from './notifications';
export { DataProvider, useData, DataContext } from './data';

// ============================================================================
// COMPOSED PROVIDER (Main entry point)
// ============================================================================

export { AppProvider } from './AppProvider.jsx';

// ============================================================================
// LEGACY EXPORTS (For backward compatibility - will be removed in future)
// ============================================================================

// Re-export useAppContext for backward compatibility
// DEPRECATED: Use individual hooks (useAuth, useTheme, useNotification, useData)
export { useAppContext, AppContext } from './AppContext.jsx';

