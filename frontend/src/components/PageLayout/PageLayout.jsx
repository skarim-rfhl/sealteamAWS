/**
 * @file PageLayout.jsx - Standard page layout component
 * @purpose Provide consistent page structure and layout across the application
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import PageLayout from './components/PageLayout';
 * 
 * <PageLayout title="Dashboard" subtitle="Overview of your data">
 *   <div>Page content goes here</div>
 * </PageLayout>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/Dashboard.jsx - Primary consumer
 * @see src/pages/Entries.jsx - Primary consumer
 */

import React from 'react';
import styles from './PageLayout.module.css';

/**
 * PageLayout - Standard page layout with header, content, and optional sidebar
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.title] - Page title
 * @param {string} [props.subtitle] - Page subtitle
 * @param {React.ReactNode} [props.header] - Custom header content
 * @param {React.ReactNode} [props.sidebar] - Sidebar content
 * @param {React.ReactNode} props.children - Page content
 * @param {string} [props.variant='default'] - Layout variant (default, centered, full-width)
 * @param {boolean} [props.withSidebar=false] - Whether to show sidebar
 * @param {string} [props.className] - Additional CSS classes
 * @param {Object} [props.headerProps] - Props for header section
 * @param {Object} [props.contentProps] - Props for content section
 * @returns {JSX.Element} Rendered page layout component
 * 
 * @example
 * // Basic page layout
 * <PageLayout title="Dashboard" subtitle="Overview of your data">
 *   <div>Page content</div>
 * </PageLayout>
 * 
 * @example
 * // With sidebar
 * <PageLayout 
 *   title="Settings" 
 *   withSidebar
 *   sidebar={<nav>Sidebar content</nav>}
 * >
 *   <div>Main content</div>
 * </PageLayout>
 * 
 * @example
 * // Centered layout
 * <PageLayout 
 *   title="Login" 
 *   variant="centered"
 * >
 *   <form>Login form</form>
 * </PageLayout>
 */
const PageLayout = ({
  title,
  subtitle,
  header,
  sidebar,
  children,
  variant = 'default',
  withSidebar = false,
  className = '',
  headerProps = {},
  contentProps = {},
  ...props
}) => {
  // Build CSS classes
  const layoutClasses = [
    styles.pageLayout,
    styles[variant],
    withSidebar && styles.withSidebar,
    className
  ].filter(Boolean).join(' ');

  const contentClasses = [
    styles.content,
    withSidebar && styles.contentWithSidebar,
    contentProps.className
  ].filter(Boolean).join(' ');

  return (
    <div className={layoutClasses} {...props}>
      {/* Header */}
      {(title || subtitle || header) && (
        <header className={styles.header} {...headerProps}>
          {header ? (
            header
          ) : (
            <div className={styles.headerContent}>
              {title && (
                <h1 className={styles.title}>
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className={styles.subtitle}>
                  {subtitle}
                </p>
              )}
            </div>
          )}
        </header>
      )}

      {/* Main Content Area */}
      <div className={styles.main}>
        {/* Sidebar */}
        {withSidebar && sidebar && (
          <aside className={styles.sidebar}>
            {sidebar}
          </aside>
        )}

        {/* Content */}
        <main className={contentClasses} {...contentProps}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default PageLayout;
