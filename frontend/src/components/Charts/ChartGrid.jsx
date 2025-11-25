/**
 * @file ChartGrid.jsx - Responsive grid layout system for charts
 * @purpose Provide flexible, responsive grid layouts for organizing multiple charts
 * 
 * @description
 * ChartGrid makes it easy to arrange charts in responsive layouts without writing
 * repetitive CSS grid code. Supports 1-4 column layouts, custom gaps, and auto-sizing.
 * 
 * @component ChartGrid
 * @example
 * <ChartGrid cols={2} gap="24px">
 *   <LineChart data={...} />
 *   <PieChart data={...} />
 *   <BarChart data={...} />
 * </ChartGrid>
 * 
 * @example Full-width chart
 * <ChartGrid cols={1}>
 *   <LineChart data={...} />
 * </ChartGrid>
 */

import React from 'react';

/**
 * ChartGrid Component
 * @param {Object} props
 * @param {React.ReactNode} props.children - Chart components to render in grid
 * @param {number} [props.cols=2] - Number of columns (1-4)
 * @param {string} [props.gap="24px"] - Gap between grid items
 * @param {string} [props.className] - Additional CSS classes
 * @param {Object} [props.style] - Additional inline styles
 * @param {string} [props.minHeight="400px"] - Minimum height for each chart
 */
const ChartGrid = ({
  children,
  cols = 2,
  gap = '24px',
  className = '',
  style = {},
  minHeight = '400px',
}) => {
  // Responsive column mapping
  const getGridCols = () => {
    switch (cols) {
      case 1: return '1fr';
      case 2: return 'repeat(auto-fit, minmax(min(100%, 500px), 1fr))';
      case 3: return 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))';
      case 4: return 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))';
      default: return 'repeat(auto-fit, minmax(min(100%, 500px), 1fr))';
    }
  };

  return (
    <div
      className={`chart-grid ${className}`}
      style={{
        display: 'grid',
        gridTemplateColumns: getGridCols(),
        gap,
        width: '100%',
        ...style
      }}
    >
      {React.Children.map(children, (child) => (
        <div
          className="chart-grid-item"
          style={{
            minHeight,
            background: 'white',
            borderRadius: '8px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            padding: '16px',
            border: '1px solid #e5e7eb',
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
};

/**
 * ChartRow Component - Single row with custom column spans
 * @example
 * <ChartRow>
 *   <ChartCol span={2}>
 *     <LineChart data={...} />
 *   </ChartCol>
 *   <ChartCol span={1}>
 *     <PieChart data={...} />
 *   </ChartCol>
 * </ChartRow>
 */
export const ChartRow = ({
  children,
  gap = '24px',
  className = '',
  style = {},
}) => {
  return (
    <div
      className={`chart-row ${className}`}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
        gap,
        width: '100%',
        ...style
      }}
    >
      {children}
    </div>
  );
};

/**
 * ChartCol Component - Column within a ChartRow
 * @param {number} [span=4] - Column span (1-12, like Bootstrap)
 */
export const ChartCol = ({
  children,
  span = 4,
  className = '',
  style = {},
  minHeight = '400px',
}) => {
  return (
    <div
      className={`chart-col ${className}`}
      style={{
        gridColumn: `span ${Math.min(12, Math.max(1, span))}`,
        minHeight,
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        padding: '16px',
        border: '1px solid #e5e7eb',
        ...style
      }}
    >
      {children}
    </div>
  );
};

export default ChartGrid;

