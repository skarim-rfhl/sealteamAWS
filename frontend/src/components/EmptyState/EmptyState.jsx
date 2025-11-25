/**
 * @file EmptyState.jsx - Empty state component for no results scenarios
 * @purpose Display friendly message when no data is available
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import EmptyState from './components/EmptyState';
 * 
 * <EmptyState
 *   icon={<DocumentIcon />}
 *   title="No entries found"
 *   message="Get started by adding your first entry"
 *   action={<Button onClick={handleAdd}>Add Entry</Button>}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React from 'react';
import styles from './EmptyState.module.css';

/**
 * DefaultIcon - Default document icon SVG
 */
const DefaultIcon = () => (
  <svg
    className={styles.defaultIcon}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);

/**
 * EmptyState - Display empty state with icon, title, message, and action
 * 
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} [props.icon] - Icon element (defaults to document icon)
 * @param {string} props.title - Main heading text
 * @param {string} [props.message] - Description text below title
 * @param {React.ReactNode} [props.action] - Action button or element
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} Rendered empty state component
 * 
 * @example
 * // Basic usage
 * <EmptyState
 *   title="No results found"
 *   message="Try adjusting your filters"
 * />
 * 
 * @example
 * // With custom icon and action
 * <EmptyState
 *   icon={<SearchIcon />}
 *   title="No search results"
 *   message="We couldn't find any matches for your search"
 *   action={
 *     <Button onClick={handleClear}>Clear Search</Button>
 *   }
 * />
 * 
 * @example
 * // For first-time users
 * <EmptyState
 *   icon={<PlusIcon />}
 *   title="Welcome!"
 *   message="Get started by adding your first item"
 *   action={
 *     <Button variant="primary" onClick={handleAdd}>
 *       Add First Item
 *     </Button>
 *   }
 * />
 */
export default function EmptyState({
  icon,
  title,
  message,
  action,
  className = '',
  ...props
}) {
  return (
    <div className={`${styles.container} ${className}`.trim()} {...props}>
      {/* Icon */}
      <div className={styles.iconWrapper}>
        {icon || <DefaultIcon />}
      </div>

      {/* Title */}
      <h3 className={styles.title}>
        {title}
      </h3>

      {/* Message */}
      {message && (
        <p className={styles.message}>
          {message}
        </p>
      )}

      {/* Action */}
      {action && (
        <div className={styles.action}>
          {action}
        </div>
      )}
    </div>
  );
}


