/**
 * @file StatCard.jsx - Reusable KPI/Stat card component
 * @purpose Display key performance indicators with icon, value, label, and description
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import StatCard from './components/StatCard';
 * 
 * <StatCard
 *   icon={<CheckCircleIcon />}
 *   iconBgColor="var(--color-success)"
 *   iconColor="#ffffff"
 *   value="123"
 *   valueColor="var(--color-success)"
 *   label="Completed"
 *   description="Successfully processed"
 *   onClick={() => console.log('clicked')}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React from 'react';
import styles from './StatCard.module.css';

/**
 * StatCard - Display KPI metrics with icon, value, and description
 * 
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.icon - SVG icon element
 * @param {string} [props.iconBgColor] - Background color for icon container (hex or CSS color)
 * @param {string} [props.iconColor] - Icon color (hex or CSS color)
 * @param {string|number} props.value - Main metric value to display
 * @param {string} [props.valueColor] - Color for the value text (hex or CSS color)
 * @param {string} props.label - Main label for the metric
 * @param {string} [props.description] - Optional description text below label
 * @param {string} [props.footer] - Optional footer text (e.g., "Full: $1,234,567")
 * @param {Function} [props.onClick] - Optional click handler for interactivity
 * @param {boolean} [props.loading] - Show loading state
 * @param {boolean} [props.active] - Show active/selected state with highlighted border
 * @param {string} [props.activeBorderColor] - Border color when active (defaults to primary color)
 * @param {'default' | 'compact'} [props.size='default'] - Card size variant
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} Rendered StatCard component
 * 
 * @example
 * // Basic usage
 * <StatCard
 *   icon={<CheckIcon />}
 *   iconBgColor="var(--color-success)"
 *   value="156"
 *   label="Completed"
 *   description="Successfully processed"
 * />
 * 
 * @example
 * // With click handler
 * <StatCard
 *   icon={<AlertIcon />}
 *   iconBgColor="#ef4444"
 *   value="23"
 *   label="Rejected"
 *   onClick={() => setFilter('rejected')}
 * />
 * 
 * @example
 * // Loading state
 * <StatCard
 *   icon={<ChartIcon />}
 *   value="..."
 *   label="Loading"
 *   loading={true}
 * />
 */
export default function StatCard({
  icon,
  iconBgColor = 'var(--color-primary)',
  iconColor = '#ffffff',
  value,
  valueColor = 'var(--color-text)',
  label,
  description,
  footer,
  onClick,
  loading = false,
  active = false,
  activeBorderColor = 'var(--color-primary)',
  size = 'default',
  className = '',
  ...props
}) {
  const containerClass = `
    ${styles.card}
    ${onClick ? styles.clickable : ''}
    ${loading ? styles.loading : ''}
    ${active ? styles.active : ''}
    ${styles[size]}
    ${className}
  `.trim();

  const cardStyle = active ? { borderColor: activeBorderColor } : {};

  return (
    <div 
      className={containerClass}
      style={cardStyle}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyPress={onClick ? (e) => e.key === 'Enter' && onClick(e) : undefined}
      {...props}
    >
      <div className={styles.content}>
        {/* Icon Container */}
        {icon && (
          <div 
            className={styles.iconContainer}
            style={{ backgroundColor: iconBgColor }}
          >
            <div 
              className={styles.icon}
              style={{ color: iconColor }}
            >
              {icon}
            </div>
          </div>
        )}

        {/* Value */}
        <div 
          className={styles.value}
          style={{ color: valueColor }}
        >
          {loading ? (
            <div className={styles.spinner}></div>
          ) : (
            value
          )}
        </div>

        {/* Label */}
        <div className={styles.label}>
          {label}
        </div>

        {/* Description */}
        {description && (
          <div className={styles.description}>
            {description}
          </div>
        )}

        {/* Footer */}
        {footer && (
          <div className={styles.footer}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}


