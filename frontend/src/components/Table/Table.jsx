/**
 * @file Table.jsx - Reusable table component with sorting and filtering
 * @purpose Provide consistent table styling and functionality across the application
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * - TableHeader component (for sortable headers)
 * - TableRow component (for table rows)
 * 
 * @example
 * import Table from './components/Table';
 * 
 * <Table
 *   columns={columns}
 *   data={data}
 *   sortable
 *   onSort={handleSort}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/Entries.jsx - Primary consumer
 * @see src/pages/StaffManagement.jsx - Primary consumer
 */

import React, { useState, useMemo } from 'react';
import TableHeader from './TableHeader';
import TableRow from './TableRow';
import styles from './Table.module.css';

/**
 * Table - Reusable data table with sorting, filtering, and pagination
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Array} props.columns - Column definitions
 * @param {Array} props.data - Table data
 * @param {boolean} [props.sortable=true] - Whether table is sortable
 * @param {Function} [props.onSort] - Sort handler
 * @param {string} [props.sortField] - Current sort field
 * @param {string} [props.sortDirection] - Current sort direction (asc/desc)
 * @param {boolean} [props.striped=false] - Whether to use striped rows
 * @param {boolean} [props.hoverable=true] - Whether rows are hoverable
 * @param {string} [props.size='md'] - Table size (sm, md, lg)
 * @param {string} [props.variant='default'] - Table variant (default, bordered, striped)
 * @param {string} [props.className] - Additional CSS classes
 * @param {Function} [props.onRowClick] - Row click handler
 * @param {Function} [props.renderRow] - Custom row renderer
 * @returns {JSX.Element} Rendered table component
 * 
 * @example
 * // Basic table
 * <Table
 *   columns={[
 *     { key: 'name', label: 'Name', sortable: true },
 *     { key: 'email', label: 'Email', sortable: true },
 *     { key: 'status', label: 'Status' }
 *   ]}
 *   data={users}
 * />
 * 
 * @example
 * // Sortable table with custom styling
 * <Table
 *   columns={columns}
 *   data={data}
 *   sortable
 *   striped
 *   hoverable
 *   onSort={handleSort}
 *   sortField="name"
 *   sortDirection="asc"
 * />
 */
const Table = ({
  columns = [],
  data = [],
  sortable = true,
  onSort,
  sortField,
  sortDirection = 'asc',
  striped = false,
  hoverable = true,
  size = 'md',
  variant = 'default',
  className = '',
  onRowClick,
  renderRow,
  ...props
}) => {
  const [internalSortField, setInternalSortField] = useState(sortField);
  const [internalSortDirection, setInternalSortDirection] = useState(sortDirection);

  // Handle sort
  const handleSort = (field) => {
    if (!sortable) return;

    let newDirection = 'asc';
    if (internalSortField === field && internalSortDirection === 'asc') {
      newDirection = 'desc';
    }

    setInternalSortField(field);
    setInternalSortDirection(newDirection);

    if (onSort) {
      onSort(field, newDirection);
    }
  };

  // Sort data
  const sortedData = useMemo(() => {
    if (!internalSortField) return data;

    return [...data].sort((a, b) => {
      const aValue = a[internalSortField];
      const bValue = b[internalSortField];

      if (aValue === bValue) return 0;

      const comparison = aValue < bValue ? -1 : 1;
      return internalSortDirection === 'asc' ? comparison : -comparison;
    });
  }, [data, internalSortField, internalSortDirection]);

  // Build CSS classes
  const tableClasses = [
    styles.table,
    styles[variant],
    styles[size],
    striped && styles.striped,
    hoverable && styles.hoverable,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={styles.tableContainer}>
      <table className={tableClasses} {...props}>
        {/* Header */}
        <thead className={styles.header}>
          <tr className={styles.headerRow}>
            {columns.map((column) => (
              <TableHeader
                key={column.key}
                column={column}
                sortable={sortable && column.sortable !== false}
                sortField={internalSortField}
                sortDirection={internalSortDirection}
                onSort={handleSort}
              />
            ))}
          </tr>
        </thead>

        {/* Body */}
        <tbody className={styles.body}>
          {sortedData.length > 0 ? (
            sortedData.map((row, index) => (
              <TableRow
                key={row.id || index}
                row={row}
                columns={columns}
                index={index}
                striped={striped}
                hoverable={hoverable}
                onClick={onRowClick}
                renderRow={renderRow}
              />
            ))
          ) : (
            <tr className={styles.emptyRow}>
              <td colSpan={columns.length} className={styles.emptyCell}>
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
