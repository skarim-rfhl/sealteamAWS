/**
 * @file InteractiveCharts.jsx - Interactive data visualization page
 * @purpose Provides filterable analytics with the GenericBarChart component
 *
 * @description
 * This page demonstrates the GenericBarChart component with full cross-filtering support.
 * Users can filter data by status, staff, territory, region, branch, function, report type,
 * currency, and date range. The chart supports click interactions for dynamic filtering.
 *
 * @features
 * - **GenericBarChart:** Reusable bar chart component with auto-aggregation
 * - **Cross-Filtering:** Click chart elements to filter all data dynamically
 * - **DashboardFilters:** Comprehensive filter panel with all filter options
 * - **Date Range Filters:** All Time, Today, This Month, This Quarter, This Fiscal Year, Custom Range
 * - **Live Data Refresh:** Manual refresh button to reload latest data from Dataverse
 * - **Responsive Design:** Charts adapt to screen size
 *
 * @state
 * - dateRange: { startDate, endDate, preset } - Date range filter configuration
 * - selectedStatus: string[] - Active status filters
 * - selectedStaff: string[] - Active staff name filters
 * - selectedTerritories: string[] - Active territory filters
 * - selectedRegions: string[] - Active region filters
 * - selectedBranches: string[] - Active branch filters
 * - selectedFunctions: string[] - Active function filters
 * - selectedReportTypes: string[] - Active report type filters
 * - selectedCurrency: string[] - Active currency filters
 * - viewMode: 'all' | 'staff' - View all entries or current user's entries
 *
 * @dependencies
 * - GenericBarChart: Reusable chart component with auto-aggregation
 * - DashboardFilters: Filter panel component
 * - formatSmartAmount: Currency formatting utility
 */

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useAppContext } from "../hooks/useAppContext.js";
import { formatSmartAmount } from "../utils/formatters.js";
import { getEffectiveWorkingMinutes } from "../utils/workingMinutesHelpers.js";
import { filterEntriesByDatePreset } from "../utils/dateFiltering.js";
import {
  PageWrapper,
  Button,
  GenericBarChart,
  DashboardFilters,
} from "../components/index.js";
import config from "../../configs/index.js";

// ============================================================================
// COMPONENT DEFINITION
// ============================================================================

