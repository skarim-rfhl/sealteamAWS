/**
 * @file FormSection.jsx - Form section component for grouping related fields
 * @purpose Provide consistent section styling and organization for forms
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import FormSection from './components/FormSection';
 * 
 * <FormSection title="Personal Information" description="Enter your personal details">
 *   <FormField label="First Name" value={firstName} onChange={setFirstName} />
 *   <FormField label="Last Name" value={lastName} onChange={setLastName} />
 * </FormSection>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/AddEntry.jsx - Primary consumer
 * @see src/pages/EditEntry.jsx - Primary consumer
 */

import React from 'react';
import styles from './FormSection.module.css';

/**
 * FormSection - Container for grouping related form fields
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.title] - Section title
 * @param {string} [props.description] - Section description
 * @param {React.ReactNode} props.children - Form fields to render
 * @param {string} [props.className] - Additional CSS classes
 * @param {boolean} [props.collapsible=false] - Whether section can be collapsed
 * @param {boolean} [props.defaultCollapsed=false] - Whether section starts collapsed
 * @param {string} [props.variant='default'] - Section variant (default, card, bordered)
 * @returns {JSX.Element} Rendered form section component
 * 
 * @example
 * // Basic section
 * <FormSection title="Contact Information">
 *   <FormField label="Email" type="email" value={email} onChange={setEmail} />
 *   <FormField label="Phone" type="tel" value={phone} onChange={setPhone} />
 * </FormSection>
 * 
 * @example
 * // Card variant with description
 * <FormSection 
 *   title="Personal Details" 
 *   description="Please provide your personal information"
 *   variant="card"
 * >
 *   <FormField label="Name" value={name} onChange={setName} />
 * </FormSection>
 * 
 * @example
 * // Collapsible section
 * <FormSection 
 *   title="Advanced Options" 
 *   collapsible 
 *   defaultCollapsed
 * >
 *   <FormField label="Custom Field" value={custom} onChange={setCustom} />
 * </FormSection>
 */
const FormSection = ({
  title,
  description,
  children,
  className = '',
  collapsible = false,
  defaultCollapsed = false,
  variant = 'default',
  ...props
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed);
  
  // Build CSS classes
  const sectionClasses = [
    styles.formSection,
    styles[variant],
    collapsible && styles.collapsible,
    isCollapsed && styles.collapsed,
    className
  ].filter(Boolean).join(' ');

  const handleToggle = () => {
    if (collapsible) {
      setIsCollapsed(!isCollapsed);
    }
  };

  return (
    <div className={sectionClasses} {...props}>
      {/* Section Content */}
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
};

export default FormSection;
