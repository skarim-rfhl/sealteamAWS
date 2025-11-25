/**
 * @file GridCell.jsx - Excel-style grid cell wrapper component
 * @purpose Provide a unified wrapper for all table cells with consistent behavior and styling
 * 
 * @description
 * A reusable table cell component that wraps all grid cells in the StaffPage table.
 * Handles cell selection, editing, resizing, and event propagation consistently.
 * Supports different cell types (dropdown, text, textarea, readonly, timer) with variant-specific styling.
 * 
 * **Features:**
 * - Consistent event handling (click, double-click, keyboard, mouse events)
 * - Variant-specific styling and behavior
 * - Focus state management
 * - Resize handle support
 * - Data attributes for grid navigation
 * - Performance optimized with React.memo
 * 
 * @component GridCell
 * 
 * @props
 * - rowIndex {number} - Row index in the grid (required)
 * - colIndex {number} - Column index in the grid (required)
 * - width {string} - Cell width (CSS value, e.g., "calc(10% - 1px)")
 * - variant {string} - Cell type: "default" | "dropdown" | "text" | "textarea" | "readonly" | "timer"
 * - isFocused {boolean} - Whether this cell is currently focused
 * - isActive {boolean} - Whether this cell's row is active
 * - children {ReactNode} - Cell content (input, dropdown, text, etc.)
 * - className {string} - Additional CSS classes
 * - onClick {function} - Called when cell is clicked (rowIndex, colIndex)
 * - onDoubleClick {function} - Called when cell is double-clicked (rowIndex, colIndex)
 * - onMouseDown {function} - Called when mouse is pressed (rowIndex, colIndex, event)
 * - onMouseEnter {function} - Called when mouse enters cell (rowIndex, colIndex)
 * - onMouseUp {function} - Called when mouse is released
 * - resizeHandle {boolean} - Whether to render a resize handle (for last cell in row)
 * - onResizeMouseDown {function} - Called when resize handle is pressed (rowIndex, event)
 * 
 * @example
 * // Dropdown cell
 * <GridCell
 *   rowIndex={0}
 *   colIndex={1}
 *   width="calc(8% - 1px)"
 *   variant="dropdown"
 *   isFocused={focusedCell.rowIndex === 0 && focusedCell.colIndex === 1}
 *   onClick={handleCellClick}
 *   onDoubleClick={handleCellDoubleClick}
 * >
 *   <SearchableDropdown ... />
 * </GridCell>
 * 
 * // Text input cell
 * <GridCell
 *   rowIndex={0}
 *   colIndex={7}
 *   width="calc(5% - 1px)"
 *   variant="text"
 *   onClick={handleCellClick}
 *   onDoubleClick={handleCellDoubleClick}
 * >
 *   <input type="text" className="excel-cell-input" ... />
 * </GridCell>
 * 
 * @performance
 * - Uses React.memo to prevent unnecessary re-renders
 * - Only re-renders when props change (especially isFocused, isActive)
 * - Event handlers are memoized in parent component
 * 
 * @see src/pages/StaffPage.jsx - Usage in grid table
 */

import React from 'react';
import { useGridContext } from './GridContext';
import styles from './GridCell.module.css';

