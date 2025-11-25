/**
 * @file DashboardFilters.jsx - Comprehensive filter panel for dashboard analytics
 * @purpose Provide multi-dimensional filtering interface for dashboard metrics
 *
 * @description
 * This component provides a rich filtering UI for the Dashboard, including:
 * - Time period presets (All Time, Today, This Month, This Quarter, This Fiscal Year)
 * - Custom date range selection (From/To dates)
 * - Dimension filters (Territory, Region, Branch, Function, Report Type, Status)
 * - Clear all filters functionality
 *
 * All state is managed by the parent (Dashboard.jsx) and passed as props.
 * This allows for a clean separation of concerns and reusability.
 *
 * @component DashboardFilters
 * @dependencies
 * - React
 * - Button (from components)
 * - theme.js (for primary color and styling)
 *
 * @props
 * **LEGACY MODE (for backward compatibility):**
 * - dateRange {Object}: Current date range state (if not provided, uses internal state)
 * - setDateRange {Function}: Function to update date range (if not provided, uses internal state)
 * - filters {Object}: Current filter values (if not provided, uses internal state)
 * - setFilters {Function}: Function to update filters (if not provided, uses internal state)
 * - filterOptions {Object}: Available options for each filter (if not provided, auto-generates from context)
 * - filteredCount {number}: Number of filtered entries for display
 * - totalCount {number}: Total number of entries for display
 * 
 * **NEW SELF-CONTAINED MODE (recommended):**
 * - onFiltersChange {Function}: Callback when filters change (receives new filter object)
 * - onDateRangeChange {Function}: Callback when date range changes (receives new date range object)
 * - enableAllFilters {boolean}: Show all filter dropdowns (default: true)
 * - enableDateFilters {boolean}: Show date filter buttons (default: true)
 * - filteredCount {number}: Number of filtered entries for display
 * - totalCount {number}: Total number of entries for display
 * 
 * **Auto-Generated Data (when using self-contained mode):**
 * - Filter options are automatically generated from AppContext (territoryChoices, regionChoices, etc.)
 * - Staff names are automatically extracted from staffEntries
 * - All choice fields are automatically formatted for MultiSelectDropdown
 *
 * @example
 * // LEGACY MODE (Dashboard.jsx - existing usage)
 * <DashboardFilters
 *   dateRange={dateRange}
 *   setDateRange={setDateRange}
 *   filters={filters}
 *   setFilters={setFilters}
 *   filterOptions={filterOptions}
 *   filteredCount={filteredCount}
 *   totalCount={totalCount}
 * />
 * 
 * @example
 * // NEW SELF-CONTAINED MODE (recommended for new pages)
 * <DashboardFilters
 *   onFiltersChange={(filters) => console.log('Filters changed:', filters)}
 *   onDateRangeChange={(dateRange) => console.log('Date range changed:', dateRange)}
 *   filteredCount={filteredCount}
 *   totalCount={totalCount}
 * />
 * 
 * @example
 * // DATE-ONLY MODE (StaffManagement.jsx)
 * <DashboardFilters
 *   onDateRangeChange={(dateRange) => setFilters(prev => ({ ...prev, ...dateRange }))}
 *   enableAllFilters={false}
 *   filteredCount={filteredCount}
 *   totalCount={totalCount}
 * />
 *
 * @see src/pages/Dashboard.jsx - Where this component is used
 * @see src/components/Button/Button.jsx - Button component
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Button, MultiSelectDropdown } from '../index.js';
import { applyTheme } from '../../theme';
import { useAppContext } from '../../hooks/useAppContext.js';

// ============================================================================
// COMPONENT: DashboardFilters
// ============================================================================

const DashboardFilters = ({ 
  dateRange, 
  setDateRange, 
  filters, 
  setFilters, 
  filterOptions,
  filteredCount,
  totalCount,
  // NEW: Simplified props for self-contained mode
  onFiltersChange,
  onDateRangeChange,
  enableAllFilters = true,
  enableDateFilters = true
}) => {
  // Get context data for self-contained filter options
  const { 
    territoryChoices = [],
    regionChoices = [],
    branchChoices = [],
    functionChoices = [],
    reportFacilityTypeChoices = [],
    statusChoices = [],
    staffEntries = []
  } = useAppContext();

  // Internal filter state (self-contained mode)
  const [internalFilters, setInternalFilters] = useState({
    territory: "",
    region: "",
    branch: "",
    function: "",
    reportFacilityType: "",
    reportFacilityStatus: "",
    staffName: ""
  });

  // Internal date range state (self-contained mode)
  const [internalDateRange, setInternalDateRange] = useState({
    startDate: "",
    endDate: "",
    preset: "all"
  });

  // Auto-generate filter options from context data
  const autoFilterOptions = useMemo(() => {
    // Get unique staff names from entries
    const uniqueStaff = [...new Set(staffEntries.map(e => e.staffName).filter(Boolean))].sort();
    const staffOptions = uniqueStaff.map(name => ({ value: name, label: name }));
    
    // Ensure all choice fields are in { value, label } format for MultiSelectDropdown
    const formatChoices = (choices) => {
      if (!choices || !Array.isArray(choices)) return [];
      return choices.map(choice => {
        if (typeof choice === 'string') {
          return { value: choice, label: choice };
        } else if (choice && typeof choice === 'object') {
          return { value: choice.value || choice.label || choice, label: choice.label || choice.value || choice };
        }
        return { value: String(choice), label: String(choice) };
      });
    };
    
    return {
      territory: formatChoices(territoryChoices),
      region: formatChoices(regionChoices),
      branch: formatChoices(branchChoices),
      function: formatChoices(functionChoices),
      reportFacilityType: formatChoices(reportFacilityTypeChoices),
      reportFacilityStatus: formatChoices(statusChoices),
      staffName: staffOptions
    };
  }, [territoryChoices, regionChoices, branchChoices, functionChoices, reportFacilityTypeChoices, statusChoices, staffEntries]);

  // Use provided filterOptions or auto-generated ones
  const effectiveFilterOptions = filterOptions || autoFilterOptions;

  // Use provided state or internal state
  const effectiveDateRange = dateRange || internalDateRange;
  const setEffectiveDateRange = setDateRange || setInternalDateRange;
  const effectiveFilters = filters || internalFilters;
  const setEffectiveFilters = setFilters || setInternalFilters;

  // Handle filter changes with callback
  const handleFiltersChange = (newFilters) => {
    setEffectiveFilters(newFilters);
    if (onFiltersChange) {
      onFiltersChange(newFilters);
    }
  };

  // Handle date range changes with callback
  const handleDateRangeChange = (newDateRange) => {
    setEffectiveDateRange(newDateRange);
    if (onDateRangeChange) {
      onDateRangeChange(newDateRange);
    }
  };
  return (
    <div className="space-y-4">
      {/* Time Period Presets with Entry Count and Clear Button */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-700">
                Time Period
              </label>
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-500 px-3 py-1.5 rounded-full" 
                     style={{backgroundColor: 'var(--color-primary-light)', border: '1px solid var(--color-primary-border)'}}>
                  Showing {filteredCount.toLocaleString()} of {totalCount.toLocaleString()} entries
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleFiltersChange({
                    territory: "",
                    region: "",
                    branch: "",
                    function: "",
                    reportFacilityType: "",
                    reportFacilityStatus: "",
                    staffName: ""
                  })}
                >
                  Clear All Filters
                </Button>
              </div>
            </div>
            {enableDateFilters && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex gap-2 lg:gap-3">
              <button
                onClick={() =>
                  handleDateRangeChange((prev) => ({ ...prev, preset: "all" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  effectiveDateRange.preset === "all"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={effectiveDateRange.preset === "all" ? 
                  applyTheme.primarySolid().style : {}}
              >
                All Time
              </button>
              <button
                onClick={() =>
                  handleDateRangeChange((prev) => ({ ...prev, preset: "today" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  effectiveDateRange.preset === "today"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={effectiveDateRange.preset === "today" ? 
                  applyTheme.primarySolid().style : {}}
              >
                Today
              </button>
              <button
                onClick={() =>
                  handleDateRangeChange((prev) => ({ ...prev, preset: "yesterday" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  effectiveDateRange.preset === "yesterday"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={effectiveDateRange.preset === "yesterday" ? 
                  applyTheme.primarySolid().style : {}}
              >
                Yesterday
              </button>
              <button
                onClick={() =>
                  handleDateRangeChange((prev) => ({ ...prev, preset: "thisMonth" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  effectiveDateRange.preset === "thisMonth"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={effectiveDateRange.preset === "thisMonth" ? 
                  applyTheme.primarySolid().style : {}}
              >
                This Month
              </button>
              <button
                onClick={() =>
                  handleDateRangeChange((prev) => ({ ...prev, preset: "thisQuarter" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  effectiveDateRange.preset === "thisQuarter"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={effectiveDateRange.preset === "thisQuarter" ? 
                  applyTheme.primarySolid().style : {}}
              >
                This Quarter
              </button>
              <button
                onClick={() =>
                  handleDateRangeChange((prev) => ({
                    ...prev,
                    preset: "thisFiscalYear",
                  }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  effectiveDateRange.preset === "thisFiscalYear"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={effectiveDateRange.preset === "thisFiscalYear" ? 
                  applyTheme.primarySolid().style : {}}
              >
                This Fiscal Year
              </button>
              <button
                onClick={() =>
                  handleDateRangeChange((prev) => ({ ...prev, preset: "custom" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  effectiveDateRange.preset === "custom"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={effectiveDateRange.preset === "custom" ? 
                  applyTheme.primarySolid().style : {}}
              >
                Custom Range
              </button>
            </div>
            )}
          </div>

          {/* Custom Date Range Inputs */}
          {effectiveDateRange.preset === "custom" && (
            <div className="rounded-lg p-4 mt-4"
                 style={{
                   backgroundColor: 'var(--color-primary-bg)', 
                   border: '1px solid var(--color-primary-border)'
                 }}>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <span className="text-sm font-medium" {...applyTheme.primaryText()}>
                  Select Custom Date Range:
                </span>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium min-w-max" {...applyTheme.primaryText()}>
                      From:
                    </label>
                    <input
                      type="date"
                      value={effectiveDateRange.startDate || ""}
                      onChange={(e) =>
                        handleDateRangeChange((prev) => ({
                          ...prev,
                          startDate: e.target.value,
                        }))
                      }
                      className="px-3 py-2 text-sm rounded-md bg-white transition-colors"
                      style={{
                        border: '1px solid var(--color-primary-border-light)',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.border = '2px solid var(--color-primary)'}
                      onBlur={(e) => e.target.style.border = '1px solid var(--color-primary-border-light)'}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium min-w-max" {...applyTheme.primaryText()}>
                      To:
                    </label>
                    <input
                      type="date"
                      value={effectiveDateRange.endDate || ""}
                      onChange={(e) =>
                        handleDateRangeChange((prev) => ({
                          ...prev,
                          endDate: e.target.value,
                        }))
                      }
                      className="px-3 py-2 text-sm rounded-md bg-white transition-colors"
                      style={{
                        border: '1px solid var(--color-primary-border-light)',
                        outline: 'none'
                      }}
                      onFocus={(e) => e.target.style.border = '2px solid var(--color-primary)'}
                      onBlur={(e) => e.target.style.border = '1px solid var(--color-primary-border-light)'}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Additional Filters - Single Row with Checkbox Dropdowns */}
          {enableAllFilters && (
          <div className="grid grid-cols-7 gap-3 mt-6">
            {/* Territory Filter */}
            <MultiSelectDropdown
              label="Territory"
              options={effectiveFilterOptions.territory}
              value={effectiveFilters.territory}
              onChange={(value) => handleFiltersChange(prev => ({ ...prev, territory: value }))}
              placeholder="All Territories"
            />

            {/* Region Filter */}
            <MultiSelectDropdown
              label="Region"
              options={effectiveFilterOptions.region}
              value={effectiveFilters.region}
              onChange={(value) => handleFiltersChange(prev => ({ ...prev, region: value }))}
              placeholder="All Regions"
            />

            {/* Branch Filter */}
            <MultiSelectDropdown
              label="Branch"
              options={effectiveFilterOptions.branch}
              value={effectiveFilters.branch}
              onChange={(value) => handleFiltersChange(prev => ({ ...prev, branch: value }))}
              placeholder="All Branches"
            />

            {/* Function Filter */}
            <MultiSelectDropdown
              label="Function"
              options={effectiveFilterOptions.function}
              value={effectiveFilters.function}
              onChange={(value) => handleFiltersChange(prev => ({ ...prev, function: value }))}
              placeholder="All Functions"
            />

            {/* Report Facility Type Filter */}
            <MultiSelectDropdown
              label="Report Type"
              options={effectiveFilterOptions.reportFacilityType}
              value={effectiveFilters.reportFacilityType}
              onChange={(value) => handleFiltersChange(prev => ({ ...prev, reportFacilityType: value }))}
              placeholder="All Report Types"
            />

            {/* Report Facility Status Filter */}
            <MultiSelectDropdown
              label="Status"
              options={effectiveFilterOptions.reportFacilityStatus}
              value={effectiveFilters.reportFacilityStatus}
              onChange={(value) => handleFiltersChange(prev => ({ ...prev, reportFacilityStatus: value }))}
              placeholder="All Statuses"
            />

            {/* Staff Name Filter (Management Drill-Down) */}
            <MultiSelectDropdown
              label="Staff Member"
              options={effectiveFilterOptions.staffName || []}
              value={effectiveFilters.staffName}
              onChange={(value) => handleFiltersChange(prev => ({ ...prev, staffName: value }))}
              placeholder="All Staff"
            />
          </div>
          )}

    </div>
  );
};

export default DashboardFilters;

