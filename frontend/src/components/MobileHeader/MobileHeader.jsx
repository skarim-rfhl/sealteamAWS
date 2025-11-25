/**
 * @file MobileHeader.jsx - Mobile-only top navigation bar
 * @purpose Provide navigation controls for mobile devices (hamburger menu, app title, theme toggle)
 * 
 * @description
 * This component renders the top navigation bar visible only on mobile devices (< lg breakpoint).
 * It provides three main functions:
 * 1. Hamburger menu button (opens the mobile sidebar drawer)
 * 2. App logo and title (centered branding)
 * 3. Theme toggle button (light/dark mode switcher)
 * 
 * The header is styled with the primary brand color (var(--color-primary)) and spans the full width
 * of the mobile screen.
 * 
 * @component MobileHeader
 * @dependencies
 * - React
 * - config (for appName)
 * - MobileHeader.module.css (for scoped styles if needed)
 * 
 * @props
 * - onMenuClick {function} (required): Callback when hamburger menu is clicked (opens sidebar)
 * - onThemeToggle {function} (required): Callback when theme toggle is clicked
 * - theme {string} (required): Current theme ('light' or 'dark')
 * 
 * @example
 * <MobileHeader
 *   onMenuClick={() => setSidebarOpen(true)}
 *   onThemeToggle={toggleTheme}
 *   theme={theme}
 * />
 * 
 * @see src/components/Sidebar/Sidebar.jsx - Mobile drawer sidebar
 * @see src/context/AppContext.jsx - Theme state management
 * @see docs/guides/technical/modular-components.md
 */

import React from 'react';
import config from '../../../configs/index.js';
import styles from './MobileHeader.module.css';

// ============================================================================
// COMPONENT: MobileHeader
// ============================================================================

const MobileHeader = ({ onMenuClick, onThemeToggle, theme }) => {
  return (
    <div className={styles.header}>
      <div className={styles.container}>
        {/* Hamburger Menu Button */}
        <button
          onClick={onMenuClick}
          className={styles.menuButton}
          aria-label="Open navigation menu"
        >
          <svg
            className={styles.icon}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        {/* App Logo and Title */}
        <div className={styles.branding}>
          <img
            src={config.branding.logo.dataverse}
            alt={config.branding.logo.alt}
            className={styles.logo}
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
          <div className={styles.brandText}>
            <h1 className={styles.appName}>
              {config.appName}
            </h1>
            <p className={styles.tagline}>
              RFHL Apps
            </p>
          </div>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={onThemeToggle}
          className={styles.themeButton}
          aria-label="Toggle theme"
        >
          {theme === "light" ? (
            <svg className={styles.themeIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          ) : (
            <svg className={styles.themeIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default MobileHeader;



