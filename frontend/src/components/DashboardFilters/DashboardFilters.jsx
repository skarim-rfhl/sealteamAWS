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
    preset: "yesterday"  // Default to yesterday instead of "all"
  });

  // Month picker state
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [selectedMonths, setSelectedMonths] = useState([]);
  const monthPickerRef = React.useRef(null);

  // Day picker state (for Yesterday dropdown)
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [selectedDay, setSelectedDay] = useState('');
  const dayPickerRef = React.useRef(null);

  // Quarter picker state
  const [showQuarterPicker, setShowQuarterPicker] = useState(false);
  const [selectedQuarters, setSelectedQuarters] = useState([]);
  const quarterPickerRef = React.useRef(null);

  // Fiscal year picker state
  const [showFiscalYearPicker, setShowFiscalYearPicker] = useState(false);
  const [selectedFiscalYears, setSelectedFiscalYears] = useState([]);
  const fiscalYearPickerRef = React.useRef(null);

  // Generate last 24 months
  const monthOptions = useMemo(() => {
    const months = [];
    const now = new Date();
    
    for (let i = 0; i < 24; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const isCurrent = i === 0;
      
      months.push({
        value,
        label: monthYear, // Remove "(Current)" text
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        isCurrent
      });
    }
    
    return months;
  }, []);

  // Generate last 14 days
  const dayOptions = useMemo(() => {
    const days = [];
    const now = new Date();
    
    for (let i = 1; i <= 14; i++) {  // Start from 1 (yesterday) to 14 days ago
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      const dateStr = date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
      const value = date.toISOString().split('T')[0]; // YYYY-MM-DD format
      const isYesterday = i === 1;
      
      days.push({
        value,
        label: dateStr,
        date: date,
        isYesterday
      });
    }
    
    return days;
  }, []);

  // Generate last 8 quarters
  const quarterOptions = useMemo(() => {
    const quarters = [];
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentQuarter = Math.floor(now.getMonth() / 3) + 1; // Q1-Q4
    
    for (let i = 0; i < 8; i++) {
      // Calculate quarter and year going backwards
      let q = currentQuarter - i;
      let year = currentYear;
      
      while (q <= 0) {
        q += 4;
        year -= 1;
      }
      
      const quarterLabel = `Q${q} ${year}`;
      const value = `${year}-Q${q}`;
      const isCurrent = i === 0;
      
      quarters.push({
        value,
        label: quarterLabel, // Remove "(Current)" text
        year,
        quarter: q,
        isCurrent
      });
    }
    
    return quarters;
  }, []);

  // Generate last 5 fiscal years
  const fiscalYearOptions = useMemo(() => {
    const fiscalYears = [];
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Fiscal year starts April 1 (month 3)
    // If we're in Jan-Mar (0-2), we're in fiscal year that started last calendar year
    const currentFiscalYearStart = currentMonth >= 3 ? currentYear : currentYear - 1;
    
    for (let i = 0; i < 5; i++) {
      const fyStart = currentFiscalYearStart - i;
      const fyEnd = fyStart + 1;
      const fiscalYearLabel = `FY ${fyStart}-${fyEnd}`;
      const value = `FY${fyStart}`;
      const isCurrent = i === 0;
      
      fiscalYears.push({
        value,
        label: fiscalYearLabel, // Remove "(Current)" text
        startYear: fyStart,
        endYear: fyEnd,
        isCurrent
      });
    }
    
    return fiscalYears;
  }, []);

  // Close month picker on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (monthPickerRef.current && !monthPickerRef.current.contains(event.target)) {
        setShowMonthPicker(false);
      }
    };
    
    if (showMonthPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMonthPicker]);

  // Close day picker on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dayPickerRef.current && !dayPickerRef.current.contains(event.target)) {
        setShowDayPicker(false);
      }
    };
    
    if (showDayPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showDayPicker]);

  // Close quarter picker on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (quarterPickerRef.current && !quarterPickerRef.current.contains(event.target)) {
        setShowQuarterPicker(false);
      }
    };
    
    if (showQuarterPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showQuarterPicker]);

  // Close fiscal year picker on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (fiscalYearPickerRef.current && !fiscalYearPickerRef.current.contains(event.target)) {
        setShowFiscalYearPicker(false);
      }
    };
    
    if (showFiscalYearPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showFiscalYearPicker]);

  // Calculate date range display text
  const getDateRangeDisplay = () => {
    const { preset } = effectiveDateRange;
    
    if (preset === 'all') return 'All Time';
    if (preset === 'today') return `Today (${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })})`;
    if (preset === 'yesterday' && !selectedDay) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      return `Yesterday (${yesterday.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })})`;
    }
    
    if (preset === 'customDay' && selectedDay) {
      const dayOption = dayOptions.find(d => d.value === selectedDay);
      return dayOption ? dayOption.label : 'Selected Day';
    }
    
    if (preset === 'customMonths' && selectedMonths.length > 0) {
      if (selectedMonths.length === 1) {
        const [year, month] = selectedMonths[0].split('-');
        const date = new Date(parseInt(year), parseInt(month) - 1, 1);
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      }
      return `${selectedMonths.length} Months Selected`;
    }
    
    if (preset === 'customQuarters' && selectedQuarters.length > 0) {
      if (selectedQuarters.length === 1) {
        return selectedQuarters[0].replace('-', ' ');
      }
      return `${selectedQuarters.length} Quarters Selected`;
    }
    
    if (preset === 'customFiscalYears' && selectedFiscalYears.length > 0) {
      if (selectedFiscalYears.length === 1) {
        const fyValue = selectedFiscalYears[0];
        const startYear = parseInt(fyValue.replace('FY', ''));
        return `FY ${startYear}-${startYear + 1}`;
      }
      return `${selectedFiscalYears.length} Fiscal Years Selected`;
    }
    
    if (preset === 'custom' && effectiveDateRange.startDate && effectiveDateRange.endDate) {
      const start = new Date(effectiveDateRange.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const end = new Date(effectiveDateRange.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      return `${start} - ${end}`;
    }
    
    return 'Select Date Range';
  };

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
  const handleFiltersChange = (newFiltersOrUpdater) => {
    // Handle both direct object and updater function patterns
    let newFilters;
    if (typeof newFiltersOrUpdater === 'function') {
      newFilters = newFiltersOrUpdater(effectiveFilters);
      setEffectiveFilters(newFilters);
    } else {
      newFilters = newFiltersOrUpdater;
      setEffectiveFilters(newFilters);
    }
    
    if (onFiltersChange) {
      onFiltersChange(newFilters);
    }
  };

  // Handle date range changes with callback
  const handleDateRangeChange = (newDateRangeOrUpdater) => {
    // Handle both direct object and updater function patterns
    let newDateRange;
    if (typeof newDateRangeOrUpdater === 'function') {
      newDateRange = newDateRangeOrUpdater(effectiveDateRange);
      setEffectiveDateRange(newDateRange);
    } else {
      newDateRange = newDateRangeOrUpdater;
      setEffectiveDateRange(newDateRange);
    }
    
    if (onDateRangeChange) {
      onDateRangeChange(newDateRange);
    }
  };
  return (
    <div className="space-y-4">
      {/* Date Filter Section - Single Row Layout */}
          <div style={{ marginBottom: '1rem' }}>
            {enableDateFilters && (
            <div className="flex items-center justify-between gap-4">
              {/* Left: Date Filter Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  // Clear all selections
                  setSelectedMonths([]);
                  setSelectedQuarters([]);
                  setSelectedFiscalYears([]);
                  handleDateRangeChange((prev) => ({ ...prev, preset: "all" }));
                }}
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
                onClick={() => {
                  // Clear all selections
                  setSelectedMonths([]);
                  setSelectedQuarters([]);
                  setSelectedFiscalYears([]);
                  handleDateRangeChange((prev) => ({ ...prev, preset: "today" }));
                }}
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
              
              {/* Yesterday - Split Button with Dropdown for Last 14 Days */}
              <div className="relative inline-flex" ref={dayPickerRef}>
                <button
                  onClick={() => {
                    // Quick filter: Yesterday only
                    setSelectedDay('');
                    setSelectedMonths([]);
                    setSelectedQuarters([]);
                    setSelectedFiscalYears([]);
                    handleDateRangeChange((prev) => ({ ...prev, preset: "yesterday" }));
                    setShowDayPicker(false);
                  }}
                  className={`px-4 py-2.5 text-sm font-medium rounded-l-lg transition-all duration-200 ${
                    effectiveDateRange.preset === "yesterday" && !selectedDay
                      ? "text-white shadow-md"
                      : selectedDay
                      ? "text-white shadow-md"
                      : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                  }`}
                  style={(effectiveDateRange.preset === "yesterday" && !selectedDay) || selectedDay ? 
                    applyTheme.primarySolid().style : {}}
                >
                  {selectedDay ? dayOptions.find(d => d.value === selectedDay)?.label.split(',')[0] || 'Yesterday' : 'Yesterday'}
              </button>
              <button
                  onClick={() => setShowDayPicker(!showDayPicker)}
                  className={`px-2 py-2.5 text-sm font-medium rounded-r-lg border-l transition-all duration-200 ${
                    (effectiveDateRange.preset === "yesterday" && !selectedDay) || selectedDay
                      ? "text-white shadow-md"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                  style={(effectiveDateRange.preset === "yesterday" && !selectedDay) || selectedDay ? 
                  applyTheme.primarySolid().style : {}}
              >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {showDayPicker && (
                  <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
                    <div className="p-4">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-semibold text-gray-900">Select Day</span>
                        {selectedDay && (
                          <button
                            onClick={() => {
                              setSelectedDay('');
                              handleDateRangeChange((prev) => ({ 
                                ...prev, 
                                preset: "yesterday"
                              }));
                            }}
                            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="space-y-2">
                        {dayOptions.map((day) => (
                          <button
                            key={day.value}
                            onClick={() => {
                              setSelectedDay(day.value);
                              setSelectedMonths([]);
                              setSelectedQuarters([]);
                              setSelectedFiscalYears([]);
                              handleDateRangeChange((prev) => ({ 
                                ...prev, 
                                preset: "customDay",
                                startDate: day.value,
                                endDate: day.value
                              }));
                              setShowDayPicker(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded transition-colors ${
                              selectedDay === day.value
                                ? 'bg-blue-50 text-blue-700 font-medium'
                                : 'hover:bg-gray-50 text-gray-700'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm">{day.label}</span>
                              {day.isYesterday && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                Yesterday
                                </span>
                              )}
                            </div>
              </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* This Month - Split Button with Dropdown */}
              <div className="relative inline-flex" ref={monthPickerRef}>
              <button
                  onClick={() => {
                    // Quick filter: Auto-select current month only (reuse same logic as dropdown)
                    const currentMonthValue = monthOptions[0].value; // First item is current month
                    // Clear other selections
                    setSelectedQuarters([]);
                    setSelectedFiscalYears([]);
                    setSelectedMonths([currentMonthValue]);
                    handleDateRangeChange((prev) => ({ 
                      ...prev, 
                      preset: "customMonths",
                      selectedMonths: [currentMonthValue]
                    }));
                    setShowMonthPicker(false);
                  }}
                  className={`px-4 py-2.5 text-sm font-medium rounded-l-lg transition-all duration-200 ${
                    selectedMonths.length === 1 && monthOptions[0] && selectedMonths[0] === monthOptions[0].value
                      ? "text-white shadow-md"
                      : selectedMonths.length > 0
                      ? "text-white shadow-md"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                  style={selectedMonths.length > 0 ? 
                  applyTheme.primarySolid().style : {}}
              >
                  {selectedMonths.length > 1 ? `Months (${selectedMonths.length})` : selectedMonths.length === 1 ? 'This Month' : 'This Month'}
              </button>
              <button
                  onClick={() => setShowMonthPicker(!showMonthPicker)}
                  className={`px-2 py-2.5 text-sm font-medium rounded-r-lg border-l transition-all duration-200 ${
                    selectedMonths.length > 0
                      ? "text-white shadow-md"
                      : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                  }`}
                  style={selectedMonths.length > 0 ? 
                    applyTheme.primarySolid().style : {}}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {/* Month Picker Dropdown */}
                {showMonthPicker && (
                  <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
                    <div className="p-4">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-semibold text-gray-900">Select Months</span>
                        {selectedMonths.length > 0 && (
                          <button
                            onClick={() => {
                              setSelectedMonths([]);
                              handleDateRangeChange((prev) => ({ 
                                ...prev, 
                                preset: "all",
                                selectedMonths: []
                              }));
                            }}
                            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                      <div className="space-y-2">
                        {monthOptions.map((month) => (
                          <label
                            key={month.value}
                            className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedMonths.includes(month.value)}
                              onChange={(e) => {
                                const newSelected = e.target.checked
                                  ? [...selectedMonths, month.value]
                                  : selectedMonths.filter(m => m !== month.value);
                                
                                // Clear other selections when selecting months
                                if (newSelected.length > 0) {
                                  setSelectedQuarters([]);
                                  setSelectedFiscalYears([]);
                                }
                                
                                setSelectedMonths(newSelected);
                                
                                // Update date range to custom months
                                if (newSelected.length > 0) {
                                  handleDateRangeChange((prev) => ({ 
                                    ...prev, 
                                    preset: "customMonths",
                                    selectedMonths: newSelected
                                  }));
                                } else {
                                  // If all unchecked, reset to "all" (no filter)
                                  handleDateRangeChange((prev) => ({ 
                                    ...prev, 
                                    preset: "all",
                                    selectedMonths: []
                                  }));
                                }
                              }}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="ml-3 text-sm text-gray-700 flex items-center gap-2">
                              {month.label}
                              {month.isCurrent && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                  Now
                                </span>
                              )}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* This Quarter - Split Button with Dropdown */}
              <div className="relative inline-flex" ref={quarterPickerRef}>
                <button
                  onClick={() => {
                    // Quick filter: Auto-select current quarter only
                    const currentQuarterValue = quarterOptions[0].value;
                    // Clear other selections
                    setSelectedMonths([]);
                    setSelectedFiscalYears([]);
                    setSelectedQuarters([currentQuarterValue]);
                    handleDateRangeChange((prev) => ({ 
                      ...prev, 
                      preset: "customQuarters",
                      selectedQuarters: [currentQuarterValue]
                    }));
                    setShowQuarterPicker(false);
                  }}
                  className={`px-4 py-2.5 text-sm font-medium rounded-l-lg transition-all duration-200 ${
                    selectedQuarters.length > 0
                      ? "text-white shadow-md"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                  style={selectedQuarters.length > 0 ? 
                  applyTheme.primarySolid().style : {}}
              >
                  {selectedQuarters.length > 1 ? `Quarters (${selectedQuarters.length})` : 'This Quarter'}
              </button>
              <button
                  onClick={() => setShowQuarterPicker(!showQuarterPicker)}
                  className={`px-2 py-2.5 text-sm font-medium rounded-r-lg border-l transition-all duration-200 ${
                    selectedQuarters.length > 0
                      ? "text-white shadow-md"
                      : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                  }`}
                  style={selectedQuarters.length > 0 ? 
                    applyTheme.primarySolid().style : {}}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {/* Quarter Picker Dropdown */}
                {showQuarterPicker && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
                    <div className="p-4">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-semibold text-gray-900">Select Quarters</span>
                        {selectedQuarters.length > 0 && (
                          <button
                            onClick={() => {
                              setSelectedQuarters([]);
                              handleDateRangeChange((prev) => ({ 
                                ...prev, 
                                preset: "all",
                                selectedQuarters: []
                              }));
                            }}
                            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                      <div className="space-y-2">
                        {quarterOptions.map((quarter) => (
                          <label
                            key={quarter.value}
                            className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedQuarters.includes(quarter.value)}
                              onChange={(e) => {
                                const newSelected = e.target.checked
                                  ? [...selectedQuarters, quarter.value]
                                  : selectedQuarters.filter(q => q !== quarter.value);
                                
                                // Clear other selections when selecting quarters
                                if (newSelected.length > 0) {
                                  setSelectedMonths([]);
                                  setSelectedFiscalYears([]);
                                }
                                
                                setSelectedQuarters(newSelected);
                                
                                if (newSelected.length > 0) {
                                  handleDateRangeChange((prev) => ({ 
                                    ...prev, 
                                    preset: "customQuarters",
                                    selectedQuarters: newSelected
                                  }));
                                } else {
                  handleDateRangeChange((prev) => ({
                    ...prev,
                                    preset: "all",
                                    selectedQuarters: []
                                  }));
                                }
                              }}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="ml-3 text-sm text-gray-700 flex items-center gap-2">
                              {quarter.label}
                              {quarter.isCurrent && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                  Now
                                </span>
                              )}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* This Fiscal Year - Split Button with Dropdown */}
              <div className="relative inline-flex" ref={fiscalYearPickerRef}>
                <button
                  onClick={() => {
                    // Quick filter: Auto-select current fiscal year only
                    const currentFYValue = fiscalYearOptions[0].value;
                    // Clear other selections
                    setSelectedMonths([]);
                    setSelectedQuarters([]);
                    setSelectedFiscalYears([currentFYValue]);
                    handleDateRangeChange((prev) => ({ 
                      ...prev, 
                      preset: "customFiscalYears",
                      selectedFiscalYears: [currentFYValue]
                    }));
                    setShowFiscalYearPicker(false);
                  }}
                  className={`px-4 py-2.5 text-sm font-medium rounded-l-lg transition-all duration-200 ${
                    selectedFiscalYears.length > 0
                      ? "text-white shadow-md"
                      : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                  }`}
                  style={selectedFiscalYears.length > 0 ? 
                    applyTheme.primarySolid().style : {}}
                >
                  {selectedFiscalYears.length > 1 ? `Fiscal Years (${selectedFiscalYears.length})` : 'This Fiscal Year'}
                </button>
                <button
                  onClick={() => setShowFiscalYearPicker(!showFiscalYearPicker)}
                  className={`px-2 py-2.5 text-sm font-medium rounded-r-lg border-l transition-all duration-200 ${
                    selectedFiscalYears.length > 0
                      ? "text-white shadow-md"
                    : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                }`}
                  style={selectedFiscalYears.length > 0 ? 
                  applyTheme.primarySolid().style : {}}
              >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {/* Fiscal Year Picker Dropdown */}
                {showFiscalYearPicker && (
                  <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
                    <div className="p-4">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-semibold text-gray-900">Select Fiscal Years</span>
                        {selectedFiscalYears.length > 0 && (
                          <button
                            onClick={() => {
                              setSelectedFiscalYears([]);
                              handleDateRangeChange((prev) => ({ 
                                ...prev, 
                                preset: "all",
                                selectedFiscalYears: []
                              }));
                            }}
                            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                          >
                            Clear All
              </button>
                        )}
                      </div>
                      <div className="space-y-2">
                        {fiscalYearOptions.map((fy) => (
                          <label
                            key={fy.value}
                            className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedFiscalYears.includes(fy.value)}
                              onChange={(e) => {
                                const newSelected = e.target.checked
                                  ? [...selectedFiscalYears, fy.value]
                                  : selectedFiscalYears.filter(f => f !== fy.value);
                                
                                // Clear other selections when selecting fiscal years
                                if (newSelected.length > 0) {
                                  setSelectedMonths([]);
                                  setSelectedQuarters([]);
                                }
                                
                                setSelectedFiscalYears(newSelected);
                                
                                if (newSelected.length > 0) {
                                  handleDateRangeChange((prev) => ({ 
                                    ...prev, 
                                    preset: "customFiscalYears",
                                    selectedFiscalYears: newSelected
                                  }));
                                } else {
                                  handleDateRangeChange((prev) => ({ 
                                    ...prev, 
                                    preset: "all",
                                    selectedFiscalYears: []
                                  }));
                                }
                              }}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="ml-3 text-sm text-gray-700 flex items-center gap-2">
                              {fy.label}
                              {fy.isCurrent && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                  Now
                                </span>
                              )}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <button
                onClick={() => {
                  // Clear all selections
                  setSelectedMonths([]);
                  setSelectedQuarters([]);
                  setSelectedFiscalYears([]);
                  handleDateRangeChange((prev) => ({ ...prev, preset: "custom" }));
                }}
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
              
              {/* Right: Date Display + Entry Count + Clear All Button */}
              <div className="flex items-center gap-3 whitespace-nowrap">
                {/* Combined Date + Entry Count Display */}
                <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-sm font-semibold text-blue-700">{getDateRangeDisplay()}</span>
                  <span className="text-sm text-gray-400 mx-1">•</span>
                  <span className="text-sm text-gray-600">
                    {filteredCount.toLocaleString()} of {totalCount.toLocaleString()} entries
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    // Clear all selections including date filters
                    setSelectedMonths([]);
                    setSelectedQuarters([]);
                    setSelectedFiscalYears([]);
                    handleFiltersChange({
                      territory: "",
                      region: "",
                      branch: "",
                      function: "",
                      reportFacilityType: "",
                      reportFacilityStatus: "",
                      staffName: ""
                    });
                  }}
                >
                  Clear All Filters
                </Button>
              </div>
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

