/**
 * @file Tooltip.jsx - Reusable tooltip component for hover information
 * @purpose Provide consistent tooltip styling and positioning across the application
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import Tooltip from './components/Tooltip';
 * 
 * <Tooltip content="This is a helpful tooltip">
 *   <button>Hover me</button>
 * </Tooltip>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/Dashboard.jsx - Primary consumer
 * @see src/pages/Entries.jsx - Primary consumer
 */

import React, { useState, useRef, useEffect } from 'react';
import styles from './Tooltip.module.css';

/**
 * Tooltip - Reusable tooltip with positioning and animation
 * 
 * @component
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Element to wrap with tooltip
 * @param {React.ReactNode} props.content - Tooltip content
 * @param {string} [props.position='top'] - Tooltip position (top, bottom, left, right)
 * @param {string} [props.variant='default'] - Tooltip variant (default, dark, light)
 * @param {number} [props.delay=200] - Show delay in milliseconds
 * @param {boolean} [props.disabled=false] - Whether tooltip is disabled
 * @param {string} [props.className] - Additional CSS classes
 * @param {string} [props.maxWidth] - Maximum width of tooltip
 * @returns {JSX.Element} Rendered tooltip component
 * 
 * @example
 * // Basic tooltip
 * <Tooltip content="Click to save changes">
 *   <button>Save</button>
 * </Tooltip>
 * 
 * @example
 * // Tooltip with custom position and styling
 * <Tooltip 
 *   content="This is a long tooltip message"
 *   position="bottom"
 *   variant="dark"
 *   maxWidth="200px"
 * >
 *   <span>Hover me</span>
 * </Tooltip>
 */
const Tooltip = ({
  children,
  content,
  position = 'top',
  variant = 'default',
  delay = 200,
  disabled = false,
  className = '',
  maxWidth,
  ...props
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const timeoutRef = useRef(null);

  // Calculate tooltip position
  const calculatePosition = () => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    let top = 0;
    let left = 0;

    switch (position) {
      case 'top':
        top = triggerRect.top + scrollTop - tooltipRect.height - 8;
        left = triggerRect.left + scrollLeft + (triggerRect.width - tooltipRect.width) / 2;
        break;
      case 'bottom':
        top = triggerRect.bottom + scrollTop + 8;
        left = triggerRect.left + scrollLeft + (triggerRect.width - tooltipRect.width) / 2;
        break;
      case 'left':
        top = triggerRect.top + scrollTop + (triggerRect.height - tooltipRect.height) / 2;
        left = triggerRect.left + scrollLeft - tooltipRect.width - 8;
        break;
      case 'right':
        top = triggerRect.top + scrollTop + (triggerRect.height - tooltipRect.height) / 2;
        left = triggerRect.right + scrollLeft + 8;
        break;
    }

    // Keep tooltip within viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (left < 8) left = 8;
    if (left + tooltipRect.width > viewportWidth - 8) {
      left = viewportWidth - tooltipRect.width - 8;
    }
    if (top < 8) top = 8;
    if (top + tooltipRect.height > viewportHeight - 8) {
      top = viewportHeight - tooltipRect.height - 8;
    }

    setTooltipPosition({ top, left });
  };

  // Show tooltip
  const showTooltip = () => {
    if (disabled || !content) return;

    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
      // Calculate position after a brief delay to ensure tooltip is rendered
      setTimeout(calculatePosition, 10);
    }, delay);
  };

  // Hide tooltip
  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  // Handle scroll and resize
  useEffect(() => {
    if (isVisible) {
      const handleScroll = () => calculatePosition();
      const handleResize = () => calculatePosition();

      window.addEventListener('scroll', handleScroll);
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [isVisible, position]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Build CSS classes
  const tooltipClasses = [
    styles.tooltip,
    styles[position],
    styles[variant],
    isVisible && styles.visible,
    className
  ].filter(Boolean).join(' ');

  const tooltipStyle = {
    top: tooltipPosition.top,
    left: tooltipPosition.left,
    maxWidth: maxWidth || '300px'
  };

  return (
    <div className={styles.tooltipContainer}>
      {/* Trigger Element */}
      <div
        ref={triggerRef}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        className={styles.trigger}
      >
        {children}
      </div>

      {/* Tooltip */}
      {content && (
        <div
          ref={tooltipRef}
          className={tooltipClasses}
          style={tooltipStyle}
          role="tooltip"
          {...props}
        >
          <div className={styles.content}>
            {content}
          </div>
          <div className={styles.arrow} />
        </div>
      )}
    </div>
  );
};

export default Tooltip;
