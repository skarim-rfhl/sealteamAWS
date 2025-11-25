/**
 * @file FilterPanel.jsx - Reusable filter panel component
 * @purpose Provide consistent filtering controls (time period, date range, status, sort)
 * 
 * @component
 * @dependencies
 * - React (for component structure)
 * - CSS Modules (for scoped styling)
 * 
 * @example
 * import FilterPanel from './components/FilterPanel';
 * 
 * <FilterPanel
 *   timePeriod={timePeriod}
 *   onTimePeriodChange={setTimePeriod}
 *   dateRange={dateRange}
 *   onDateRangeChange={setDateRange}
 *   status={status}
 *   onStatusChange={setStatus}
 *   statusOptions={statusChoices}
 *   sortFields={sortFields}
 *   onSortFieldsChange={setSortFields}
 * />
 * 
 * @see docs/guides/technical/modular-components.md
 * @see docs/guides/technical/react-patterns.md
 */

import React from 'react';
import styles from './FilterPanel.module.css';

/**
 * FilterPanel - Comprehensive filter controls for data tables
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.timePeriod=''] - Selected time period filter value
 * @param {Function} [props.onTimePeriodChange] - Callback when time period changes
 * @param {Object} [props.dateRange] - Date range object {start, end}
 * @param {Function} [props.onDateRangeChange] - Callback when date range changes
 * @param {string} [props.status=''] - Selected status filter value
 * @param {Function} [props.onStatusChange] - Callback when status changes
 * @param {Array<Object>} [props.statusOptions=[]] - Status options [{value, label}]
 * @param {boolean} [props.statusDisabled=false] - Disable status dropdown
 * @param {Array<string>} [props.sortFields=[]] - Array of active sort fields
 * @param {Function} [props.onSortFieldsChange] - Callback when sort fields change
 * @param {Array<Object>} [props.sortOptions=[]] - Sort field options [{value, label}]
 * @param {boolean} [props.showTimePeriod=true] - Show time period filter
 * @param {boolean} [props.showDateRange=true] - Show date range filter
 * @param {boolean} [props.showStatus=true] - Show status filter
 * @param {boolean} [props.showSort=true] - Show sort controls
 * @param {string} [props.className] - Additional CSS classes
 * @returns {JSX.Element} Rendered filter panel component
 * 
 * @example
 * // Full filter panel
 * <FilterPanel
 *   timePeriod={timePeriod}
 *   onTimePeriodChange={setTimePeriod}
 *   dateRange={{start: '2024-01-01', end: '2024-12-31'}}
 *   onDateRangeChange={setDateRange}
 *   status={status}
 *   onStatusChange={setStatus}
 *   statusOptions={statusChoices}
 *   sortFields={['date', 'name']}
 *   onSortFieldsChange={setSortFields}
 *   sortOptions={sortOptions}
 * />
 * 
 * @example
 * // Only date range and status
 * <FilterPanel
 *   showTimePeriod={false}
 *   showSort={false}
 *   dateRange={dateRange}
 *   onDateRangeChange={setDateRange}
 *   status={status}
 *   onStatusChange={setStatus}
 *   statusOptions={statusChoices}
 * />
 */
