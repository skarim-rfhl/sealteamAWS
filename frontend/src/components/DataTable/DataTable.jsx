/**
 * @file DataTable.jsx - Reusable data table component
 * @purpose Provide consistent table structure with headers, rows, pagination, and empty states
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import DataTable from './components/DataTable';
 * 
 * <DataTable
 *   title="Applications / Entries"
 *   columns={[
 *     { label: 'Name', width: '20%' },
 *     { label: 'Status', width: '15%' }
 *   ]}
 *   data={entries}
 *   renderRow={(item, index) => <CustomRow item={item} index={index} />}
 *   emptyState={<EmptyState title="No data" />}
 *   pagination={<Pagination ... />}
 *   topPagination={<Pagination ... />}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React from 'react';
import styles from './DataTable.module.css';

/**
 * DataTable - Reusable table component with headers, rows, and pagination
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.title] - Table title displayed above the table
 * @param {number} [props.totalItems] - Total number of items (shown in title)
 * @param {Array<Object>} props.columns - Column definitions [{label, width}]
 * @param {Array<any>} props.data - Data array to render
 * @param {Function} props.renderRow - Function to render each row: (item, index) => JSX
 * @param {React.ReactNode} [props.emptyState] - Component to show when no data
 * @param {React.ReactNode} [props.pagination] - Bottom pagination component
 * @param {React.ReactNode} [props.topPagination] - Top pagination component (in header)
 * @param {React.ReactNode} [props.actions] - Action buttons/elements for header (right side)
 * @param {boolean} [props.responsive=true] - Enable horizontal scroll for small screens
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} Rendered data table component
 * 
 * @example
 * // Basic usage with custom row rendering
 * <DataTable
 *   title="Staff Entries"
 *   totalItems={150}
 *   columns={[
 *     { label: 'Reference ID', width: '20%' },
 *     { label: 'Staff Name', width: '25%' },
 *     { label: 'Status', width: '15%' },
 *     { label: 'Actions', width: '20%' }
 *   ]}
 *   data={entries}
 *   renderRow={(entry, index) => (
 *     <EntryRow key={entry.id} entry={entry} index={index} />
 *   )}
 *   emptyState={<EmptyState title="No entries found" />}
 *   pagination={<Pagination currentPage={1} totalPages={10} />}
 * />
 * 
 * @example
 * // With top and bottom pagination
 * <DataTable
 *   title="Applications"
 *   columns={columns}
 *   data={data}
 *   renderRow={renderRow}
 *   topPagination={<Pagination ... />}
 *   pagination={<Pagination ... />}
 * />
 * 
 * @example
 * // Without title, just table
 * <DataTable
 *   columns={columns}
 *   data={data}
 *   renderRow={renderRow}
 * />
 */
export default function DataTable({
  title,
  totalItems,
  columns = [],
  data = [],
  renderRow,
  emptyState,
  pagination,
  topPagination,
  actions,
  responsive = true,
  className = '',
  ...props
}) {
  return (
    <div className={`${styles.container} ${className}`.trim()} {...props}>
      {/* Table Header Section (Results Count + Pagination + Actions) */}
      {(totalItems !== undefined || topPagination || actions) && (
        <div className={styles.header}>
          <div className={styles.headerContent}>
            {/* Results Count - Left Side */}
            <div className={styles.resultsCount}>
              {totalItems !== undefined && (
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Showing {data.length > 0 ? '1' : '0'} to {data.length} of {totalItems} results
                </span>
              )}
            </div>
            
            {/* Top Pagination - Center (Always Present) */}
            <div className={styles.topPagination}>
              {topPagination}
            </div>
            
            {/* Actions - Right Side */}
            <div className={styles.actions}>
              {actions}
            </div>
          </div>
        </div>
      )}

      {/* Table Wrapper (with optional horizontal scroll) */}
      <div className={responsive ? styles.tableWrapper : ''}>
        <table className={styles.table}>
          {/* Table Headers */}
          <thead className={styles.thead}>
            <tr>
              {columns.map((column, index) => (
                <th
                  key={index}
                  className={styles.th}
                  style={{ width: column.width }}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className={styles.tbody}>
            {data.length === 0 ? (
              // Empty State
              <tr>
                <td colSpan={columns.length} className={styles.emptyCell}>
                  {emptyState || (
                    <div className={styles.defaultEmpty}>
                      No data available
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              // Render Rows
              data.map((item, index) => renderRow(item, index))
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Pagination */}
      {pagination && (
        <div className={styles.footer}>
          {pagination}
        </div>
      )}
    </div>
  );
}












