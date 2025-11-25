/**
 * @file TableHeader.jsx - Sortable table header component
 * @purpose Provide consistent table header styling and sorting functionality
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import TableHeader from './components/Table/TableHeader';
 * 
 * <TableHeader
 *   column={{ key: 'name', label: 'Name', sortable: true }}
 *   sortable
 *   onSort={handleSort}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/components/Table/Table.jsx - Parent component
 */

import React from 'react';
import styles from './Table.module.css';

/**
 * TableHeader - Sortable table header cell
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Object} props.column - Column definition
 * @param {boolean} [props.sortable=false] - Whether column is sortable
 * @param {string} [props.sortField] - Current sort field
 * @param {string} [props.sortDirection] - Current sort direction
 * @param {Function} [props.onSort] - Sort handler
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} Rendered table header component
 */
const TableHeader = ({
  column,
  sortable = false,
  sortField,
  sortDirection,
  onSort,
  className = '',
  ...props
}) => {
  const isActive = sortField === column.key;
  const isAscending = sortDirection === 'asc';

  // Handle sort click
  const handleSort = () => {
    if (sortable && onSort) {
      onSort(column.key);
    }
  };

  // Build CSS classes
  const headerClasses = [
    styles.headerCell,
    sortable && styles.sortable,
    isActive && styles.active,
    className
  ].filter(Boolean).join(' ');

  return (
    <th
      className={headerClasses}
      onClick={handleSort}
      {...props}
    >
      <div className={styles.headerContent}>
        <span className={styles.headerLabel}>
          {column.label}
        </span>
        
        {sortable && (
          <div className={styles.sortIndicator}>
            {isActive ? (
              <svg
                className={`${styles.sortIcon} ${isAscending ? styles.asc : styles.desc}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            ) : (
              <svg
                className={styles.sortIcon}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                />
              </svg>
            )}
          </div>
        )}
      </div>
    </th>
  );
};

export default TableHeader;