export default function FilterPanel({
  timePeriod = '',
  onTimePeriodChange,
  dateRange = { start: '', end: '' },
  onDateRangeChange,
  status = '',
  onStatusChange,
  statusOptions = [],
  statusDisabled = false,
  favorites = '',
  onFavoritesChange,
  sortFields = [],
  onSortFieldsChange,
  sortOptions = [],
  showTimePeriod = true,
  showDateRange = true,
  showStatus = true,
  showFavorites = true,
  showSort = true,
  className = '',
  ...props
}) {
  const handleTimePeriodChange = (e) => {
    if (onTimePeriodChange) {
      onTimePeriodChange(e.target.value);
    }
  };

  const handleDateRangeChange = (field, value) => {
    if (onDateRangeChange) {
      onDateRangeChange({ ...dateRange, [field]: value });
    }
  };

  const handleStatusChange = (e) => {
    if (onStatusChange) {
      onStatusChange(e.target.value);
    }
  };

  const handleAddSortField = (e) => {
    const newField = e.target.value;
    if (newField && onSortFieldsChange && !sortFields.some(f => typeof f === 'string' ? f === newField : f.field === newField)) {
      onSortFieldsChange([...sortFields, { field: newField, direction: 'asc' }]);
    }
  };

  const handleToggleSortDirection = (fieldToToggle) => {
    if (onSortFieldsChange) {
      onSortFieldsChange(sortFields.map(f => {
        const currentField = typeof f === 'string' ? f : f.field;
        const currentDirection = typeof f === 'string' ? 'asc' : f.direction;
        
        if (currentField === fieldToToggle) {
          return {
            field: currentField,
            direction: currentDirection === 'asc' ? 'desc' : 'asc'
          };
        }
        return typeof f === 'string' ? { field: f, direction: 'asc' } : f;
      }));
    }
  };

  const handleRemoveSortField = (fieldToRemove) => {
    if (onSortFieldsChange) {
      onSortFieldsChange(sortFields.filter(f => 
        (typeof f === 'string' ? f : f.field) !== fieldToRemove
      ));
    }
  };

  const handleClearSortFields = () => {
    if (onSortFieldsChange) {
      onSortFieldsChange([]);
    }
  };

  return (
    <div className={`${styles.container} ${className}`.trim()} {...props}>
      {/* Row 1: All Filters (Full Width) */}
      <div className={styles.row1}>
        {/* Time Period */}
        {showTimePeriod && onTimePeriodChange && (
          <div className={styles.filterGroup}>
            <label className={styles.label}>Time Period</label>
            <select value={timePeriod} onChange={handleTimePeriodChange} className={styles.select}>
              <option value="">All Time</option>
              <option value="today">Today</option>
              <option value="thisMonth">This Month</option>
              <option value="thisQuarter">This Quarter</option>
              <option value="thisFiscal">This Fiscal Year</option>
            </select>
          </div>
        )}

        {/* Status */}
        {showStatus && onStatusChange && (
          <div className={styles.filterGroup}>
            <label className={styles.label}>Status</label>
            <select
              value={status}
              onChange={handleStatusChange}
              disabled={statusDisabled}
              className={`${styles.select} ${statusDisabled ? styles.disabled : ''}`.trim()}
            >
              <option value="">All Status</option>
              {statusOptions.map(option => (
                <option key={option.value || option.label} value={option.label}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Favorites */}
        {showFavorites && onFavoritesChange && (
          <div className={styles.filterGroup}>
            <label className={styles.label}>Favorites</label>
            <select value={favorites} onChange={(e) => onFavoritesChange(e.target.value)} className={styles.select}>
              <option value="">All Entries</option>
              <option value="YES">Favorites Only</option>
              <option value="NO">Non-Favorites</option>
            </select>
          </div>
        )}

        {/* Date Range Inputs */}
        {showDateRange && onDateRangeChange && (
          <>
            <div className={styles.filterGroup}>
              <label className={styles.label}>Start Date</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => handleDateRangeChange('start', e.target.value)}
                className={styles.dateInput}
              />
            </div>
            <div className={styles.filterGroup}>
              <label className={styles.label}>End Date</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => handleDateRangeChange('end', e.target.value)}
                className={styles.dateInput}
              />
            </div>
          </>
        )}

        {/* Quick Date Buttons */}
        {showDateRange && onDateRangeChange && (
          <div className={styles.quickButtonsGroup}>
            <button
              type="button"
              onClick={() => {
                const today = new Date().toISOString().split('T')[0];
                onDateRangeChange({ start: today, end: today });
              }}
              className={styles.quickButton}
              title="Today"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                const today = new Date();
                const yesterday = new Date(today);
                yesterday.setDate(today.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];
                onDateRangeChange({ start: yesterdayStr, end: yesterdayStr });
              }}
              className={styles.quickButton}
              title="Yesterday"
            >
              Yesterday
            </button>
            <button
              type="button"
              onClick={() => {
                const today = new Date();
                const weekAgo = new Date(today);
                weekAgo.setDate(today.getDate() - 7);
                onDateRangeChange({ 
                  start: weekAgo.toISOString().split('T')[0], 
                  end: today.toISOString().split('T')[0] 
                });
              }}
              className={styles.quickButton}
              title="Last 7 Days"
            >
              Last 7 Days
            </button>
          </div>
        )}
      </div>

      {/* Row 2: Sort Controls (Full Width) */}
      {showSort && onSortFieldsChange && sortOptions.length > 0 && (
        <div className={styles.row2}>
          <div className={styles.sortLabel}>Sort By:</div>
          <select value="" onChange={handleAddSortField} className={styles.sortSelect}>
            <option value="">Add field...</option>
            {sortOptions.map(option => {
              const isDisabled = sortFields.some(f => 
                (typeof f === 'string' ? f : f.field) === option.value
              );
              return (
                <option key={option.value} value={option.value} disabled={isDisabled}>
                  {option.label}
                </option>
              );
            })}
          </select>
          
          {sortFields.length > 0 && (
            <div className={styles.sortFields}>
              {sortFields.map((fieldObj, index) => {
                const field = typeof fieldObj === 'string' ? fieldObj : fieldObj.field;
                const direction = typeof fieldObj === 'string' ? 'asc' : fieldObj.direction;
                const fieldLabel = sortOptions.find(opt => opt.value === field)?.label || field;
                
                return (
                  <div key={field} className={styles.sortTag}>
                    <span className={styles.sortOrder}>{index + 1}.</span>
                    <span className={styles.sortLabel}>{fieldLabel}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleSortDirection(field)}
                      className={styles.sortDirection}
                      title={direction === 'asc' ? 'Ascending (A→Z, 0→9)' : 'Descending (Z→A, 9→0)'}
                    >
                      {direction === 'asc' ? '↑' : '↓'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveSortField(field)}
                      className={styles.sortRemove}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
              <button type="button" onClick={handleClearSortFields} className={styles.clearButton}>
                Clear All
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
