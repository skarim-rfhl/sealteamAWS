/**
 * @file Grid.jsx - Responsive grid layout component
 * @purpose Provide consistent grid layouts for organizing content
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import Grid from './components/Grid';
 * 
 * <Grid columns={3} gap="1rem">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 * </Grid>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/Dashboard.jsx - Primary consumer
 * @see src/pages/Entries.jsx - Primary consumer
 */

import React from 'react';
import styles from './Grid.module.css';

/**
 * Grid - Responsive grid layout component
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} [props.columns=1] - Number of columns (1-12)
 * @param {string} [props.gap='1rem'] - Gap between grid items
 * @param {string} [props.rowGap] - Row gap (overrides gap for rows)
 * @param {string} [props.columnGap] - Column gap (overrides gap for columns)
 * @param {React.ReactNode} props.children - Grid items
 * @param {string} [props.className] - Additional CSS classes
 * @param {boolean} [props.equalHeight=false] - Make all items equal height
 * @param {string} [props.alignment='stretch'] - Item alignment (start, center, end, stretch)
 * @param {string} [props.justifyContent='start'] - Content justification (start, center, end, space-between, space-around, space-evenly)
 * @returns {JSX.Element} Rendered grid component
 * 
 * @example
 * // Basic grid
 * <Grid columns={3}>
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 * </Grid>
 * 
 * @example
 * // Responsive grid with custom gap
 * <Grid 
 *   columns={4} 
 *   gap="1.5rem"
 *   equalHeight
 *   alignment="center"
 * >
 *   <div>Card 1</div>
 *   <div>Card 2</div>
 *   <div>Card 3</div>
 *   <div>Card 4</div>
 * </Grid>
 * 
 * @example
 * // Different gaps for rows and columns
 * <Grid 
 *   columns={2}
 *   rowGap="2rem"
 *   columnGap="1rem"
 * >
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 * </Grid>
 */
const Grid = ({
  columns = 1,
  gap = '1rem',
  rowGap,
  columnGap,
  children,
  className = '',
  equalHeight = false,
  alignment = 'stretch',
  justifyContent = 'start',
  ...props
}) => {
  // Validate columns
  const validColumns = Math.max(1, Math.min(12, columns));
  
  // Build CSS classes
  const gridClasses = [
    styles.grid,
    styles[`columns${validColumns}`],
    equalHeight && styles.equalHeight,
    styles[`align${alignment.charAt(0).toUpperCase() + alignment.slice(1)}`],
    styles[`justify${justifyContent.charAt(0).toUpperCase() + justifyContent.slice(1)}`],
    className
  ].filter(Boolean).join(' ');

  // Build inline styles
  const gridStyles = {
    '--grid-gap': gap,
    '--grid-row-gap': rowGap || gap,
    '--grid-column-gap': columnGap || gap,
    '--grid-columns': validColumns
  };

  return (
    <div 
      className={gridClasses}
      style={gridStyles}
      {...props}
    >
      {children}
    </div>
  );
};

export default Grid;
