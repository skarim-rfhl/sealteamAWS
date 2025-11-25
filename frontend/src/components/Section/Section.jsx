/**
 * @file Section.jsx - Content section component with consistent spacing
 * @purpose Provide consistent section styling and spacing across pages
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import Section from './components/Section';
 * 
 * <Section title="User Information" description="Personal details">
 *   <div>Section content</div>
 * </Section>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/Dashboard.jsx - Primary consumer
 * @see src/pages/Entries.jsx - Primary consumer
 */

import React from 'react';
import styles from './Section.module.css';

/**
 * Section - Content section with title, description, and consistent spacing
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.title] - Section title
 * @param {string} [props.description] - Section description
 * @param {React.ReactNode} [props.header] - Custom header content
 * @param {React.ReactNode} [props.footer] - Custom footer content
 * @param {React.ReactNode} props.children - Section content
 * @param {string} [props.variant='default'] - Section variant (default, card, bordered, filled)
 * @param {string} [props.size='md'] - Section size (sm, md, lg)
 * @param {boolean} [props.collapsible=false] - Whether section can be collapsed
 * @param {boolean} [props.defaultCollapsed=false] - Whether section starts collapsed
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} Rendered section component
 * 
 * @example
 * // Basic section
 * <Section title="Statistics" description="Key metrics">
 *   <div>Section content</div>
 * </Section>
 * 
 * @example
 * // Card variant
 * <Section 
 *   title="User Profile" 
 *   variant="card"
 *   size="lg"
 * >
 *   <div>User information</div>
 * </Section>
 * 
 * @example
 * // Collapsible section
 * <Section 
 *   title="Advanced Settings" 
 *   collapsible 
 *   defaultCollapsed
 * >
 *   <div>Advanced options</div>
 * </Section>
 */
const Section = ({
  title,
  description,
  header,
  footer,
  children,
  variant = 'default',
  size = 'md',
  collapsible = false,
  defaultCollapsed = false,
  className = '',
  ...props
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed);

  // Build CSS classes
  const sectionClasses = [
    styles.section,
    styles[variant],
    styles[size],
    collapsible && styles.collapsible,
    isCollapsed && styles.collapsed,
    className
  ].filter(Boolean).join(' ');

  // Handle toggle
  const handleToggle = () => {
    if (collapsible) {
      setIsCollapsed(!isCollapsed);
    }
  };

  return (
    <section className={sectionClasses} {...props}>
      {/* Header */}
      {(title || description || header) && (
        <div className={styles.header}>
          <div className={styles.headerContent}>
            {header ? (
              header
            ) : (
              <>
                {title && (
                  <h2 className={styles.title}>
                    {title}
                  </h2>
                )}
                {description && (
                  <p className={styles.description}>
                    {description}
                  </p>
                )}
              </>
            )}
          </div>
          
          {/* Collapse Toggle */}
          {collapsible && (
            <button
              type="button"
              className={styles.toggleButton}
              onClick={handleToggle}
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? 'Expand section' : 'Collapse section'}
            >
              <svg 
                className={`${styles.toggleIcon} ${isCollapsed ? styles.collapsed : ''}`}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          )}
        </div>
      )}

      {/* Content */}
      <div className={styles.content}>
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className={styles.footer}>
          {footer}
        </div>
      )}
    </section>
  );
};

export default Section;
