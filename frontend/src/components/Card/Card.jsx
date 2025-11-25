/**
 * @file Card.jsx - Reusable card component for content containers
 * @purpose Provide consistent card styling and layout across the application
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import Card from './components/Card';
 * 
 * <Card title="User Profile" subtitle="Personal information">
 *   <p>Card content goes here</p>
 * </Card>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/Dashboard.jsx - Primary consumer
 * @see src/pages/Entries.jsx - Primary consumer
 */

import React from 'react';
import styles from './Card.module.css';

/**
 * Card - Reusable content container with header, body, and footer
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.title] - Card title
 * @param {string} [props.subtitle] - Card subtitle
 * @param {React.ReactNode} [props.header] - Custom header content
 * @param {React.ReactNode} [props.footer] - Custom footer content
 * @param {React.ReactNode} props.children - Card body content
 * @param {string} [props.variant='default'] - Card variant (default, elevated, outlined, filled)
 * @param {string} [props.size='md'] - Card size (sm, md, lg)
 * @param {boolean} [props.hoverable=false] - Whether card has hover effects
 * @param {boolean} [props.clickable=false] - Whether card is clickable
 * @param {string} [props.className] - Additional CSS classes
 * @param {Function} [props.onClick] - Click handler (when clickable)
 * @returns {JSX.Element} Rendered card component
 * 
 * @example
 * // Basic card
 * <Card title="Statistics" subtitle="Key metrics">
 *   <p>Card content</p>
 * </Card>
 * 
 * @example
 * // Elevated card with hover
 * <Card 
 *   title="User Profile" 
 *   variant="elevated" 
 *   hoverable
 * >
 *   <p>User information</p>
 * </Card>
 * 
 * @example
 * // Clickable card
 * <Card 
 *   title="Click Me" 
 *   clickable 
 *   onClick={handleClick}
 * >
 *   <p>This card is clickable</p>
 * </Card>
 */
const Card = ({
  title,
  subtitle,
  header,
  footer,
  children,
  variant = 'default',
  size = 'md',
  hoverable = false,
  clickable = false,
  className = '',
  onClick,
  ...props
}) => {
  // Build CSS classes
  const cardClasses = [
    styles.card,
    styles[variant],
    styles[size],
    hoverable && styles.hoverable,
    clickable && styles.clickable,
    className
  ].filter(Boolean).join(' ');

  // Handle click
  const handleClick = (e) => {
    if (clickable && onClick) {
      onClick(e);
    }
  };

  // Handle keyboard interaction
  const handleKeyDown = (e) => {
    if (clickable && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (onClick) {
        onClick(e);
      }
    }
  };

  return (
    <div
      className={cardClasses}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={clickable ? 0 : undefined}
      role={clickable ? 'button' : undefined}
      aria-label={clickable ? title : undefined}
      {...props}
    >
      {/* Header */}
      {(title || subtitle || header) && (
        <div className={styles.header}>
          {header ? (
            header
          ) : (
            <>
              {title && (
                <h3 className={styles.title}>
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className={styles.subtitle}>
                  {subtitle}
                </p>
              )}
            </>
          )}
        </div>
      )}

      {/* Body */}
      <div className={styles.body}>
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className={styles.footer}>
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
