/**
 * @file Flex.jsx - Flexbox utility component
 * @purpose Provide consistent flexbox layouts and utilities
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import Flex from './components/Flex';
 * 
 * <Flex direction="row" justify="center" align="center">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 * </Flex>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/Dashboard.jsx - Primary consumer
 * @see src/pages/Entries.jsx - Primary consumer
 */

import React from 'react';
import styles from './Flex.module.css';

/**
 * Flex - Flexbox utility component
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.direction='row'] - Flex direction (row, column, row-reverse, column-reverse)
 * @param {string} [props.wrap='nowrap'] - Flex wrap (nowrap, wrap, wrap-reverse)
 * @param {string} [props.justify='start'] - Justify content (start, center, end, space-between, space-around, space-evenly)
 * @param {string} [props.align='stretch'] - Align items (start, center, end, stretch, baseline)
 * @param {string} [props.alignContent='stretch'] - Align content (start, center, end, stretch, space-between, space-around)
 * @param {string} [props.gap] - Gap between items
 * @param {string} [props.rowGap] - Row gap
 * @param {string} [props.columnGap] - Column gap
 * @param {React.ReactNode} props.children - Flex items
 * @param {string} [props.className] - Additional CSS classes
 * @param {boolean} [props.inline=false] - Whether to use inline-flex
 * @returns {JSX.Element} Rendered flex component
 * 
 * @example
 * // Basic flex row
 * <Flex direction="row" justify="center" align="center">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 * </Flex>
 * 
 * @example
 * // Flex column with gap
 * <Flex 
 *   direction="column" 
 *   gap="1rem"
 *   align="stretch"
 * >
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 * </Flex>
 * 
 * @example
 * // Inline flex with wrap
 * <Flex 
 *   inline
 *   wrap="wrap"
 *   justify="space-between"
 *   gap="0.5rem"
 * >
 *   <span>Tag 1</span>
 *   <span>Tag 2</span>
 *   <span>Tag 3</span>
 * </Flex>
 */
const Flex = ({
  direction = 'row',
  wrap = 'nowrap',
  justify = 'start',
  align = 'stretch',
  alignContent = 'stretch',
  gap,
  rowGap,
  columnGap,
  children,
  className = '',
  inline = false,
  ...props
}) => {
  // Build CSS classes
  const flexClasses = [
    styles.flex,
    inline && styles.inline,
    styles[`direction${direction.charAt(0).toUpperCase() + direction.slice(1)}`],
    styles[`wrap${wrap.charAt(0).toUpperCase() + wrap.slice(1)}`],
    styles[`justify${justify.charAt(0).toUpperCase() + justify.slice(1)}`],
    styles[`align${align.charAt(0).toUpperCase() + align.slice(1)}`],
    styles[`alignContent${alignContent.charAt(0).toUpperCase() + alignContent.slice(1)}`],
    className
  ].filter(Boolean).join(' ');

  // Build inline styles
  const flexStyles = {
    '--flex-gap': gap,
    '--flex-row-gap': rowGap,
    '--flex-column-gap': columnGap
  };

  return (
    <div 
      className={flexClasses}
      style={flexStyles}
      {...props}
    >
      {children}
    </div>
  );
};

export default Flex;
