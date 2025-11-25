/**
 * @file TableRow.jsx - Table row component with click handling
 * @purpose Provide consistent table row styling and interaction
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import TableRow from './components/Table/TableRow';
 * 
 * <TableRow
 *   row={rowData}
 *   columns={columns}
 *   onClick={handleRowClick}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/components/Table/Table.jsx - Parent component
 */

import React from 'react';
import styles from './Table.module.css';

/**
 * TableRow - Table row with cell rendering
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Object} props.row - Row data
 * @param {Array} props.columns - Column definitions
 * @param {number} props.index - Row index
 * @param {boolean} [props.striped=false] - Whether to use striped styling
 * @param {boolean} [props.hoverable=true] - Whether row is hoverable
 * @param {Function} [props.onClick] - Row click handler
 * @param {Function} [props.renderRow] - Custom row renderer
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} Rendered table row component
 */
const TableRow = ({
  row,
  columns,
  index,
  striped = false,
  hoverable = true,
  onClick,
  renderRow,
  className = '',
  ...props
}) => {
  // Handle row click
  const handleClick = () => {
    if (onClick) {
      onClick(row, index);
    }
  };

  // Build CSS classes
  const rowClasses = [
    styles.row,
    striped && index % 2 === 1 && styles.striped,
    hoverable && styles.hoverable,
    onClick && styles.clickable,
    className
  ].filter(Boolean).join(' ');

  // Custom row renderer
  if (renderRow) {
    return renderRow({ row, columns, index, onClick, className: rowClasses });
  }

  return (
    <tr
      className={rowClasses}
      onClick={handleClick}
      {...props}
    >
      {columns.map((column) => {
        const value = row[column.key];
        
        return (
          <td
            key={column.key}
            className={styles.cell}
          >
            {column.render ? column.render(value, row, index) : value}
          </td>
        );
      })}
    </tr>
  );
};

export default TableRow;
