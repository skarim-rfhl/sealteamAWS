/**
 * @file SearchBar.jsx - Reusable search bar with field selector
 * @purpose Provide consistent search functionality with field selection dropdown
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import SearchBar from './components/SearchBar';
 * 
 * <SearchBar
 *   searchTerm={searchTerm}
 *   onSearchChange={(value) => setSearchTerm(value)}
 *   searchField={searchField}
 *   onFieldChange={(field) => setSearchField(field)}
 *   searchFields={[
 *     { value: 'name', label: 'Name' },
 *     { value: 'email', label: 'Email' }
 *   ]}
 *   placeholder="Search entries..."
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React from 'react';
import styles from './SearchBar.module.css';

/**
 * SearchBar - Search input with field selector dropdown
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} props.searchTerm - Current search term value
 * @param {Function} props.onSearchChange - Callback when search term changes
 * @param {string} props.searchField - Currently selected search field
 * @param {Function} props.onFieldChange - Callback when search field changes
 * @param {Array<Object>} props.searchFields - Array of field options [{value, label}]
 * @param {string} [props.placeholder] - Placeholder text for search input
 * @param {string} [props.label='Search'] - Label text above search input
 * @param {boolean} [props.disabled=false] - Disable search inputs
 * @param {string} [props.layout='column'] - Layout direction: 'column' or 'row'
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} Rendered search bar component
 * 
 * @example
 * // Basic usage
 * <SearchBar
 *   searchTerm={search}
 *   onSearchChange={setSearch}
 *   searchField={field}
 *   onFieldChange={setField}
 *   searchFields={[
 *     { value: 'name', label: 'Name' },
 *     { value: 'email', label: 'Email' }
 *   ]}
 * />
 * 
 * @example
 * // With custom placeholder
 * <SearchBar
 *   searchTerm={search}
 *   onSearchChange={setSearch}
 *   searchField={field}
 *   onFieldChange={setField}
 *   searchFields={fields}
 *   placeholder="Type to search..."
 *   label="Find Entries"
 * />
 * 
 * @example
 * // Row layout (horizontal)
 * <SearchBar
 *   searchTerm={search}
 *   onSearchChange={setSearch}
 *   searchField={field}
 *   onFieldChange={setField}
 *   searchFields={fields}
 *   layout="row"
 * />
 * 
 * @example
 * // Disabled state
 * <SearchBar
 *   searchTerm={search}
 *   onSearchChange={setSearch}
 *   searchField={field}
 *   onFieldChange={setField}
 *   searchFields={fields}
 *   disabled={true}
 * />
 */
export default function SearchBar({
  searchTerm,
  onSearchChange,
  searchField,
  onFieldChange,
  searchFields = [],
  placeholder,
  label = 'Search',
  disabled = false,
  className = '',
  layout = 'column', // 'column' or 'row'
  ...props
}) {
  // Generate dynamic placeholder that always reflects current field selection
  const currentFieldLabel = searchFields.find(f => f.value === searchField)?.label || searchField;
  const effectivePlaceholder = placeholder || `Search by ${currentFieldLabel}...`;

  const handleSearchChange = (e) => {
    onSearchChange(e.target.value);
  };

  const handleFieldChange = (e) => {
    onFieldChange(e.target.value);
  };

  return (
    <div className={`${styles.container} ${layout === 'row' ? styles.row : styles.column} ${className}`.trim()} {...props}>
      {/* Label */}
      {label && layout === 'column' && (
        <label className={styles.label}>
          {label}
        </label>
      )}

      {/* Search Input */}
      <input
        type="text"
        placeholder={effectivePlaceholder}
        value={searchTerm}
        onChange={handleSearchChange}
        disabled={disabled}
        className={`${styles.input} ${disabled ? styles.disabled : ''}`.trim()}
      />

      {/* Field Selector Dropdown */}
      {searchFields.length > 0 && (
        <select
          value={searchField}
          onChange={handleFieldChange}
          disabled={disabled}
          className={`${styles.select} ${disabled ? styles.disabled : ''}`.trim()}
        >
          {searchFields.map((field) => (
            <option key={field.value} value={field.value}>
              {field.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