const GridCell = React.memo(({
  rowIndex,
  colIndex,
  width, // Optional: can come from context
  variant = 'default',
  isActive = false,
  children,
  className = '',
  onClick,
  onDoubleClick,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
  resizeHandle = false,
  onResizeMouseDown,
  ...props
}) => {
  // Get grid context (if available - fallback to standalone mode)
  let gridContext = null;
  try {
    gridContext = useGridContext();
  } catch (e) {
    // GridCell used outside GridProvider - standalone mode
  }

  // Determine if this cell is focused (from context or prop)
  const isFocused = gridContext 
    ? (gridContext.focusedCell.rowIndex === rowIndex && gridContext.focusedCell.colIndex === colIndex)
    : false;
  
  // Get width from context if not provided as prop
  const cellWidth = width || (gridContext ? gridContext.getColumnWidth(colIndex) : undefined);
  
  // Check if cell is selected (range selection)
  const isSelected = gridContext ? gridContext.isCellSelected(rowIndex, colIndex) : false;
  
  // Build CSS classes based on variant and state
  const cellClasses = [
    styles.gridCell,
    styles[variant] || styles.default,
    isFocused && styles.focused,
    isActive && styles.active,
    isSelected && styles.selected,
    className
  ].filter(Boolean).join(' ');

  // Handle cell click - single click for selection
  const handleClick = (e) => {
    // For text/textarea variants, don't stop propagation on input/textarea elements
    // This allows the input to receive focus naturally
    if (variant === 'text' || variant === 'textarea') {
      const target = e.target;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        // Let the input handle the click naturally
        return;
      }
    }
    
    e.stopPropagation();
    
    // Use context if available
    if (gridContext) {
      gridContext.selectCell(rowIndex, colIndex);
    }
    
    // Also call prop callback if provided
    if (onClick) {
      onClick(rowIndex, colIndex);
    }
  };

  // Handle cell double-click - double click for editing
  const handleDoubleClick = (e) => {
    // For text/textarea variants, let the input handle double-click naturally
    if (variant === 'text' || variant === 'textarea') {
      const target = e.target;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        // Let the input handle double-click (select text)
        return;
      }
    }
    
    e.stopPropagation();
    
    // Use context if available
    if (gridContext) {
      gridContext.enterEditMode(rowIndex, colIndex);
    }
    
    // Also call prop callback if provided
    if (onDoubleClick) {
      onDoubleClick(rowIndex, colIndex);
    }
  };

  // Handle cell mouse down - for drag selection
  const handleMouseDown = (e) => {
    // For text/textarea variants, let the input handle mousedown naturally
    if (variant === 'text' || variant === 'textarea') {
      const target = e.target;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        // Let the input handle mousedown (for text selection, cursor positioning)
        return;
      }
    }
    
    e.stopPropagation();
    
    // Use context if available
    if (gridContext) {
      gridContext.startSelection(rowIndex, colIndex);
    }
    
    // Also call prop callback if provided
    if (onMouseDown) {
      onMouseDown(rowIndex, colIndex, e);
    }
  };

  // Handle mouse enter - for drag selection
  const handleMouseEnter = () => {
    // Use context if available
    if (gridContext) {
      gridContext.updateSelection(rowIndex, colIndex);
    }
    
    // Also call prop callback if provided
    if (onMouseEnter) {
      onMouseEnter(rowIndex, colIndex);
    }
  };

  // Handle resize handle mouse down
  const handleResizeMouseDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Use context if available
    if (gridContext) {
      gridContext.setRowHeight(rowIndex, e.clientY); // Will be calculated in context
    }
    
    // Also call prop callback if provided
    if (onResizeMouseDown) {
      onResizeMouseDown(rowIndex, e);
    }
  };

  return (
    <td
      className={cellClasses}
      style={{ width: cellWidth }}
      data-row={rowIndex}
      data-col={colIndex}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onMouseDown={handleMouseDown}
      onMouseEnter={handleMouseEnter}
      onMouseUp={onMouseUp}
      {...props}
    >
      {children}
      
      {/* Optional resize handle for row height */}
      {resizeHandle && (
        <div
          className={styles.resizeHandle}
          onMouseDown={handleResizeMouseDown}
          title="Drag to resize row height"
        />
      )}
    </td>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for React.memo
  // Only re-render if these props change
  return (
    prevProps.rowIndex === nextProps.rowIndex &&
    prevProps.colIndex === nextProps.colIndex &&
    prevProps.width === nextProps.width &&
    prevProps.variant === nextProps.variant &&
    prevProps.isFocused === nextProps.isFocused &&
    prevProps.isActive === nextProps.isActive &&
    prevProps.className === nextProps.className &&
    prevProps.children === nextProps.children &&
    prevProps.resizeHandle === nextProps.resizeHandle
  );
});

GridCell.displayName = 'GridCell';

export default GridCell;

