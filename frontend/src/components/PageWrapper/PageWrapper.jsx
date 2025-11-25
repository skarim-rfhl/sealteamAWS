/**
 * @file PageWrapper.jsx - Standardized page layout wrapper with integrated header
 * @purpose Provide consistent page structure across all application pages
 * 
 * @description
 * PageWrapper is a layout component that standardizes the page structure:
 * - Full-height background container
 * - Integrated PageHeader component
 * - Flexible content area with optional max-width container
 * 
 * This ensures all pages have the same outer structure, header behavior,
 * and content wrapper patterns without duplicating layout code.
 * 
 * @component PageWrapper
 * @dependencies
 * - React (PropTypes for validation)
 * - PageHeader component for page headers
 * 
 * @props
 * - title: Page title text (required)
 * - subtitle: Page subtitle/description text
 * - icon: SVG icon element for header
 * - badge: Custom badge/status element for header
 * - actions: Action buttons/elements for header
 * - children: Page content to render
 * - maxWidth: Apply max-w-7xl wrapper to children (default: true)
 * - contentPadding: Apply px-6 lg:px-8 py-6 to content (default: true when maxWidth=true)
 * - className: Additional CSS classes for outer container
 * 
 * @example
 * // Basic usage with auto-wrapped content
 * <PageWrapper
 *   title="Dashboard"
 *   subtitle="Real-time analytics"
 *   icon={<svg>...</svg>}
 *   badge={<div>Live Data</div>}
 * >
 *   <div>Your content here</div>
 * </PageWrapper>
 * 
 * @example
 * // Full-width sections (no auto-wrapper)
 * <PageWrapper
 *   title="Interactive Charts"
 *   icon={<svg>...</svg>}
 *   maxWidth={false}
 *   contentPadding={false}
 * >
 *   <div className="bg-white border-b">Full width section</div>
 *   <div className="max-w-7xl mx-auto px-6 py-6">Constrained section</div>
 * </PageWrapper>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/components/PageHeader/PageHeader.jsx
 */

import React from 'react';
import PageHeader from '../PageHeader/PageHeader.jsx';
import styles from './PageWrapper.module.css';

// ============================================================================
// COMPONENT: PageWrapper
// ============================================================================

/**
 * PageWrapper - Standardized page layout with header
 * @param {string} title - Page title (required)
 * @param {string} subtitle - Page subtitle/description
 * @param {node} icon - SVG icon element for header
 * @param {node} badge - Custom badge/status element
 * @param {node} actions - Action buttons for header
 * @param {node} children - Page content
 * @param {boolean} maxWidth - Apply max-w-7xl wrapper (default: true)
 * @param {boolean} contentPadding - Apply padding to content (default: true when maxWidth=true)
 * @param {string} className - Additional CSS classes
 */
const PageWrapper = ({
  title,
  subtitle,
  icon,
  badge,
  actions,
  children,
  maxWidth = true,
  contentPadding = true,
  className = '',
  ...props
}) => {
  // Build content wrapper classes
  const contentClass = maxWidth
    ? `${styles.contentWrapper} ${contentPadding ? styles.contentPadding : ''}`
    : '';

  return (
    <div className={`${styles.pageContainer} ${className}`.trim()} {...props}>
      {/* Integrated PageHeader */}
      <PageHeader
        title={title}
        subtitle={subtitle}
        icon={icon}
        badge={badge}
        actions={actions}
        fullWidth={!maxWidth}
      />

      {/* Page Content */}
      {maxWidth ? (
        <div className={contentClass}>
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  );
};

export default PageWrapper;

