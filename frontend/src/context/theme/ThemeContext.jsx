/**
 * @file ThemeContext.jsx - Theme management context
 * @purpose Manage application theme (light/dark mode)
 * 
 * @description
 * This context handles all theme-related logic:
 * - Loading saved theme from localStorage
 * - Toggling between light and dark mode
 * - Persisting theme preference
 * - Updating document classes for CSS
 * 
 * @state
 * - theme {string}: Current theme ('light' or 'dark')
 * 
 * @methods
 * - toggleTheme(event): Switch between light and dark mode
 * 
 * @usage
 * // In main.jsx or AppProvider:
 * import { ThemeProvider } from '../context/theme';
 * 
 * function App() {
 *   return (
 *     <ThemeProvider>
 *       <YourApp />
 *     </ThemeProvider>
 *   );
 * }
 * 
 * // In any component:
 * import { useTheme } from '../context/theme';
 * 
 * function MyComponent() {
 *   const { theme, toggleTheme } = useTheme();
 *   return (
 *     <button onClick={toggleTheme}>
 *       Current theme: {theme}
 *     </button>
 *   );
 * }
 */

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

// ============================================================================
// CREATE CONTEXT
// ============================================================================

const ThemeContext = createContext();

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

/**
 * ThemeProvider - Manages application theme
 * @param {Object} props
 * @param {React.ReactNode} props.children - Components to wrap
 */
export function ThemeProvider({ children }) {
  // Initialize theme from localStorage
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("theme");
    const initialTheme = saved || "light";
    const html = document.documentElement;
    html.classList.remove("light", "dark");
    html.classList.add(initialTheme);
    html.setAttribute("data-theme", initialTheme);
    return initialTheme;
  });

  // Toggle theme
  const toggleTheme = useCallback((event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const newTheme = theme === "light" ? "dark" : "light";
    console.log("[REFRESH] [ThemeContext] Switching from", theme, "to", newTheme);

    const html = document.documentElement;
    html.classList.remove("light", "dark");
    html.classList.add(newTheme);
    html.setAttribute("data-theme", newTheme);

    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  }, [theme]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    theme,
    toggleTheme
  }), [theme, toggleTheme]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

// ============================================================================
// CUSTOM HOOK
// ============================================================================

/**
 * useTheme - Hook to access theme context
 * @returns {Object} Theme state and methods
 * @throws {Error} If used outside ThemeProvider
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

export { ThemeContext };

