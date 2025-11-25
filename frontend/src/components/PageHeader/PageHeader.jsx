/**
 * @file PageHeader.jsx - Reusable page header component
 * @purpose Consistent page header across all pages with icon, title, subtitle, and actions
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import PageHeader from './components/PageHeader';
 * 
 * <PageHeader
 *   icon={<ChartIcon />}
 *   iconBgColor="var(--color-primary)"
 *   title="LDC Portal Dashboard"
 *   subtitle="Real-time loan funding analytics from 8 loan applications"
 *   statusIndicator={{ text: "Live Data: Ready", status: "success" }}
 *   actions={<Button onClick={handleRefresh}>Refresh</Button>}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React from 'react';
import styles from './PageHeader.module.css';

/**
 * PageHeader - Consistent page header with icon, title, subtitle, badge, and actions
 * 
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.icon - SVG icon element
 * @param {'primary' | 'secondary' | 'tertiary' | 'accent' | 'tier-1' | 'tier-2' | 'tier-3' | 'tier-4'} [props.variant='primary'] - Theme color variant
 * @param {string} props.title - Page title
 * @param {string} [props.subtitle] - Page subtitle/description
 * @param {React.ReactNode} [props.badge] - Custom badge/status element (e.g., Live Data indicator)
 * @param {React.ReactNode} [props.actions] - Action buttons/elements (e.g., Refresh button)
 * @param {boolean} [props.fullWidth=false] - Remove max-width constraint for full-width header
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} Rendered PageHeader component
 * 
 * @example
 * // Dashboard page - with custom badge
 * <PageHeader
 *   icon={
 *     <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
 *       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6..." />
 *     </svg>
 *   }
 *   variant="primary"
 *   title="LDC Portal Dashboard"
 *   subtitle="Real-time loan funding analytics from 8 loan applications"
 *   badge={
 *     <div className="flex items-center space-x-1">
 *       <div className="w-2 h-2 bg-green-500 rounded-full"></div>
 *       <span>Live Data: <strong>Ready</strong></span>
 *     </div>
 *   }
 *   actions={<Button onClick={handleRefresh}>Refresh</Button>}
 * />
 * 
 * @example
 * // Simple page without badge
 * <PageHeader
 *   icon={<UserIcon />}
 *   variant="secondary"
 *   title="Staff Management"
 *   subtitle="Manage staff members and permissions"
 *   actions={<Button onClick={handleAdd}>Add Staff</Button>}
 * />
 */
export default function PageHeader({
  icon,
  variant = 'primary',
  title,
  subtitle,
  badge,
  actions,
  fullWidth = false,
  className = '',
  ...props
}) {
  // Map variant to CSS class
  const variantClass = styles[`variant-${variant}`] || styles['variant-primary'];

  return (
    <div 
      className={`${styles.header} ${className}`.trim()}
      {...props}
    >
      <div className={`${styles.container} ${fullWidth ? styles.fullWidth : ''}`.trim()}>
        <div className={styles.content}>
          {/* Left Side: Icon + Text Content */}
          <div className={styles.leftSection}>
            {/* Icon with accent bar */}
            {icon && (
              <div className={styles.iconWrapper}>
                <div className={`${styles.iconContainer} ${variantClass}`}>
                  {icon}
                </div>
                <div className={`${styles.accentBar} ${variantClass}`} />
              </div>
            )}

            {/* Title + Subtitle + Badge */}
            <div className={styles.textContent}>
              <h1 className={styles.title}>{title}</h1>

              {subtitle && (
                <p className={styles.subtitle}>{subtitle}</p>
              )}

              {badge && (
                <div className={styles.badge}>
                  {badge}
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Actions */}
          {actions && (
            <div className={styles.actions}>
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