const SimpleChartsPage = () => {
  const { 
    staffEntries = [], 
    setStaffEntries,
    addNotification, 
    centralizedDataManager, 
    currentUser,
    // Choice field options for filters
    territoryChoices,
    regionChoices,
    branchChoices,
    functionChoices,
    reportFacilityTypeChoices,
    reportFacilityStatusChoices: statusChoices
  } = useAppContext();
  
  // Refresh state
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Refresh function - data only, no full page reload
  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      
      // Force refresh the centralized data manager
      await centralizedDataManager.forceRefresh();
      
      // Update React state with fresh data from cache
      const freshEntries = await centralizedDataManager.getStaffEntries();
      setStaffEntries(freshEntries);
      
      addNotification('Data refreshed successfully', 'success');
    } catch (error) {
      console.error('Error refreshing data:', error);
      addNotification('Error refreshing data', 'error');
    } finally {
      setIsRefreshing(false);
    }
  };
  // Filter state
  const [selectedStatus, setSelectedStatus] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [selectedTerritories, setSelectedTerritories] = useState([]);
  const [selectedRegions, setSelectedRegions] = useState([]);
  const [selectedBranches, setSelectedBranches] = useState([]);
  const [selectedFunctions, setSelectedFunctions] = useState([]);
  const [selectedReportTypes, setSelectedReportTypes] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [selectedPipelineStage, setSelectedPipelineStage] = useState(null);
  const [selectedCurrency, setSelectedCurrency] = useState([]);

  // Chart-specific state
  const [chartStackMode, setChartStackMode] = useState(false); // false = grouped, true = stacked
  const [convertToTTD, setConvertToTTD] = useState(false);     // For currency chart
  const [convertLoanFundingToTTD, setConvertLoanFundingToTTD] = useState(true); // For loan funding chart (default ON)

  // View Mode State ('all' or 'staff')
  const [viewMode, setViewMode] = useState('all');

  // Date Range Filter State (copied from CleanDashboard)
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
    preset: "yesterday", // Default to yesterday to match DashboardFilters default
  });

  // Filter options state
  const [filterOptions, setFilterOptions] = useState({
    territory: [],
    region: [],
    branch: [],
    function: [],
    reportFacilityType: [],
    reportFacilityStatus: [],
    staffName: []
  });

  // Populate filter options from context (same as Dashboard)
  useEffect(() => {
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
    
    setFilterOptions({
      territory: formatChoices(territoryChoices),
      region: formatChoices(regionChoices),
      branch: formatChoices(branchChoices),
      function: formatChoices(functionChoices),
      reportFacilityType: formatChoices(reportFacilityTypeChoices),
      reportFacilityStatus: formatChoices(statusChoices),
      staffName: staffOptions
    });
  }, [territoryChoices, regionChoices, branchChoices, functionChoices, reportFacilityTypeChoices, statusChoices, staffEntries]);

  

  
  // Get data using the same pattern as CleanDashboard
  const data = useMemo(() => {
    // Use context data (same as Dashboard)
    if (staffEntries && Array.isArray(staffEntries) && staffEntries.length > 0) {
      console.log(`[SUCCESS] InteractiveCharts using ${staffEntries.length} context entries (same as Dashboard)`);
      console.log('[DEBUG] InteractiveCharts Data Update Check:', {
        staffEntriesLength: staffEntries.length,
        timestamp: new Date().toISOString(),
        sampleEntry: staffEntries[0] ? {
          id: staffEntries[0].id,
          staffName: staffEntries[0].staffName,
          date: staffEntries[0].date,
          status: staffEntries[0].reportFacilityStatus
        } : null
      });
      
      // Process data the same way as Dashboard for consistency
      const processedEntries = staffEntries.map(entry => ({
        ...entry,
        // Ensure numeric fields are numbers for calculations (use interrupt-adjusted time if available)
        officerWorkingMinutes: getEffectiveWorkingMinutes(entry),
        workingMinutes: parseFloat(entry.workingMinutes) || 0,
        totalTime: parseFloat(entry.totalTime) || 0,
      }));
      
      return processedEntries;
    }
    
    console.log('⏳ InteractiveCharts: No data available yet');
    return [];
  }, [staffEntries]);


  // Process and filter data
  const filteredData = useMemo(() => {
    let filtered = [...data];
    
    // Apply view mode filter (staff vs all)
    if (viewMode === 'staff' && currentUser) {
      filtered = filtered.filter(entry => 
        entry.staffName === currentUser.fullName || 
        entry.staffName === currentUser.name ||
        entry.staffId === currentUser.id ||
        (entry.staff && entry.staff.id === currentUser.id)
      );
    }
    
    // Apply date range filter using centralized utility (uses config default)
    filtered = filterEntriesByDatePreset(
      filtered,
      dateRange.preset,
      null, // Uses config.dateFiltering.defaultDateField
      {
        startDate: dateRange.startDate ? new Date(dateRange.startDate) : null,
        endDate: dateRange.endDate ? new Date(dateRange.endDate) : null
      },
      { debug: false }
    );
    
    // Apply status filter
    if (selectedStatus.length > 0) {
      filtered = filtered.filter(entry => 
        selectedStatus.includes(entry.reportFacilityStatus)
      );
    }
    
    // Apply staff filter
    if (selectedStaff.length > 0) {
      filtered = filtered.filter(entry => 
        selectedStaff.includes(entry.staffName)
      );
    }
    
    // Apply territory filter
    if (selectedTerritories.length > 0) {
      filtered = filtered.filter(entry => 
        selectedTerritories.includes(entry.territory)
      );
    }
    
    // Apply region filter
    if (selectedRegions.length > 0) {
      filtered = filtered.filter(entry => 
        selectedRegions.includes(entry.region)
      );
    }
    
    // Apply branch filter
    if (selectedBranches.length > 0) {
      filtered = filtered.filter(entry => 
        selectedBranches.includes(entry.branch)
      );
    }
    
    // Apply function filter
    if (selectedFunctions.length > 0) {
      filtered = filtered.filter(entry => 
        selectedFunctions.includes(entry.function)
      );
    }
    
    // Apply report type filter
    if (selectedReportTypes.length > 0) {
      filtered = filtered.filter(entry => 
        selectedReportTypes.includes(entry.reportFacilityType)
      );
    }
    
    // Apply week filter
    if (selectedWeek) {
      filtered = filtered.filter(entry => {
        if (!entry.date) return false;
        const date = new Date(entry.date);
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
        const weekKey = weekStart.toISOString().split('T')[0];
        return weekKey === selectedWeek;
      });
    }
    
    // Apply pipeline stage filter
    if (selectedPipelineStage) {
      filtered = filtered.filter(entry => {
        const status = entry.reportFacilityStatus?.toLowerCase() || '';
        switch (selectedPipelineStage) {
          case 'Applications Received':
            return true; // All entries
          case 'In Progress':
            return status.includes('pending') || status.includes('in progress');
          case 'Completed':
            return status.includes('complete');
          case 'Rejected':
            return status.includes('reject');
          default:
            return true;
        }
      });
    }
    
    // Apply currency filter
    if (selectedCurrency.length > 0) {
      filtered = filtered.filter(entry => 
        selectedCurrency.includes(entry.currencyType)
      );
    }
    
    return filtered;
  }, [data, dateRange, selectedStatus, selectedStaff, selectedTerritories, selectedRegions, selectedBranches, selectedFunctions, selectedReportTypes, selectedWeek, selectedPipelineStage, selectedCurrency, viewMode, currentUser]);

  // Currency conversion data for TTD mode
  const currencyDataForChart = useMemo(() => {
    if (!convertToTTD) {
      return filteredData; // Return original data
    }
    
    // Exchange rates to TTD
    const exchangeRates = {
      'USD': 6.7993,
      'XCG': 1.8,
      'XCD': 2.7,
      'TTD': 1.0  // TTD to TTD
    };
    
    // Convert all entries to TTD
    return filteredData.map(entry => {
      const currency = entry.currencyType || 'TTD';
      const rate = exchangeRates[currency] || 1.0;
      const originalAmount = parseFloat(entry.amount) || 0;
      const convertedAmount = originalAmount * rate;
      
      return {
        ...entry,
        currencyType: 'TTD',
        amount: convertedAmount,
        originalCurrency: currency,
        originalAmount: originalAmount,
        exchangeRate: rate
      };
    });
  }, [filteredData, convertToTTD]);

  // Loan Funding chart data (3-level: Report Type → Currency → Status)
  const loanFundingDataForChart = useMemo(() => {
    // Filter to Loan Funding, Completed & Rejected only
    const loanFundingData = filteredData
      .filter(entry => entry.function === 'Loan Funding')
      .filter(entry => {
        const status = entry.reportFacilityStatus || 'Unknown';
        return status === 'Completed' || status === 'Rejected';
      });

    if (!convertLoanFundingToTTD) {
      // Return original data with "Currency-Status" combination
      return loanFundingData.map(entry => ({
        ...entry,
        currencyStatus: `${entry.currencyType}-${entry.reportFacilityStatus}` // e.g., "TTD-Completed"
      }));
    }

    // Convert to TTD
    const exchangeRates = {
      'USD': 6.7993,
      'XCG': 1.8,
      'XCD': 2.7,
      'TTD': 1.0
    };

    return loanFundingData.map(entry => {
      const currency = entry.currencyType || 'TTD';
      const rate = exchangeRates[currency] || 1.0;
      const originalAmount = parseFloat(entry.amount) || 0;
      const convertedAmount = originalAmount * rate;

      return {
        ...entry,
        currencyType: 'TTD',
        amount: convertedAmount,
        originalCurrency: currency,
        originalAmount: originalAmount,
        exchangeRate: rate,
        currencyStatus: `TTD-${entry.reportFacilityStatus}` // All become "TTD-Completed" or "TTD-Rejected"
      };
    });
  }, [filteredData, convertLoanFundingToTTD]);

  // Calculate key metrics (from CleanDashboard) - using filteredData for real-time updates
  const metrics = useMemo(() => {
    const totalApplications = filteredData.length;
    const completed = filteredData.filter(entry => entry.reportFacilityStatus === "Completed").length;
    const rejected = filteredData.filter(entry => entry.reportFacilityStatus === "Rejected").length;
    const pending = filteredData.filter(entry => 
      entry.reportFacilityStatus === "Pending" || 
      entry.reportFacilityStatus === "In Progress"
    ).length;
    
    // Success Rate: Completed / (Completed + Rejected) - matches Dashboard calculation
    const successRate = (completed + rejected) > 0 ? (completed / (completed + rejected)) * 100 : 0;
    
    // First Pass Yield: First-time submissions completed / Total first-time submissions - matches Dashboard calculation
    const firstTimeSubmissions = filteredData.filter(
      (entry) =>
        entry.firstTimeSubmissionLoan === "1st" ||
        entry.firstTimeSubmissionLoan === "1" ||
        entry.firstTimeSubmissionLoan?.toLowerCase().includes("1st")
    );
    const firstPassCompleted = firstTimeSubmissions.filter(
      (entry) => entry.reportFacilityStatus === "Completed"
    );
    const firstPassYield = firstTimeSubmissions.length > 0 ? (firstPassCompleted.length / firstTimeSubmissions.length) * 100 : 0;
    
    // Calculate total amount
    const totalAmount = filteredData.reduce((sum, entry) => {
      const amount = parseFloat(entry.amount) || 0;
      return sum + amount;
    }, 0);
    
    // Calculate average processing time
    const completedWithTime = filteredData.filter(entry => 
      entry.reportFacilityStatus === "Completed" && entry.officerWorkingMinutes
    );
    const avgProcessingTime = completedWithTime.length > 0 
      ? completedWithTime.reduce((sum, entry) => sum + parseFloat(entry.officerWorkingMinutes || 0), 0) / completedWithTime.length 
      : 0;

    // Calculate currency breakdown (same as Dashboard)
    const currencyBreakdown = filteredData.reduce((acc, entry) => {
      const currency = entry.currencyType || 'Unknown';
      const amount = parseFloat(entry.amount) || 0;
      
      if (!acc[currency]) {
        acc[currency] = { total: 0, count: 0, entries: [] };
      }
      
      acc[currency].total += amount;
      acc[currency].count += 1;
      acc[currency].entries.push(entry);
      
      return acc;
    }, {});
    
    // Convert to array for easier processing
    const currencyMetrics = Object.entries(currencyBreakdown).map(([currency, data]) => ({
      currencyType: currency,
      totalAmount: parseFloat(data.total.toFixed(2)),
      entryCount: data.count,
      entries: data.entries
    })).sort((a, b) => b.totalAmount - a.totalAmount); // Sort by total amount descending

    return {
      totalApplications,
      completed,
      rejected,
      pending,
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      successRate: parseFloat(successRate.toFixed(1)),
      firstPassYield: parseFloat(firstPassYield.toFixed(1)),
      avgProcessingTime: parseFloat((avgProcessingTime / 60).toFixed(1)), // Convert to hours
      currencyMetrics: currencyMetrics
    };
  }, [filteredData]);

  // Clear filters
  const clearFilters = useCallback(() => {
    setSelectedStatus([]);
    setSelectedStaff([]);
    setSelectedTerritories([]);
    setSelectedWeek(null);
    setSelectedPipelineStage(null);
    setDateRange({
      startDate: "",
      endDate: "",
      preset: "all"
    });
  }, []);

  // Click handlers
  const handleCurrencyClick = useCallback((params) => {
    if (params?.name) {
      const clickedCurrency = params.name;
      setSelectedCurrency(prev => 
        prev.includes(clickedCurrency)
          ? prev.filter(c => c !== clickedCurrency)
          : [...prev, clickedCurrency]
      );
      }
  }, []);

  const handleReportTypeClick = useCallback((params) => {
    if (params?.name) {
      const clickedReportType = params.name;
      setSelectedReportTypes(prev => 
        prev.includes(clickedReportType)
          ? prev.filter(rt => rt !== clickedReportType)
          : [...prev, clickedReportType]
      );
    }
  }, []);

  return (
    <PageWrapper
      title="Interactive Charts"
      subtitle={`Interactive data visualization and analytics from ${data.length.toLocaleString()} staff entries`}
            icon={
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            }
      badge={
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span>Live Data: <strong>Ready</strong></span>
        </div>
      }
      actions={
        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setViewMode('staff')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'staff'
                  ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Staff
            </button>
            <button
              onClick={() => setViewMode('all')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'all'
                  ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              All
            </button>
          </div>
          
          {/* Refresh Button */}
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            loading={isRefreshing}
            icon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            }
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      }
      maxWidth={false}
      contentPadding={false}
    >
      
      {/* Date Range Filter Controls - Using DashboardFilters Component - STICKY */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm transition-shadow duration-200">
        <div className="px-6 lg:px-8 py-6">
          {/* Filter Panel Component - NEW SIMPLIFIED MODE */}
          <DashboardFilters
            onFiltersChange={(filters) => {
              // Simple callback - no complex mapping needed!
              console.log('🎯 InteractiveCharts: Filters changed', filters);
              // The component handles all the state internally
              // We just need to update our local state to match
              setSelectedTerritories(Array.isArray(filters.territory) ? filters.territory : (filters.territory ? [filters.territory] : []));
              setSelectedRegions(Array.isArray(filters.region) ? filters.region : (filters.region ? [filters.region] : []));
              setSelectedBranches(Array.isArray(filters.branch) ? filters.branch : (filters.branch ? [filters.branch] : []));
              setSelectedFunctions(Array.isArray(filters.function) ? filters.function : (filters.function ? [filters.function] : []));
              setSelectedReportTypes(Array.isArray(filters.reportFacilityType) ? filters.reportFacilityType : (filters.reportFacilityType ? [filters.reportFacilityType] : []));
              setSelectedStatus(Array.isArray(filters.reportFacilityStatus) ? filters.reportFacilityStatus : (filters.reportFacilityStatus ? [filters.reportFacilityStatus] : []));
              setSelectedStaff(Array.isArray(filters.staffName) ? filters.staffName : (filters.staffName ? [filters.staffName] : []));
            }}
            onDateRangeChange={(dateRange) => {
              console.log('🎯 InteractiveCharts: Date range changed', dateRange);
              setDateRange(dateRange);
            }}
            filteredCount={filteredData.length}
            totalCount={data.length}
          />
        </div>
      </div>



      {/* Charts Grid - Full Width */}
      {data.length === 0 ? (
        <div className="px-6 lg:px-8 py-16 text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <h3 className="mt-4 text-lg font-medium text-gray-900">Loading data...</h3>
          <p className="mt-2 text-sm text-gray-500">
            Please wait while we fetch your analytics data from Dataverse.
          </p>
        </div>
      ) : (
        <div className="px-6 lg:px-8 py-8">
              {/* Staff Performance Overview - Full Width */}
          {/* Currency Amount Chart */}
               <div className="mb-8">
            <GenericBarChart
              data={currencyDataForChart}
              xField="currencyType"
              yField="amount"
              groupBy="reportFacilityStatus"
              aggregation="sum"
              selectedItems={selectedCurrency}
              onItemClick={handleCurrencyClick}
              title={convertToTTD ? "Total Amount Converted to TTD (by Status)" : "Total Amount by Currency (by Status)"}
              yAxisLabel="Amount ($)"
              colors={{
                'Completed': config.colors.success,        // Green for completed
                'Pending': config.colors.warning,          // Orange for pending
                'In Progress': config.colors.info,         // Blue for in progress
                'Rejected': config.colors.error,           // Red for rejected
                'Unknown': config.colors.neutral           // Gray for unknown
              }}
              showBorder={true}
              showLabels={true}
              sortBy="value"
              sortOrder="desc"
              stack={chartStackMode}
              onStackToggle={() => setChartStackMode(!chartStackMode)}
              showStackToggle={true}
              headerActions={
                <button
                  onClick={() => setConvertToTTD(!convertToTTD)}
                  className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md border-2 transition-all"
                  style={{
                    backgroundColor: convertToTTD ? '#10B981' : '#ffffff',
                    color: convertToTTD ? '#ffffff' : '#10B981',
                    borderColor: '#10B981',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
                  {convertToTTD ? 'Original' : 'Convert TTD'}
                </button>
              }
                style={{ height: '400px' }}
              />
          </div>

          {/* Loan Funding Report Types Chart */}
          <div className="mb-8">
            <GenericBarChart
              data={loanFundingDataForChart}
              xField="reportFacilityType"    // X-axis: Report Types
              yField="amount"
              groupBy="currencyStatus"        // Group by "Currency-Status" combo (e.g., "TTD-Completed", "USD-Rejected")
              aggregation="sum"
              selectedItems={selectedReportTypes}
              onItemClick={handleReportTypeClick}
              title={convertLoanFundingToTTD 
                ? "Loan Funding: Completed vs Rejected (All in TTD)" 
                : "Loan Funding: Completed vs Rejected by Currency"}
              yAxisLabel="Amount ($)"
              colors={{
                // When converted to TTD (only 2 colors needed)
                'TTD-Completed': config.colors.success,  // Green
                'TTD-Rejected': config.colors.error,     // Red
                // When showing all currencies (8 colors: 4 currencies × 2 statuses)
                'USD-Completed': '#10B981',  // Green shade
                'USD-Rejected': '#DC2626',   // Red shade
                'XCD-Completed': '#059669',  // Darker green
                'XCD-Rejected': '#B91C1C',   // Darker red
                'XCG-Completed': '#34D399',  // Lighter green
                'XCG-Rejected': '#F87171'    // Lighter red
              }}
              showBorder={true}
              showLabels={true}
              sortBy="value"
              sortOrder="desc"
              stack={true}  // Always stacked (Completed on bottom, Rejected on top)
              showStackToggle={false}
              headerActions={
                <button
                  onClick={() => setConvertLoanFundingToTTD(!convertLoanFundingToTTD)}
                  className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md border-2 transition-all"
                  style={{
                    backgroundColor: convertLoanFundingToTTD ? '#10B981' : '#ffffff',
                    color: convertLoanFundingToTTD ? '#ffffff' : '#10B981',
                    borderColor: '#10B981',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                  {convertLoanFundingToTTD ? 'Show All Currencies' : 'Convert to TTD'}
                </button>
              }
                style={{ height: '400px' }}
            />
          </div>

        </div>
      )}
    </PageWrapper>
  );
};

export default SimpleChartsPage;

