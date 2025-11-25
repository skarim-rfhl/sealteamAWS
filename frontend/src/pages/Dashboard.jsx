/**
 * @file Dashboard.jsx - Main analytics dashboard with KPIs, metrics, and filters
 * @purpose Display real-time performance metrics and data visualizations for loan applications
 * 
 * @description
 * The Dashboard serves as the central hub for viewing key performance indicators (KPIs),
 * operational metrics, and analytics. It provides multiple tiers of metrics:
 * - Tier 1: Executive metrics (volume, flow, quality performance)
 * - Tier 2: Operational metrics (efficiency, process analysis)
 * - Tier 3: Detailed analysis (trends, patterns, deep-dive data)
 * 
 * Features dynamic filtering and interactive metric selection.
 * All metrics are calculated from live Dataverse data and update instantly.
 * 
 * @component Dashboard
 * @dependencies
 * - React (hooks: useState, useEffect, useMemo, useRef)
 * - react-router-dom (useNavigate for navigation)
 * - PageHeader, Button, StatCard (modular UI components)
 * - useAppContext (centralized data and state management)
 * - formatSmartAmount (utility for formatting large numbers)
 * - config (app configuration for branding and settings)
 * 
 * @features
 * - Real-time KPI tracking (applications, completed, rejected, success rate, FPY)
 * - Currency breakdown with smart formatting (K, M, B abbreviations)
 * - Interactive metric selection (click to highlight and filter)
 * - Multi-level filtering (territory, region, branch, function, facility type/status)
 * - Time period filtering (Today, This Week, This Month, This Year, All Time, Custom)
 * - Instant metric updates (no animations for better performance)
 * - Responsive design with mobile support
 * - Theme-aware styling (uses CSS variables)
 * - Config-driven branding (dynamic app name)
 * 
 * @state
 * - activeMetric: Currently selected metric for highlighting
 * - filters: Multi-dimensional filter object for data refinement
 * - timePeriod: Selected time range for metrics calculation
 * - customDateRange: User-defined start/end dates for custom filtering
 * 
 * @see docs/guides/technical/react-patterns.md
 * @see docs/guides/technical/modular-components.md
 * @see src/components/StatCard/StatCard.jsx
 */

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { RFHL_THEME, getPrimaryColor, applyTheme } from "../theme";
import { useAppContext } from "../hooks/useAppContext.js";
import { PageWrapper, Button, StatCard, DashboardFilters, Card } from "../components";
import { formatSmartAmount } from "../utils/formatters.js";
import { filterEntriesByDatePreset } from "../utils/dateFiltering.js";
import config from "../../configs/index.js";

// ============================================================================
// COMPONENT: Dashboard
// ============================================================================

