/**
 * @file FormGrid.jsx - Responsive grid layout for form fields
 * @purpose Provide consistent grid layouts for form organization
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import FormGrid from './components/FormGrid';
 * 
 * <FormGrid columns={2}>
 *   <FormField label="First Name" value={firstName} onChange={setFirstName} />
 *   <FormField label="Last Name" value={lastName} onChange={setLastName} />
 * </FormGrid>
 * 
 * @see docs/guides/technical/modular-components.md
 * @see src/pages/AddEntry.jsx - Primary consumer
 * @see src/pages/EditEntry.jsx - Primary consumer
 */

import React from 'react';
import styles from './FormGrid.module.css';

/**
 * FormGrid - Responsive grid layout for form fields
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} [props.columns=1] - Number of columns (1-4)
 * @param {string} [props.gap='1rem'] - Gap between grid items
 * @param {React.ReactNode} props.children - Form fields to render
 * @param {string} [props.className] - Additional CSS classes
 * @param {boolean} [props.equalHeight=false] - Make all items equal height
 * @param {string} [props.alignment='stretch'] - Item alignment (start, center, end, stretch)
 * @returns {JSX.Element} Rendered form grid component
 * 
 * @example
 * // Two column grid
 * <FormGrid columns={2}>
 *   <FormField label="First Name" value={firstName} onChange={setFirstName} />
 *   <FormField label="Last Name" value={lastName} onChange={setLastName} />
 * </FormField>
 * 
 * @example
 * // Three column grid with custom gap
 * <FormGrid columns={3} gap="1.5rem">
 *   <FormField label="City" value={city} onChange={setCity} />
 *   <FormField label="State" value={state} onChange={setState} />
 *   <FormField label="ZIP" value={zip} onChange={setZip} />
 * </FormGrid>
 * 
 * @example
 * // Single column with equal height
 * <FormGrid columns={1} equalHeight>
 *   <FormField label="Description" type="textarea" value={desc} onChange={setDesc} />
 *   <FormField label="Notes" type="textarea" value={notes} onChange={setNotes} />
 * </FormGrid>
 */
const FormGrid = ({
  columns = 1,
  gap = '1rem',
  children,
  className = '',
  equalHeight = false,
  alignment = 'stretch',
  ...props
}) => {
  // Validate columns
  const validColumns = Math.max(1, Math.min(4, columns));
  
  // Build CSS classes
  const gridClasses = [
    styles.formGrid,
    styles[`columns${validColumns}`],
    equalHeight && styles.equalHeight,
    styles[`align${alignment.charAt(0).toUpperCase() + alignment.slice(1)}`],
    className
  ].filter(Boolean).join(' ');

  // Build inline styles
  const gridStyles = {
    '--grid-gap': gap,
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

export default FormGrid;
