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
 * - dateRange {Object} (required): Current date range state
 *   - preset {string}: Selected preset ('all', 'today', 'thisMonth', 'thisQuarter', 'thisFiscalYear', 'custom')
 *   - startDate {string}: Start date for custom range (ISO format)
 *   - endDate {string}: End date for custom range (ISO format)
 * - setDateRange {Function} (required): Function to update date range
 * - filters {Object} (required): Current filter values
 *   - territory {string}: Selected territory
 *   - region {string}: Selected region
 *   - branch {string}: Selected branch
 *   - function {string}: Selected function
 *   - reportFacilityType {string}: Selected report type
 *   - reportFacilityStatus {string}: Selected status
 * - setFilters {Function} (required): Function to update filters
 * - filterOptions {Object} (required): Available options for each filter
 *   - territory {Array}: Array of {value, label} objects
 *   - region {Array}: Array of {value, label} objects
 *   - branch {Array}: Array of {value, label} objects
 *   - function {Array}: Array of {value, label} objects
 *   - reportFacilityType {Array}: Array of {value, label} objects
 *   - reportFacilityStatus {Array}: Array of {value, label} objects
 *
 * @example
 * <DashboardFilters
 *   dateRange={dateRange}
 *   setDateRange={setDateRange}
 *   filters={filters}
 *   setFilters={setFilters}
 *   filterOptions={filterOptions}
 * />
 *
 * @see src/pages/Dashboard.jsx - Where this component is used
 * @see src/components/Button/Button.jsx - Button component
 */

import React from 'react';
import { Button } from '../index.js';
import { applyTheme } from '../../../../theme';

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
  totalCount
}) => {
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
                  onClick={() => setFilters({
                    territory: "",
                    region: "",
                    branch: "",
                    function: "",
                    reportFacilityType: "",
                    reportFacilityStatus: ""
                  })}
                >
                  Clear All Filters
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex gap-2 lg:gap-3">
              <button
                onClick={() =>
                  setDateRange((prev) => ({ ...prev, preset: "all" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  dateRange.preset === "all"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={dateRange.preset === "all" ? 
                  applyTheme.primarySolid().style : {}}
              >
                All Time
              </button>
              <button
                onClick={() =>
                  setDateRange((prev) => ({ ...prev, preset: "today" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  dateRange.preset === "today"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={dateRange.preset === "today" ? 
                  applyTheme.primarySolid().style : {}}
              >
                Today
              </button>
              <button
                onClick={() =>
                  setDateRange((prev) => ({ ...prev, preset: "thisMonth" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  dateRange.preset === "thisMonth"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={dateRange.preset === "thisMonth" ? 
                  applyTheme.primarySolid().style : {}}
              >
                This Month
              </button>
              <button
                onClick={() =>
                  setDateRange((prev) => ({ ...prev, preset: "thisQuarter" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  dateRange.preset === "thisQuarter"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={dateRange.preset === "thisQuarter" ? 
                  applyTheme.primarySolid().style : {}}
              >
                This Quarter
              </button>
              <button
                onClick={() =>
                  setDateRange((prev) => ({
                    ...prev,
                    preset: "thisFiscalYear",
                  }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  dateRange.preset === "thisFiscalYear"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={dateRange.preset === "thisFiscalYear" ? 
                  applyTheme.primarySolid().style : {}}
              >
                This Fiscal Year
              </button>
              <button
                onClick={() =>
                  setDateRange((prev) => ({ ...prev, preset: "custom" }))
                }
                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  dateRange.preset === "custom"
                    ? "text-white shadow-md transform scale-105"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                style={dateRange.preset === "custom" ? 
                  applyTheme.primarySolid().style : {}}
              >
                Custom Range
              </button>
            </div>
          </div>

          {/* Custom Date Range Inputs */}
          {dateRange.preset === "custom" && (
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
                      value={dateRange.startDate || ""}
                      onChange={(e) =>
                        setDateRange((prev) => ({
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
                      value={dateRange.endDate || ""}
                      onChange={(e) =>
                        setDateRange((prev) => ({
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

          {/* Additional Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-6">
            {/* Territory Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Territory
              </label>
              <select
                value={filters.territory}
                onChange={(e) => setFilters(prev => ({ ...prev, territory: e.target.value }))}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Territories</option>
                {filterOptions.territory.map(option => (
                  <option key={option.value} value={option.label}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Region Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Region
              </label>
              <select
                value={filters.region}
                onChange={(e) => setFilters(prev => ({ ...prev, region: e.target.value }))}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Regions</option>
                {filterOptions.region.map(option => (
                  <option key={option.value} value={option.label}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Branch Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Branch
              </label>
              <select
                value={filters.branch}
                onChange={(e) => setFilters(prev => ({ ...prev, branch: e.target.value }))}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Branches</option>
                {filterOptions.branch.map(option => (
                  <option key={option.value} value={option.label}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Function Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Function
              </label>
              <select
                value={filters.function}
                onChange={(e) => setFilters(prev => ({ ...prev, function: e.target.value }))}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Functions</option>
                {filterOptions.function.map(option => (
                  <option key={option.value} value={option.label}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Report Facility Type Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Report Type
              </label>
              <select
                value={filters.reportFacilityType}
                onChange={(e) => setFilters(prev => ({ ...prev, reportFacilityType: e.target.value }))}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Report Types</option>
                {filterOptions.reportFacilityType.map(option => (
                  <option key={option.value} value={option.label}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Report Facility Status Filter */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filters.reportFacilityStatus}
                onChange={(e) => setFilters(prev => ({ ...prev, reportFacilityStatus: e.target.value }))}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Statuses</option>
                {filterOptions.reportFacilityStatus.map(option => (
                  <option key={option.value} value={option.label}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

    </div>
  );
};

export default DashboardFilters;