const Dashboard = () => {
  const navigate = useNavigate();

  // Function to handle Max value clicks and search
  const handleMaxValueClick = (refId, type) => {
    if (refId) {
      // Navigate to entries page with search parameter
      navigate(`/entries?search=${refId}`);
    } else {
      console.warn(`No reference ID found for ${type} max value`);
    }
  };
  const { 
    staffEntries = [], 
    setStaffEntries,
    staffData = [],
    setStaffData,
    territoryChoices = [],
    regionChoices = [],
    branchChoices = [],
    functionChoices = [],
    reportFacilityTypeChoices = [],
    statusChoices = [],
    addNotification,
    centralizedDataManager,
    currentUser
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
      const freshStaffData = await centralizedDataManager.getStaffManagementData();
      setStaffEntries(freshEntries);
      setStaffData(freshStaffData);
      
      addNotification('Data refreshed successfully', 'success');
    } catch (error) {
      console.error('Error refreshing data:', error);
      addNotification('Error refreshing data', 'error');
    } finally {
      setIsRefreshing(false);
    }
  };
  
  const [activeMetric, setActiveMetric] = useState("totalApplications");

  // Phase 1: Date Range Filter State
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
    preset: "yesterday", // Default to yesterday to match DashboardFilters default
  });

  // Phase 2: Additional Filter State
  const [filters, setFilters] = useState({
    territory: "",
    region: "",
    branch: "",
    function: "",
    reportFacilityType: "",
    reportFacilityStatus: "",
    staffName: "" // For management drill-down
  });

  // View mode state ('all' or 'staff')
  const [viewMode, setViewMode] = useState('all');

  // Filter options state
  const [filterOptions, setFilterOptions] = useState({
    territory: [],
    region: [],
    branch: [],
    function: [],
    reportFacilityType: [],
    reportFacilityStatus: [],
    staffName: [] // For management drill-down
  });

  // [SUCCESS] SIMPLIFIED: Just use the already-perfect entries from CentralizedDataManager
  const csvEntries = useMemo(() => {
    if (!staffEntries || !Array.isArray(staffEntries)) {
      console.log('[ERROR] No staffEntries available');
      return [];
    }
    
    console.log(`[SUCCESS] Analytics Dashboard using ${staffEntries.length} pre-transformed entries`);
    
    // Helper function to calculate time difference in minutes
    const calculateMinutes = (startTime, endTime) => {
      if (!startTime || !endTime) return 0;
      try {
        const start = new Date(startTime);
        const end = new Date(endTime);
        if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
        const diffMs = end - start;
        return Math.max(0, Math.round(diffMs / (1000 * 60)));
      } catch (error) {
        return 0;
      }
    };
    
    // Convert any numeric fields that might be strings to actual numbers
    // Also calculate supervisor working minutes
    const processedEntries = staffEntries.map(entry => ({
      ...entry,
      // Ensure numeric fields are numbers for calculations
      officerWorkingMinutes: parseFloat(entry.officerWorkingMinutes) || 0,
      workingMinutes: parseFloat(entry.workingMinutes) || 0,
      totalTime: parseFloat(entry.totalTime) || 0,
      // Calculate supervisor working minutes from start/end times
      supervisor1WorkingMinutes: calculateMinutes(entry.supervisor1StartTime, entry.supervisor1EndTime),
      supervisor2WorkingMinutes: calculateMinutes(entry.supervisor2StartTime, entry.supervisor2EndTime),
    }));
    
    // Debug the status values to see what we actually have
    if (processedEntries.length > 0) {
      const statusBreakdown = {};
      const firstTimeBreakdown = {};
      
      processedEntries.forEach(entry => {
        const status = entry.reportFacilityStatus;
        const firstTime = entry.firstTimeSubmissionLoan;
        
        statusBreakdown[status] = (statusBreakdown[status] || 0) + 1;
        firstTimeBreakdown[firstTime] = (firstTimeBreakdown[firstTime] || 0) + 1;
      });
      
      console.log('[DEBUG] Actual status breakdown from Staff Entries:', statusBreakdown);
      console.log('[DEBUG] First time submission breakdown:', firstTimeBreakdown);
    }
    
    // Return the entries with numeric fields properly converted
    return processedEntries;
  }, [staffEntries]);

  // Apply view mode filter (staff vs all)
  const viewFilteredEntries = useMemo(() => {
    if (viewMode === 'staff' && currentUser) {
      // Filter to show only current user's entries
      return csvEntries.filter(entry => 
        entry.staffName === currentUser.fullName || 
        entry.staffName === currentUser.name ||
        entry.staffId === currentUser.id ||
        (entry.staff && entry.staff.id === currentUser.id)
      );
    }
    return csvEntries; // Show all entries
  }, [csvEntries, viewMode, currentUser]);

  // Use live staff data too
  const staffMembers = useMemo(() => staffData || [], [staffData]);

  // Set filter options from context data
  useEffect(() => {
    // Get unique staff names from entries
    const uniqueStaff = [...new Set(csvEntries.map(e => e.staffName).filter(Boolean))].sort();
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

    console.log('[DEBUG] Filter options loaded from context:', {
      territory: territoryChoices?.length || 0,
      region: regionChoices?.length || 0,
      branch: branchChoices?.length || 0,
      function: functionChoices?.length || 0,
      reportFacilityType: reportFacilityTypeChoices?.length || 0,
      reportFacilityStatus: statusChoices?.length || 0
    });
  }, [territoryChoices, regionChoices, branchChoices, functionChoices, reportFacilityTypeChoices, statusChoices, csvEntries]);

  // Track filtered data count for UI display
  const [filteredCount, setFilteredCount] = useState(viewFilteredEntries.length);

  // Update filtered count when data changes
  useEffect(() => {
    setFilteredCount(viewFilteredEntries.length);
    
    // Debug log to show data source
  }, [staffEntries?.length, staffMembers.length, csvEntries, viewFilteredEntries, viewMode]);






  // Enhanced helper functions for export
  const getFilteredDataForExport = () => {
    // Use centralized date filtering utility (uses config default)
    return filterEntriesByDatePreset(
      viewFilteredEntries, // Use view-filtered entries (staff vs all)
      dateRange.preset,
      null, // Uses config.dateFiltering.defaultDateField
      {
        startDate: dateRange.startDate ? new Date(dateRange.startDate) : null,
        endDate: dateRange.endDate ? new Date(dateRange.endDate) : null
      }
    );
  };

  const getFilterDescription = () => {
    switch (dateRange.preset) {
      case "all":
        return "All Time";
      case "today":
        return "Today";
      case "yesterday":
        return "Yesterday";
      case "thisMonth":
        return "This Month";
      case "thisQuarter":
        return "This Quarter";
      case "thisFiscalYear":
        return "This Fiscal Year";
      case "custom":
        return `Custom Range: ${dateRange.startDate} to ${dateRange.endDate}`;
      default:
        return "All Time";
    }
  };

  const calculateAverageProcessingTime = (data) => {
    const validTimes = data
      .filter(
        (entry) =>
          entry.officerWorkingMinutes && parseFloat(entry.officerWorkingMinutes) > 0
      )
      .map((entry) => parseFloat(entry.officerWorkingMinutes) || 0);

    if (validTimes.length === 0) return "0";

    const avgMinutes =
      validTimes.reduce((sum, time) => sum + time, 0) / validTimes.length;
    return (avgMinutes / 60).toFixed(1);
  };

  const generateStaffPerformanceData = (data) => {
    const staffStats = {};

    data.forEach((entry) => {
      const staff = entry.staffName || "Unknown";
      if (!staffStats[staff]) {
        staffStats[staff] = {
          "Staff Name": staff,
          "Total Cases": 0,
          "Completed Cases": 0,
          "Rejected Cases": 0,
          "Total Working Minutes": 0,
          "Average Processing Time (hours)": 0,
          "Completion Rate (%)": 0,
        };
      }

      staffStats[staff]["Total Cases"]++;
      if (entry.reportFacilityStatus === "Completed")
        staffStats[staff]["Completed Cases"]++;
      if (entry.reportFacilityStatus === "Rejected")
        staffStats[staff]["Rejected Cases"]++;
      if (entry.officerWorkingMinutes)
        staffStats[staff]["Total Working Minutes"] +=
          entry.officerWorkingMinutes;
    });

    // Calculate derived metrics
    Object.values(staffStats).forEach((staff) => {
      staff["Average Processing Time (hours)"] = (
        staff["Total Working Minutes"] /
        staff["Total Cases"] /
        60
      ).toFixed(1);
      staff["Completion Rate (%)"] = (
        (staff["Completed Cases"] / staff["Total Cases"]) *
        100
      ).toFixed(1);
    });

    return Object.values(staffStats);
  };

  // Calculate real metrics from filtered CSV data
  const [metrics, setMetrics] = useState(null);
  
  useEffect(() => {
    // Filter CSV data based on date range
    const getFilteredData = () => {
      let filteredEntries = viewFilteredEntries; // Use view-filtered entries (includes Staff/All toggle)

      // Debug: Check what date fields are available in the data
      if (dateRange.preset === 'today' || dateRange.preset === 'yesterday') {
        console.log('[DEBUG] Sample entries date fields:', filteredEntries.slice(0, 3).map(entry => ({
          id: entry.id,
          date: entry.date,
          dateParsed: new Date(entry.date),
          dateISO: new Date(entry.date).toISOString(),
          createdOn: entry.createdOn,
          modifiedOn: entry.modifiedOn,
          dateType: typeof entry.date,
          dateValue: entry.date
        })));
        
        console.log('[DEBUG] Current date info:', {
          now: new Date(),
          nowISO: new Date().toISOString(),
          nowDateOnly: new Date().toISOString().split('T')[0],
          preset: dateRange.preset
        });
      }

      // Apply date range filter using centralized utility (now fixed to use direct string comparison)
      filteredEntries = filterEntriesByDatePreset(
        filteredEntries,
        dateRange.preset,
        null, // Uses config.dateFiltering.defaultDateField
        {
          startDate: dateRange.startDate ? new Date(dateRange.startDate) : null,
          endDate: dateRange.endDate ? new Date(dateRange.endDate) : null
        },
        { debug: true }
      );

      // Apply additional filters
      filteredEntries = filteredEntries.filter((entry) => {
        // Debug logging for first few entries
        if (filteredEntries.indexOf(entry) < 3) {
        }
        
        // Territory filter - handle both single string and array
        if (filters.territory && filters.territory !== "" && filters.territory !== "All") {
          const territoryFilter = Array.isArray(filters.territory) ? filters.territory : [filters.territory];
          if (!territoryFilter.includes(entry.territory)) {
            return false;
          }
        }
        
        // Region filter - handle both single string and array
        if (filters.region && filters.region !== "" && filters.region !== "All") {
          const regionFilter = Array.isArray(filters.region) ? filters.region : [filters.region];
          if (!regionFilter.includes(entry.region)) {
            return false;
          }
        }
        
        // Branch filter - handle both single string and array
        if (filters.branch && filters.branch !== "" && filters.branch !== "All") {
          const branchFilter = Array.isArray(filters.branch) ? filters.branch : [filters.branch];
          if (!branchFilter.includes(entry.branch)) {
            return false;
          }
        }
        
        // Function filter - handle both single string and array
        if (filters.function && filters.function !== "" && filters.function !== "All") {
          const functionFilter = Array.isArray(filters.function) ? filters.function : [filters.function];
          if (!functionFilter.includes(entry.function)) {
            return false;
          }
        }
        
        // Report Facility Type filter - handle both single string and array
        if (filters.reportFacilityType && filters.reportFacilityType !== "" && filters.reportFacilityType !== "All") {
          const reportTypeFilter = Array.isArray(filters.reportFacilityType) ? filters.reportFacilityType : [filters.reportFacilityType];
          if (!reportTypeFilter.includes(entry.reportFacilityType)) {
            return false;
          }
        }
        
        // Report Facility Status filter - handle both single string and array
        if (filters.reportFacilityStatus && filters.reportFacilityStatus !== "" && filters.reportFacilityStatus !== "All") {
          const statusFilter = Array.isArray(filters.reportFacilityStatus) ? filters.reportFacilityStatus : [filters.reportFacilityStatus];
          if (!statusFilter.includes(entry.reportFacilityStatus)) {
            return false;
          }
        }
        
        // Staff Name filter - handle both single string and array
        if (filters.staffName && filters.staffName !== "" && filters.staffName !== "All") {
          const staffFilter = Array.isArray(filters.staffName) ? filters.staffName : [filters.staffName];
          if (!staffFilter.includes(entry.staffName)) {
            return false;
          }
        }
        
        return true;
      });

      console.log('[DEBUG] Filter results:', {
        originalCount: viewFilteredEntries.length, // After Staff/All filter
        afterDateFilter: filteredEntries.length,
        activeFilters: Object.entries(filters).filter(([key, value]) => value !== '' && value !== 'All'),
        finalCount: filteredEntries.length,
        filterValues: filters,
        dateRange: dateRange,
        viewMode: viewMode // Show if filtering by Staff or All
      });
      
      // Debug: Check if we have any entries after filtering
      if (filteredEntries.length === 0) {
        console.log('🚨 NO FILTERED ENTRIES - This should trigger zero metrics!');
      } else {
        console.log('[SUCCESS] Filtered entries found:', filteredEntries.length);
      }
      
      return filteredEntries;
    };

    const calculateMetrics = () => {
      // Get filtered data based on current date range
      const filteredEntries = getFilteredData();

      // Update filtered count for UI display
      setFilteredCount(filteredEntries.length);
      
      // Simple check: if no filtered entries, return zero metrics
      if (filteredEntries.length === 0) {
        console.log('🚨 ZERO FILTERED ENTRIES - Setting all KPIs to zero');
        const zeroMetrics = {
          // Volume & Flow
          applicationsReceived: 0,
          casesCompleted: 0,
          casesRejected: 0,
          totalAmount: 0,
          backlog: 0,
          
          // Quality Metrics
          successRate: 0,
          fpyRate: 0,
          reworkRate: 0,
          
          // Legacy metrics
          totalEntries: 0,
          loanApplications: 0,
          avgProcessingTime: 0,
          letterRequests: 0,
          creditChecks: 0,
          filing: 0,
          miscellaneous: 0,
          staffMeetings: 0,
          activeStaff: 0,
          completionRate: 0,
          rejectionRate: 0,
          
          // Tier 2 metrics
          ahtMedian: 0,
          ahtMax: 0,
          ahtMaxRefId: null,
          queueTimeMedian: 0,
          queueTimeMax: 0,
          queueTimeMaxRefId: null,
          
          // Staff performance
          staffPerformance: [],
          errorReasons: [],
          downtimeAnalysis: [],
          functionalPerformance: [],
          workloadDistribution: [],
          capacityAnalysis: [],
          departmentBreakdown: []
        };
        
        setMetrics(zeroMetrics);
        return zeroMetrics;
      }
      
      // [DEBUG] Debug the actual status values for troubleshooting
      if (filteredEntries.length > 0) {
        const statusBreakdown = {};
        filteredEntries.forEach(entry => {
          const status = entry.reportFacilityStatus;
          statusBreakdown[status] = (statusBreakdown[status] || 0) + 1;
        });
        
      }

      // === TIER 1: EXECUTIVE METRICS (KPI Framework) ===

      // 1. VOLUME & FLOW METRICS
      const applicationsReceived = filteredEntries.length; // Total inflow
      
      console.log('[DEBUG] Calculating metrics with filtered entries:', {
        filteredEntriesLength: filteredEntries.length,
        applicationsReceived: applicationsReceived
      });
      const completedEntries = filteredEntries.filter(
        (entry) => entry.reportFacilityStatus === "Completed"
      );
      const rejectedEntries = filteredEntries.filter(
        (entry) => entry.reportFacilityStatus === "Rejected"
      );
      const casesCompleted = completedEntries.length; // Outflow
      const casesRejected = rejectedEntries.length;
      
      // Calculate total amount
      const totalAmount = filteredEntries.reduce((sum, entry) => {
        const amount = parseFloat(entry.amount) || 0;
        return sum + amount;
      }, 0);
      
      // Calculate currency-based amounts
      const currencyBreakdown = filteredEntries.reduce((acc, entry) => {
        const amount = parseFloat(entry.amount) || 0;
        const currency = entry.currencyType || 'Unknown';
        
        if (!acc[currency]) {
          acc[currency] = {
            total: 0,
            count: 0,
            entries: []
          };
        }
        
        acc[currency].total += amount;
        acc[currency].count += 1;
        acc[currency].entries.push(entry);
        
        return acc;
      }, {});
      
      // Convert to array for easier processing
      const currencyMetrics = Object.entries(currencyBreakdown).map(([currency, data]) => ({
        currency,
        total: parseFloat(data.total.toFixed(2)),
        count: data.count,
        entries: data.entries
      })).sort((a, b) => b.total - a.total); // Sort by total amount descending
      
      // Debug: Log currency metrics
      console.log('[DEBUG] CURRENCY METRICS DEBUG:', {
        currencyBreakdown,
        currencyMetrics,
        totalEntries: filteredEntries.length
      });
      
      const backlog = filteredEntries.filter(
        (entry) =>
          entry.reportFacilityStatus === "Pending" ||
          entry.reportFacilityStatus === "In Progress"
      ).length;

      // 2. QUALITY METRICS
      const successRate =
        casesCompleted + casesRejected > 0
          ? (casesCompleted / (casesCompleted + casesRejected)) * 100
          : 0;

      // First Pass Yield (FPY) - % of 1st-time submissions completed without rework
      const firstTimeSubmissions = filteredEntries.filter(
        (entry) =>
          entry.firstTimeSubmissionLoan === "1st" ||
          entry.firstTimeSubmissionLoan === "1" ||
          entry.firstTimeSubmissionLoan?.toLowerCase().includes("1st")
      );
      const firstPassCompleted = firstTimeSubmissions.filter(
        (entry) => entry.reportFacilityStatus === "Completed"
      );
      const fpyRate =
        firstTimeSubmissions.length > 0
          ? (firstPassCompleted.length / firstTimeSubmissions.length) * 100
          : 0;

      // Rework Rate - % of cases needing 2nd+ submissions
      const reworkCases = filteredEntries.filter(
        (entry) =>
          entry.firstTimeSubmissionLoan &&
          !["1st", "1", "N/A"].includes(entry.firstTimeSubmissionLoan)
      );
      const reworkRate =
        filteredEntries.length > 0
          ? (reworkCases.length / filteredEntries.length) * 100
          : 0;

      // === LEGACY METRICS (for backward compatibility) ===
      const totalEntries = filteredEntries.length;
      const loanApplications = filteredEntries.filter(
        (entry) => entry.function === "Loan Funding"
      ).length;

      // Processing times
      const avgProcessingTime =
        completedEntries.length > 0
          ? (
              completedEntries.reduce(
                (sum, entry) => sum + entry.officerWorkingMinutes,
                0
              ) /
              completedEntries.length /
              60
            ).toFixed(1)
          : 0;

      // Function breakdown
      const letterRequests = filteredEntries.filter(
        (entry) => entry.function === "Letter Requests RRP"
      ).length;
      const creditChecks = filteredEntries.filter(
        (entry) =>
          entry.function === "Credit Checks" ||
          entry.reportFacilityStatus === "Completed"
      ).length;
      const filing = filteredEntries.filter(
        (entry) => entry.function === "Filing"
      ).length;
      const miscellaneous = filteredEntries.filter(
        (entry) => entry.function === "Miscellaneous"
      ).length;
      const staffMeetings = filteredEntries.filter(
        (entry) => entry.function === "Staff Meeting"
      ).length;

      // Staff metrics
      const activeStaff = staffMembers.filter(
        (staff) => staff.status === "Active"
      ).length;
      const completionRate =
        totalEntries > 0
          ? ((completedEntries.length / totalEntries) * 100).toFixed(1)
          : 0;

      // Rejection analysis
      const rejectionRate =
        totalEntries > 0
          ? ((rejectedEntries.length / totalEntries) * 100).toFixed(1)
          : 0;

      // === TIER 2: EFFICIENCY METRICS ===

      // Average Handling Time (AHT) - Median & P90
      const validWorkingTimes = completedEntries
        .filter(
          (entry) =>
            entry.officerWorkingMinutes && entry.officerWorkingMinutes > 0
        )
        .map((entry) => entry.officerWorkingMinutes)
        .sort((a, b) => a - b);

      const ahtMedian =
        validWorkingTimes.length > 0
          ? validWorkingTimes[Math.floor(validWorkingTimes.length / 2)]
          : 0;
      // Find the entry with max AHT and store its reference ID
      const ahtMaxEntry = validWorkingTimes.length > 0
        ? filteredEntries
            .filter((entry) => entry.officerWorkingMinutes && entry.officerWorkingMinutes > 0)
            .sort((a, b) => (b.officerWorkingMinutes || 0) - (a.officerWorkingMinutes || 0))[0]
        : null;
      const ahtMax = ahtMaxEntry ? ahtMaxEntry.officerWorkingMinutes : 0;
      const ahtMaxRefId = ahtMaxEntry ? ahtMaxEntry.referenceId : null;

      // Queue Wait Time (Inbox → Officer start) - Median & P90
      const queueTimes = filteredEntries
        .filter((entry) => entry.inboxTime && entry.officerStartTime)
        .map((entry) => {
          const inbox = new Date(entry.inboxTime);
          const start = new Date(entry.officerStartTime);
          return Math.max(0, (start - inbox) / (1000 * 60)); // minutes
        })
        .sort((a, b) => a - b);

      const queueMedian =
        queueTimes.length > 0
          ? queueTimes[Math.floor(queueTimes.length / 2)]
          : 0;
      // Find the entry with max queue time and store its reference ID
      const queueMaxEntry = queueTimes.length > 0
        ? filteredEntries
            .filter((entry) => entry.inboxTime && entry.officerStartTime)
            .map((entry) => {
              const inbox = new Date(entry.inboxTime);
              const start = new Date(entry.officerStartTime);
              const queueTime = Math.max(0, (start - inbox) / (1000 * 60));
              return { ...entry, queueTime };
            })
            .sort((a, b) => b.queueTime - a.queueTime)[0]
        : null;
      const queueMax = queueMaxEntry ? queueMaxEntry.queueTime : 0;
      const queueMaxRefId = queueMaxEntry ? queueMaxEntry.referenceId : null;

      // Processing Capacity Utilization
      const totalMinutesWorked = validWorkingTimes.reduce(
        (sum, time) => sum + time,
        0
      );
      const uniqueStaff = [
        ...new Set(filteredEntries.map((entry) => entry.staffName)),
      ].length;
      const workingDays = [
        ...new Set(filteredEntries.map((entry) => entry.date)),
      ].length;
      const expectedMinutes = uniqueStaff * workingDays * 420; // 7 hours = 420 minutes
      const utilization =
        expectedMinutes > 0 ? (totalMinutesWorked / expectedMinutes) * 100 : 0;

      // Function Time Allocation (Top 3)
      const functionTime = {};
      filteredEntries.forEach((entry) => {
        if (!functionTime[entry.function]) functionTime[entry.function] = 0;
        functionTime[entry.function] += entry.officerWorkingMinutes || 0;
      });
      const totalFunctionTime = Object.values(functionTime).reduce(
        (sum, time) => sum + time,
        0
      );
      const topFunctions = Object.entries(functionTime)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([func, time]) => ({
          name: func,
          percentage:
            totalFunctionTime > 0 ? (time / totalFunctionTime) * 100 : 0,
        }));

      // === TIER 3: STAFF PERFORMANCE CALCULATIONS ===
      const staffStats = {};
      filteredEntries.forEach((entry) => {
        if (!staffStats[entry.staffName]) {
          staffStats[entry.staffName] = {
            completed: 0,
            workingMinutes: 0,
            entries: 0,
          };
        }
        if (entry.reportFacilityStatus === "Completed") {
          staffStats[entry.staffName].completed++;
        }
        staffStats[entry.staffName].workingMinutes +=
          entry.officerWorkingMinutes || 0;
        staffStats[entry.staffName].entries++;
      });


      const staffPerformance = Object.entries(staffStats)
        .filter(([name]) => name && typeof name === 'string' && name.trim() !== "") // Filter out empty names
        .map(([name, stats]) => ({
          name,
          cases: stats.entries, // Total case count
          completed: stats.completed,
          avgTime:
            stats.entries > 0
              ? (stats.workingMinutes / stats.entries).toFixed(1)
              : 0,
          successRate:
            stats.entries > 0
              ? ((stats.completed / stats.entries) * 100).toFixed(0)
              : 0,
          efficiency:
            stats.workingMinutes > 0
              ? (stats.completed / stats.workingMinutes) * 60
              : 0, // completions per hour
        }))
        .sort((a, b) => b.cases - a.cases) // Sort by case count (highest first)
        .slice(0, 5); // Take top 5 only

      // Error Reasons Analysis
      const errorReasons = {};
      filteredEntries
        .filter((entry) => entry.reportFacilityStatus === "Rejected")
        .forEach((entry) => {
          const reason = entry.rejectionReason || "Other";
          errorReasons[reason] = (errorReasons[reason] || 0) + 1;
        });
      const topErrorReasons = Object.entries(errorReasons)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([reason, count]) => ({ reason, count }));

      // Downtime Analysis (using function time as proxy)
      const downtimeCategories = {
        "Admin/Comms": 0,
        "System/ECM Issues": 0,
        "Meetings/Training": 0,
        "Other Downtime": 0,
      };

      filteredEntries.forEach((entry) => {
        if (entry.function === "Miscellaneous")
          downtimeCategories["Admin/Comms"] += entry.officerWorkingMinutes || 0;
        if (entry.function === "Filing")
          downtimeCategories["Meetings/Training"] +=
            entry.officerWorkingMinutes || 0;
      });

      const totalDowntime = Object.values(downtimeCategories).reduce(
        (sum, time) => sum + time,
        0
      );
      const downtimeAnalysis = Object.entries(downtimeCategories)
        .map(([category, minutes]) => ({
          category,
          hours: (minutes / 60).toFixed(1),
          percentage:
            totalDowntime > 0
              ? ((minutes / totalDowntime) * 100).toFixed(0)
              : 0,
        }))
        .filter((item) => item.hours > 0);

      // Functional SLA Performance
      const functionalPerformance = {};
      filteredEntries.forEach((entry) => {
        if (!functionalPerformance[entry.function]) {
          functionalPerformance[entry.function] = {
            cases: 0,
            totalTime: 0,
            completed: 0,
          };
        }
        functionalPerformance[entry.function].cases++;
        functionalPerformance[entry.function].totalTime +=
          entry.officerWorkingMinutes || 0;
        if (entry.reportFacilityStatus === "Completed") {
          functionalPerformance[entry.function].completed++;
        }
      });

      const functionalSLA = Object.entries(functionalPerformance)
        .filter(([func]) => func && func !== "undefined")
        .map(([func, stats]) => ({
          function: func,
          cases: stats.cases,
          avgTime:
            stats.cases > 0 ? (stats.totalTime / stats.cases).toFixed(0) : 0,
          sla:
            stats.cases > 0
              ? ((stats.completed / stats.cases) * 100).toFixed(0)
              : 0,
        }))
        .sort((a, b) => b.cases - a.cases)
        .slice(0, 6);

      // TIER 5: FUNCTIONAL ALLOCATION ANALYSIS
      // Department allocation and workload distribution
      const departmentAllocation = {};
      const workloadDistribution = {};
      const capacityAnalysis = {};

      csvEntries.forEach((entry) => {
        const department = entry.function
          ? (typeof entry.function === 'string' ? entry.function.split(" ")[0] : String(entry.function))
          : "General";
        const staff = entry.assignedOfficer || "Unknown";
        const priority = entry.priority || "Normal";
        const timeSpent = entry.officerWorkingMinutes || 0;

        // Department allocation
        if (!departmentAllocation[department]) {
          departmentAllocation[department] = {
            total: 0,
            completed: 0,
            staff: new Set(),
            totalTime: 0,
          };
        }

        departmentAllocation[department].total++;
        departmentAllocation[department].totalTime += timeSpent;
        departmentAllocation[department].staff.add(staff);

        if (entry.reportFacilityStatus === "Completed") {
          departmentAllocation[department].completed++;
        }

        // Workload distribution by staff
        if (!workloadDistribution[staff]) {
          workloadDistribution[staff] = {
            high: 0,
            normal: 0,
            low: 0,
            functions: new Set(),
            departments: new Set(),
            totalCases: 0,
            totalTime: 0,
          };
        }

        workloadDistribution[staff].totalCases++;
        workloadDistribution[staff].totalTime += timeSpent;
        workloadDistribution[staff].functions.add(entry.function || "General");
        workloadDistribution[staff].departments.add(department);

        if (priority === "High") workloadDistribution[staff].high++;
        else if (priority === "Low") workloadDistribution[staff].low++;
        else workloadDistribution[staff].normal++;

        // Capacity analysis by function
        const functionType = entry.function || "General";
        if (!capacityAnalysis[functionType]) {
          capacityAnalysis[functionType] = {
            totalCapacity: 0,
            usedCapacity: 0,
            staffCount: new Set(),
            utilization: 0,
          };
        }

        capacityAnalysis[functionType].totalCapacity += timeSpent;
        if (entry.reportFacilityStatus === "Completed") {
          capacityAnalysis[functionType].usedCapacity += timeSpent;
        }
        capacityAnalysis[functionType].staffCount.add(staff);
      });

      // Process department allocation data
      const departmentBreakdown = Object.entries(departmentAllocation)
        .map(([dept, data]) => ({
          department: dept,
          totalCases: data.total,
          completedCases: data.completed,
          successRate:
            data.total > 0
              ? ((data.completed / data.total) * 100).toFixed(0)
              : 0,
          staffCount: data.staff.size,
          avgTime:
            data.total > 0 ? (data.totalTime / data.total).toFixed(1) : 0,
          workload: data.totalTime,
        }))
        .sort((a, b) => b.totalCases - a.totalCases);

      // Process workload distribution
      const staffWorkload = Object.entries(workloadDistribution)
        .filter(([name]) => name && typeof name === 'string' && name.trim() !== "" && name !== "Unknown")
        .map(([staff, data]) => ({
          staff,
          totalCases: data.totalCases,
          highPriority: data.high,
          normalPriority: data.normal,
          lowPriority: data.low,
          functionCount: data.functions.size,
          departmentCount: data.departments.size,
          avgTime:
            data.totalCases > 0
              ? (data.totalTime / data.totalCases).toFixed(1)
              : 0,
          efficiency:
            data.totalTime > 0
              ? ((data.totalCases / data.totalTime) * 60).toFixed(1)
              : 0, // cases per hour
        }))
        .sort((a, b) => b.totalCases - a.totalCases);

      // Process capacity analysis
      const capacityBreakdown = Object.entries(capacityAnalysis)
        .map(([func, data]) => ({
          function: func,
          totalCapacity: data.totalCapacity,
          usedCapacity: data.usedCapacity,
          utilization:
            data.totalCapacity > 0
              ? ((data.usedCapacity / data.totalCapacity) * 100).toFixed(0)
              : 0,
          staffCount: data.staffCount.size,
          avgPerStaff:
            data.staffCount.size > 0
              ? (data.totalCapacity / data.staffCount.size).toFixed(0)
              : 0,
        }))
        .sort((a, b) => b.totalCapacity - a.totalCapacity);

      const topPerformer = staffPerformance.reduce(
        (top, staff) => (staff.completed > top.completed ? staff : top),
        staffPerformance[0] || { name: "N/A", completed: 0 }
      );

      const avgCompletions =
        staffPerformance.length > 0
          ? staffPerformance.reduce((sum, staff) => sum + staff.completed, 0) /
            staffPerformance.length
          : 0;

      const completionCounts = staffPerformance
        .filter((staff) => staff.completed > 0) // Only count staff with completions
        .map((staff) => staff.completed)
        .sort((a, b) => a - b);
      const highPerformance =
        completionCounts[completionCounts.length - 1] || 0;
      const lowPerformance = completionCounts[0] || 0;

      return {
        // === TIER 1 KPI METRICS ===
        applicationsReceived: applicationsReceived,
        casesCompleted: casesCompleted,
        casesRejected: casesRejected,
        backlog: backlog,
        totalAmount: parseFloat(totalAmount.toFixed(2)),
        successRate: parseFloat(successRate.toFixed(1)),
        fpyRate: parseFloat(fpyRate.toFixed(1)),
        reworkRate: parseFloat(reworkRate.toFixed(1)),
        
        // === CURRENCY BREAKDOWN METRICS ===
        currencyMetrics: currencyMetrics,
        currencyBreakdown: currencyBreakdown,

        // === TIER 2 EFFICIENCY METRICS ===
        ahtMedian: parseFloat(ahtMedian.toFixed(1)),
        ahtMax: parseFloat(ahtMax.toFixed(1)),
        ahtMaxRefId: ahtMaxRefId,
        queueMedian: parseFloat(queueMedian.toFixed(1)),
        queueMax: parseFloat(queueMax.toFixed(1)),
        queueMaxRefId: queueMaxRefId,
        utilization: parseFloat(utilization.toFixed(1)),
        topFunctions: topFunctions,

        // === TIER 3 STAFF PERFORMANCE METRICS ===
        topPerformer: topPerformer,
        avgCompletions: parseFloat(avgCompletions.toFixed(1)),
        activeStaffCount: staffPerformance.length,
        highPerformance: highPerformance,
        lowPerformance: lowPerformance,
        staffLeaderboard: staffPerformance,
        errorReasons: topErrorReasons,
        downtimeAnalysis: downtimeAnalysis,
        functionalSLA: functionalSLA,

        // === TIER 5 FUNCTIONAL ALLOCATION METRICS ===
        departmentBreakdown: departmentBreakdown,
        staffWorkload: staffWorkload,
        capacityBreakdown: capacityBreakdown,

        // === LEGACY METRICS ===
        totalApplications: loanApplications,
        totalEntries: totalEntries,
        avgProcessingTime: parseFloat(avgProcessingTime),
        creditChecks: creditChecks,
        letterRequests: letterRequests,
        filing: filing || miscellaneous, // Use miscellaneous if filing is 0
        miscellaneous: miscellaneous,
        efficiency: parseFloat(completionRate),
        activeStaff: activeStaff,
        staffMeetings: staffMeetings,
        rejectionRate: parseFloat(rejectionRate),
        rejected: rejectedEntries.length,
        completed: completedEntries.length,
      };
    };

    const calculatedMetrics = calculateMetrics();
    setMetrics(calculatedMetrics);
  }, [dateRange, viewFilteredEntries, staffMembers, filters]);

  // No animations - use metrics directly
  const animatedCounts = metrics || {};


  return (
    <PageWrapper
      title="KPIs Dashboard"
      subtitle={`Real-time loan funding analytics from ${(animatedCounts.totalEntries || 0).toLocaleString()} loan applications`}
      icon={
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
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
      className="bg-gray-50"
    >

      {/* Date Range Filter Controls - Sticky for Better UX */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm transition-shadow duration-200">
        <div className="px-6 lg:px-8 py-6">

          {/* Filter Panel Component */}
          <DashboardFilters
            dateRange={dateRange}
            setDateRange={setDateRange}
            filters={filters}
            setFilters={setFilters}
            filterOptions={filterOptions}
            filteredCount={filteredCount}
            totalCount={viewFilteredEntries.length}
          />
        </div>
      </div>

      <div className="dashboard-container max-w-7xl mx-auto px-6 py-12">
        {/* === TIER 1: EXECUTIVE METRICS - KPI Framework === */}
        <div className="mb-20">
          {/* Enhanced Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold mb-1" style={{color: getPrimaryColor()}}>
                  Executive Metrics
                </h2>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" {...applyTheme.iconBackground()}></div>
                  <p className="text-gray-600 text-sm font-medium">
                    Volume & Flow + Quality Performance Indicators
                  </p>
                </div>
              </div>
            </div>
            
            {/* Tier Status Badge */}
            <div className="sm:ml-auto">
              <div className="px-3 py-1.5 text-xs font-semibold text-white rounded-full shadow-sm w-fit"
                   {...applyTheme.iconBackground()}>
                TIER 1
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {/* Applications Received (Inflow) */}
            <StatCard
              icon={
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              }
              iconBgColor="var(--color-primary-light)"
              iconColor={getPrimaryColor()}
              value={animatedCounts.applicationsReceived}
              valueColor={getPrimaryColor()}
              label="Applications"
              description="Inflow"
              active={activeMetric === "applicationsReceived"}
              activeBorderColor="var(--color-primary)"
              onClick={() => setActiveMetric("applicationsReceived")}
              title="Applications Received: Total number of loan applications received in the selected time period. This represents the inflow volume into the system."
            />

            {/* Cases Completed (Outflow) */}
            <StatCard
              icon={
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              iconBgColor={config.kpi.completed.iconBg}
              iconColor={config.kpi.completed.icon}
              value={animatedCounts.casesCompleted}
              valueColor={config.kpi.completed.value}
              label="Completed"
              description="Outflow"
              active={activeMetric === "casesCompleted"}
              activeBorderColor="var(--color-primary)"
              onClick={() => setActiveMetric("casesCompleted")}
              title="Cases Completed: Number of loan applications successfully completed and approved. This represents successful outflow from the system."
            />

            {/* Cases Rejected */}
            <StatCard
              icon={
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              iconBgColor={config.kpi.rejected.iconBg}
              iconColor={config.kpi.rejected.icon}
              value={animatedCounts.casesRejected}
              valueColor={config.kpi.rejected.value}
              label="Rejected"
              description="Needs revision"
              active={activeMetric === "casesRejected"}
              activeBorderColor="var(--color-primary)"
              onClick={() => setActiveMetric("casesRejected")}
              title="Cases Rejected: Number of loan applications that were rejected and require revision. These cases need to be resubmitted with corrections."
            />

            {/* Success Rate */}
            <StatCard
              icon={
                animatedCounts.successRate >= 85 ? (
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                )
              }
              iconBgColor={animatedCounts.successRate >= 85 ? config.kpi.successHigh.iconBg : config.kpi.successLow.iconBg}
              iconColor={animatedCounts.successRate >= 85 ? config.kpi.successHigh.icon : config.kpi.successLow.icon}
              value={`${animatedCounts.successRate}%`}
              valueColor={animatedCounts.successRate >= 85 ? config.kpi.successHigh.value : config.kpi.successLow.value}
              label="Success Rate"
              description={animatedCounts.successRate >= 85 ? '✓ On Target' : 'Below Target'}
              active={activeMetric === "successRate"}
              activeBorderColor="var(--color-primary)"
              onClick={() => setActiveMetric("successRate")}
              title="Success Rate: Percentage of applications that were completed successfully. Calculation: (Completed Cases / (Completed + Rejected Cases)) × 100. Target: 85%. Excludes pending/in-progress cases."
            />

            {/* First Pass Yield (FPY) */}
            <StatCard
              icon={
                animatedCounts.fpyRate >= 85 ? (
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                ) : (
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                )
              }
              iconBgColor={animatedCounts.fpyRate >= 85 ? config.kpi.fpyHigh.iconBg : config.kpi.fpyLow.iconBg}
              iconColor={animatedCounts.fpyRate >= 85 ? config.kpi.fpyHigh.icon : config.kpi.fpyLow.icon}
              value={`${animatedCounts.fpyRate}%`}
              valueColor={animatedCounts.fpyRate >= 85 ? config.kpi.fpyHigh.value : config.kpi.fpyLow.value}
              label="First Pass Yield"
              description={animatedCounts.fpyRate >= 85 ? '✓ On Target' : 'Below Target'}
              active={activeMetric === "fpyRate"}
              activeBorderColor="var(--color-primary)"
              onClick={() => setActiveMetric("fpyRate")}
              title="First Pass Yield (FPY): Percentage of first-time submissions that were completed successfully without requiring revision. Calculation: (First-time Completed / Total First-time Submissions) × 100. Target: 85%. Higher FPY indicates better initial quality."
            />

          </div>

          {/* Currency Cards - Integrated with Executive Metrics */}
          {metrics && metrics.currencyMetrics && metrics.currencyMetrics.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-8">
              {metrics && metrics.currencyMetrics && metrics.currencyMetrics.map((currencyData, index) => {
                const smartAmount = formatSmartAmount(currencyData.total);
                
                return (
                  <StatCard
                    key={currencyData.currency}
                    icon={
                      <span className="text-lg font-bold">
                        {currencyData.currency.charAt(0)}
                      </span>
                    }
                    iconBgColor={config.kpi.completed.iconBg}
                    iconColor={config.kpi.completed.icon}
                    value={smartAmount.display}
                    valueColor={getPrimaryColor()}
                    label={`${currencyData.currency} Total${smartAmount.suffix ? ` (${smartAmount.suffix})` : ''}`}
                    description={`${currencyData.count} entries`}
                    footer={smartAmount.raw > 0 ? `Full: ${currencyData.total.toLocaleString()}` : undefined}
                    active={activeMetric === `currency_${currencyData.currency}`}
                    activeBorderColor="var(--color-primary)"
                    onClick={() => setActiveMetric(`currency_${currencyData.currency}`)}
                    title={`${currencyData.currency} Total: ${currencyData.total.toLocaleString()} (${currencyData.count} entries)`}
                  />
                );
              })}
            </div>
          )}
        </div>


        {/* === TIER 2: OPERATIONAL METRICS === */}
        <div className="mb-20">
          {/* Enhanced Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold mb-1" style={{color: getPrimaryColor()}}>
                  Operational Metrics
                </h2>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" {...applyTheme.iconBackground()}></div>
                  <p className="text-gray-600 text-sm font-medium">
                    Efficiency Performance & Process Analysis
                  </p>
                </div>
              </div>
            </div>
            
            {/* Tier Status Badge */}
            <div className="sm:ml-auto">
              <div className="px-3 py-1.5 text-xs font-semibold text-white rounded-full shadow-sm w-fit"
                   style={{backgroundColor: 'var(--color-secondary)'}}>
                TIER 2
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Average Handling Time */}
            <div 
              className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col min-h-[180px]"
              title="Average Handling Time: Processing time metrics for completed cases. Median shows typical processing time, Max shows the longest outlier case."
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900">
                  Average Handling Time
                </h3>
                <div className="w-6 h-6 bg-blue-50 rounded-md flex items-center justify-center">
                  <svg
                    className="h-4 w-4 text-blue-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex-1 flex flex-col justify-end">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Median:</span>
                    <span className="text-base font-medium" {...applyTheme.primaryText()}>
                      {animatedCounts.ahtMedian} min
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Max:</span>
                    <span className="text-base font-medium text-red-500">
                      {animatedCounts.ahtMax} min
                    </span>
                  </div>
                </div>
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-sm text-gray-400">
                    Stable measure & outliers
                  </p>
                </div>
              </div>
            </div>

            {/* Queue Wait Time */}
            <div 
              className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col min-h-[180px]"
              title="Queue Wait Time: Time between when an application enters the inbox and when an officer starts working on it. Median shows typical wait time, Max shows the longest wait."
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900">
                  Queue Wait Time
                </h3>
                <div className="w-6 h-6 bg-orange-50 rounded-md flex items-center justify-center">
                  <svg
                    className="h-4 w-4 text-orange-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex-1 flex flex-col justify-end">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Median:</span>
                    <span className="text-base font-medium text-orange-600">
                      {animatedCounts.queueMedian} min
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Max:</span>
                    <span className="text-base font-medium text-red-500">
                      {animatedCounts.queueMax} min
                    </span>
                  </div>
                </div>
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-sm text-gray-400">Inbox → Officer start</p>
                </div>
              </div>
            </div>

            {/* Quality Metrics */}
            <div 
              className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col min-h-[180px]"
              title="Quality Metrics: Rework Rate shows percentage of cases requiring multiple submissions. Utilization shows staff capacity usage based on expected working hours (7 hours per day per staff member)."
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900">
                  Quality Metrics
                </h3>
                <div className="w-6 h-6 bg-green-50 rounded-md flex items-center justify-center">
                  <svg
                    className="h-4 w-4 text-green-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex-1 flex flex-col justify-end">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Rework Rate:</span>
                    <span className="text-base font-medium text-red-500">
                      {animatedCounts.reworkRate}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Utilization:</span>
                    <span className="text-base font-medium text-green-500">
                      {animatedCounts.utilization}%
                    </span>
                  </div>
                </div>
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-sm text-gray-400">
                    Right first time quality
                  </p>
                </div>
              </div>
            </div>

            {/* Function Allocation */}
            <div 
              className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col min-h-[180px]"
              title="Function Allocation: Shows the percentage of total processing time spent on each business function. Helps identify which functions consume the most staff time and resources."
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900">
                  Function Allocation
                </h3>
                <div className="w-6 h-6 bg-purple-50 rounded-md flex items-center justify-center">
                  <svg
                    className="h-4 w-4 text-purple-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex-1 flex flex-col justify-end">
                <div className="space-y-2 mb-4">
                  {animatedCounts.topFunctions && animatedCounts.topFunctions.map((func, index) => (
                    <div key={func.name} className="flex justify-between items-center">
                      <span 
                        className="text-sm text-gray-500"
                        title={`Function: ${func.name}. This represents a specific business process or department.`}
                      >
                        {func.name}:
                      </span>
                      <span 
                        className="text-base font-medium text-purple-500"
                        title={`${func.percentage}% of total processing time. This function consumed ${func.percentage}% of all staff working minutes.`}
                      >
                        {func.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-sm text-gray-400" title="Shows the distribution of staff working time across different business functions. Higher percentages indicate functions that require more processing time.">
                    Time allocation by function
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* === TIER 3: STAFF PERFORMANCE === */}
        <div className="mb-20">
          {/* Enhanced Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold mb-1" style={{color: getPrimaryColor()}}>
                  Staff Performance
                </h2>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" {...applyTheme.iconBackground()}></div>
                  <p className="text-gray-600 text-sm font-medium">
                    Individual Performance Analysis
                  </p>
                </div>
              </div>
            </div>
            
            {/* Tier Status Badge */}
            <div className="sm:ml-auto">
              <div className="px-3 py-1.5 text-xs font-semibold text-white rounded-full shadow-sm w-fit"
                   style={{backgroundColor: 'var(--color-tertiary)'}}>
                TIER 3
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Staff Leaderboard - Compact */}
            <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4" title="Staff Leaderboard: Individual performance ranking based on completed cases, average handling time, and success rate. Shows top 5 performers to identify high achievers and best practices.">
                Staff Leaderboard
              </h3>
              <div className="space-y-3">
                {animatedCounts.staffLeaderboard &&
                  animatedCounts.staffLeaderboard
                    .slice(0, 5)
                    .map((staff, index) => (
                      <div
                        key={staff.name}
                        className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0"
                        title={`${staff.name} Performance: Rank #${index + 1} with ${staff.completed} cases completed, ${staff.avgTime} minutes average handling time, and ${staff.successRate}% success rate.`}
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium text-white ${
                              index === 0
                                ? "bg-yellow-500"
                                : index === 1
                                ? "bg-gray-400"
                                : index === 2
                                ? "bg-orange-400"
                                : "bg-blue-500"
                            }`}
                            title={`Rank #${index + 1}: ${index === 0 ? '🥇 Gold Medal - Top Performer' : index === 1 ? '🥈 Silver Medal - Second Place' : index === 2 ? '🥉 Bronze Medal - Third Place' : 'Top 5 Performer'}`}
                          >
                            {index + 1}
                          </div>
                          <div>
                            <button
                              onClick={() => setFilters(prev => ({ ...prev, staffName: staff.name }))}
                              className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline cursor-pointer transition-colors text-left"
                              title={`Click to filter dashboard by ${staff.name}`}
                            >
                              {staff.name}
                            </button>
                            <p className="text-xs text-gray-500" title={`Total Cases: ${staff.cases} cases`}>
                              Cases: {staff.cases}
                            </p>
                          </div>
                        </div>
                        <div className="text-right text-xs">
                          <p className="text-gray-900" title={`Average Handling Time: ${staff.avgTime} minutes per case`}>AHT: {staff.avgTime}m</p>
                          <p className="text-green-600" title={`Success Rate: ${staff.successRate}% of cases completed successfully without rejection`}>
                            Success: {staff.successRate}%
                          </p>
                        </div>
                      </div>
                    ))}
              </div>
            </div>

            {/* Functional SLA Performance - Top 3 */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4" title="Top Functions: Performance summary of the top 3 business functions by case volume. Shows cases processed, average time, and SLA compliance for the most active functions.">
                Top Functions
              </h3>
              <div className="space-y-4">
                {animatedCounts.functionalSLA &&
                  animatedCounts.functionalSLA.slice(0, 3).map((func) => (
                    <div
                      key={func.function}
                      className="border-b border-gray-100 pb-3 last:border-b-0"
                      title={`${func.function} Performance Summary: ${func.cases} cases, ${func.avgTime} minutes average, ${func.sla}% SLA compliance`}
                    >
                      <h4 className="text-sm font-medium text-gray-900 mb-2" title={`Function: ${func.function} - One of the top 3 most active business functions`}>
                        {func.function}
                      </h4>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500" title="Total cases processed for this function">Cases:</span>
                          <span className="font-medium" title={`${func.cases} total cases`}>{func.cases}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500" title="Average processing time per case">Avg:</span>
                          <span className="font-medium" title={`${func.avgTime} minutes average`}>{func.avgTime}m</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500" title="Service Level Agreement compliance">SLA:</span>
                          <span
                            className={`font-medium ${
                              func.sla >= 90
                                ? "text-green-500"
                                : func.sla >= 75
                                ? "text-orange-500"
                                : "text-red-500"
                            }`}
                            title={`SLA: ${func.sla}% - ${func.sla >= 90 ? 'Excellent (90%+)' : func.sla >= 75 ? 'Good (75-89%)' : 'Needs improvement (<75%)'}`}
                          >
                            {func.sla}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* === TIER 4: RISK ANALYSIS === */}
        <div className="mb-20">
          {/* Enhanced Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold mb-1" style={{color: getPrimaryColor()}}>
                  Risk Analysis
                </h2>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" {...applyTheme.iconBackground()}></div>
                  <p className="text-gray-600 text-sm font-medium">
                    Operational Risk & Error Analysis
                  </p>
                </div>
              </div>
            </div>
            
            {/* Tier Status Badge */}
            <div className="sm:ml-auto">
              <div className="px-3 py-1.5 text-xs font-semibold text-white rounded-full shadow-sm w-fit"
                   style={{backgroundColor: 'var(--color-accent)'}}>
                TIER 4
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Error Reasons */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4" title="Error Reasons (Top Categories): Analysis of the most common reasons for application rejections or issues. Helps identify patterns in quality problems and areas for process improvement.">
                Error Reasons (Top Categories)
              </h3>
              <div className="space-y-3">
                {animatedCounts.errorReasons &&
                  animatedCounts.errorReasons
                    .slice(0, 5)
                    .map((error, index) => (
                      <div
                        key={error.reason}
                        className="flex justify-between items-center"
                      >
                        <div className="flex items-center space-x-2">
                          <span 
                            className="w-4 h-4 bg-red-100 text-red-600 rounded text-xs flex items-center justify-center font-bold"
                            title={`Rank #${index + 1}: This error category is the ${index === 0 ? 'most' : index === 1 ? 'second most' : index === 2 ? 'third most' : 'fourth most'} common reason for application issues`}
                          >
                            {index + 1}
                          </span>
                          <span 
                            className="text-sm text-gray-600"
                            title={`Error Category: ${error.reason}. This represents a specific type of issue that caused applications to be rejected or require revision.`}
                          >
                            {error.reason}
                          </span>
                        </div>
                        <span 
                          className="text-lg font-semibold text-red-500"
                          title={`Count: ${error.count} cases. This is the total number of applications that were rejected or had issues due to this specific error reason.`}
                        >
                          {error.count}
                        </span>
                      </div>
                    ))}
              </div>
            </div>

            {/* Downtime Analysis */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4" title="Downtime Analysis (Pareto): Analysis of non-productive time categories that impact staff efficiency. Uses the 80/20 rule to identify the biggest contributors to downtime and lost productivity.">
                Downtime Analysis (Pareto)
              </h3>
              <div className="space-y-3">
                {animatedCounts.downtimeAnalysis &&
                  animatedCounts.downtimeAnalysis.map((item, index) => (
                    <div
                      key={item.category}
                      className="flex justify-between items-center"
                    >
                      <div className="flex items-center space-x-2">
                        <span 
                          className="w-4 h-4 bg-orange-100 text-orange-600 rounded text-xs flex items-center justify-center font-bold"
                          title={`Rank #${index + 1}: This downtime category is the ${index === 0 ? 'biggest' : index === 1 ? 'second biggest' : index === 2 ? 'third biggest' : 'fourth biggest'} contributor to non-productive time`}
                        >
                          {index + 1}
                        </span>
                        <span 
                          className="text-sm text-gray-600"
                          title={`Downtime Category: ${item.category}. This represents a specific type of non-productive activity that reduces staff efficiency.`}
                        >
                          {item.category}
                        </span>
                      </div>
                      <div className="text-right">
                        <span 
                          className="text-base font-medium text-gray-900"
                          title={`Total Hours: ${item.hours} hours. This is the cumulative time spent on this downtime category across all staff members.`}
                        >
                          {item.hours}h
                        </span>
                        <span 
                          className="text-xs text-gray-500 ml-2"
                          title={`Percentage: ${item.percentage}% of total downtime. This shows what portion of all non-productive time is attributed to this category.`}
                        >
                          {item.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Extended Functional SLA - Grid */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4" title="Complete Functional SLA Performance: Service Level Agreement performance across all business functions. SLA measures the percentage of cases completed within the target time frame for each function. Green = 90%+, Orange = 75-89%, Red = <75%.">
              Complete Functional SLA Performance
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {animatedCounts.functionalSLA &&
                animatedCounts.functionalSLA.map((func) => (
                  <div
                    key={func.function}
                    className="border border-gray-100 rounded-lg p-4"
                    title={`${func.function} Function Performance: ${func.cases} total cases processed with ${func.avgTime} minutes average processing time and ${func.sla}% SLA compliance.`}
                  >
                    <h4 className="text-sm font-medium text-gray-900 mb-3" title={`Function: ${func.function}. This represents a specific business process or department within the organization.`}>
                      {func.function}
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500" title="Total number of cases processed for this function in the selected time period">Cases:</span>
                        <span className="font-medium" title={`${func.cases} total cases processed`}>{func.cases}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500" title="Average processing time per case for this function">Avg Time:</span>
                        <span className="font-medium" title={`${func.avgTime} minutes average processing time`}>{func.avgTime}m</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500" title="Service Level Agreement compliance percentage - percentage of cases completed within target time">SLA:</span>
                        <span
                          className={`font-medium ${
                            func.sla >= 90
                              ? "text-green-500"
                              : func.sla >= 75
                              ? "text-orange-500"
                              : "text-red-500"
                          }`}
                          title={`SLA: ${func.sla}% - ${func.sla >= 90 ? 'Excellent performance (90%+ target met)' : func.sla >= 75 ? 'Good performance (75-89% target met)' : 'Needs improvement (<75% target met)'}`}
                        >
                          {func.sla}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

        </div>
      </div>
    </PageWrapper>
  );
};

// Export the Dashboard component as CleanDashboard
const CleanDashboard = Dashboard;
export default CleanDashboard;
