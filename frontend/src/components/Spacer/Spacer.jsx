/**
 * @file Spacer.jsx - Spacing utility component
 * @purpose Provide consistent spacing between elements
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import Spacer from './components/Spacer';
 * 
 * <div>
 *   <p>First element</p>
 *   <Spacer size="md" />
 *   <p>Second element</p>
 * </Spacer>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/Dashboard.jsx - Primary consumer
 * @see src/pages/Entries.jsx - Primary consumer
 */

import React from 'react';
import styles from './Spacer.module.css';

/**
 * Spacer - Spacing utility component
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.size='md'] - Spacer size (xs, sm, md, lg, xl, xxl)
 * @param {string} [props.direction='vertical'] - Spacer direction (vertical, horizontal)
 * @param {string} [props.className] - Additional CSS classes
 * @param {Object} [props.style] - Inline styles
 * @returns {JSX.Element} Rendered spacer component
 * 
 * @example
 * // Vertical spacer
 * <div>
 *   <p>First element</p>
 *   <Spacer size="md" />
 *   <p>Second element</p>
 * </div>
 * 
 * @example
 * // Horizontal spacer
 * <Flex direction="row">
 *   <span>Left</span>
 *   <Spacer direction="horizontal" size="lg" />
 *   <span>Right</span>
 * </Flex>
 * 
 * @example
 * // Custom size
 * <Spacer size="xl" direction="vertical" />
 */
const Spacer = ({
  size = 'md',
  direction = 'vertical',
  className = '',
  style,
  ...props
}) => {
  // Build CSS classes
  const spacerClasses = [
    styles.spacer,
    styles[size],
    styles[direction],
    className
  ].filter(Boolean).join(' ');

  return (
    <div
      className={spacerClasses}
      style={style}
      {...props}
    />
  );
};

export default Spacer;
