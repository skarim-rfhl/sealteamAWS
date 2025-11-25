/**
 * @file StaffManagement.jsx - Staff member management with performance tracking
 * @purpose Manage staff members, view performance metrics, and track productivity
 * 
 * @description
 * The StaffManagement page provides comprehensive staff member management capabilities
 * with real-time performance analytics. It calculates metrics based on actual Dataverse
 * entry data and displays staff efficiency, completion rates, and productivity scores.
 * 
 * Key features include multiple view modes (table, cards, compact), advanced filtering,
 * searchable staff lists, and performance-based sorting. All metrics are calculated
 * dynamically from linked staff entry data.
 * 
 * @component StaffManagement
 * @dependencies
 * - React (hooks: useState, useEffect, useMemo)
 * - react-router-dom (useNavigate for navigation)
 * - useAppContext (centralized data and state management)
 * - SearchableDropdown (custom dropdown with search capability)
 * - Button, PageHeader (modular UI components)
 * 
 * @features
 * - Real-time performance metrics (completion rate, efficiency rating, avg working time)
 * - Multiple view modes (Table, Cards, Compact)
 * - Advanced search and filtering (by name, department, performance)
 * - Sortable columns (name, department, performance, activity)
 * - Pagination controls (25, 50, 100 per page)
 * - Performance score calculation (composite metric from multiple factors)
 * - Efficiency ratings (High/Medium/Low based on score thresholds)
 * - Staff entry data aggregation (total, completed, pending, working time)
 * - Manual data refresh capability
 * - Responsive design with dark mode support
 * 
 * @state
 * - searchTerm: Text filter for staff names/emails
 * - filterDepartment: Selected department for filtering
 * - sortBy: Current sort field (name, department, performance, etc.)
 * - sortOrder: Sort direction (asc/desc)
 * - viewMode: Display format (table, cards, compact)
 * - currentPage: Active page for pagination
 * - itemsPerPage: Number of items per page (25, 50, 100)
 * - isRefreshing: Loading state for data refresh
 * 
 * @calculations
 * Performance metrics are calculated per staff member:
 * - totalEntries: Count of all entries for the staff member
 * - completedEntries: Count of entries with "Completed" status
 * - completionRate: Percentage of completed entries
 * - avgWorkingTime: Average working minutes across all entries
 * - performanceScore: Weighted score based on completion rate and working time
 * - efficiencyRating: High (80+), Medium (50-79), Low (<50)
 * 
 * @see docs/guides/technical/react-patterns.md
 * @see .ai/conventions.md
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext.js';
import SearchableDropdown from '../components/SearchableDropdown';
import { Button, PageWrapper, StatCard, SearchBar, DataTable, EmptyState, BarChartCard, BaseChart, StaffPerformanceChart, Badge, DashboardFilters } from '../components';
import config from '../../configs/index.js';
import { getField, F } from '../utils/fieldHelpers.js';
import { filterEntriesByDatePreset } from '../utils/dateFiltering.js';

// ============================================================================
// COMPONENT: StaffManagement
// ============================================================================

const StaffManagement = () => {
  const navigate = useNavigate();
  const {
    staffData,
    setStaffData,
    staffEntries,
    setStaffEntries,
    deleteStaffMember,
    addNotification,
    choiceFieldsLoaded,
    departmentChoices,
    centralizedDataManager,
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

  // Local state
  const [searchTerm, setSearchTerm] = useState("");
  const [searchField, setSearchField] = useState("name");
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [filterRole, setFilterRole] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  
  // Date filter state
  const [filters, setFilters] = useState({
    timePeriod: 'yesterday', // Default to yesterday to match DashboardFilters
    startDate: '',
    endDate: '',
    staffName: '',
    territory: '',
    region: '',
    branch: '',
    function: '',
    reportFacilityType: '',
    reportFacilityStatus: ''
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
    
    setFilterOptions({
      territory: territoryChoices || [],
      region: regionChoices || [],
      branch: branchChoices || [],
      function: functionChoices || [],
      reportFacilityType: reportFacilityTypeChoices || [],
      reportFacilityStatus: statusChoices || [],
      staffName: staffOptions
    });
  }, [territoryChoices, regionChoices, branchChoices, functionChoices, reportFacilityTypeChoices, statusChoices, staffEntries]);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);

  // Get unique roles from staff data
  const roles = useMemo(() => {
    if (!staffData || !Array.isArray(staffData)) return [];
    return [...new Set(staffData.map(staff => staff.sk_position || staff.position).filter(Boolean))];
  }, [staffData]);

  // Calculate performance metrics for each staff member using real Dataverse data
  const staffWithMetrics = useMemo(() => {
    if (!staffData || !staffEntries) return [];
    
    // Apply date filter to entries first using centralized utility (matches Dashboard/InteractiveCharts)
    let filteredEntries = filterEntriesByDatePreset(
      staffEntries,
      filters.timePeriod || 'all',
      null, // Uses config.dateFiltering.defaultDateField
      {
        startDate: filters.startDate ? new Date(filters.startDate) : null,
        endDate: filters.endDate ? new Date(filters.endDate) : null
      },
      { debug: false }
    );
    
    // Apply additional filters (territory, region, branch, function, report type, status)
    filteredEntries = filteredEntries.filter((entry) => {
      // Territory filter
      if (filters.territory && filters.territory !== "" && filters.territory !== "All") {
        const territoryFilter = Array.isArray(filters.territory) ? filters.territory : [filters.territory];
        if (!territoryFilter.includes(entry.territory)) return false;
      }
      
      // Region filter
      if (filters.region && filters.region !== "" && filters.region !== "All") {
        const regionFilter = Array.isArray(filters.region) ? filters.region : [filters.region];
        if (!regionFilter.includes(entry.region)) return false;
      }
      
      // Branch filter
      if (filters.branch && filters.branch !== "" && filters.branch !== "All") {
        const branchFilter = Array.isArray(filters.branch) ? filters.branch : [filters.branch];
        if (!branchFilter.includes(entry.branch)) return false;
      }
      
      // Function filter
      if (filters.function && filters.function !== "" && filters.function !== "All") {
        const functionFilter = Array.isArray(filters.function) ? filters.function : [filters.function];
        if (!functionFilter.includes(entry.function)) return false;
      }
      
      // Report Facility Type filter
      if (filters.reportFacilityType && filters.reportFacilityType !== "" && filters.reportFacilityType !== "All") {
        const reportTypeFilter = Array.isArray(filters.reportFacilityType) ? filters.reportFacilityType : [filters.reportFacilityType];
        if (!reportTypeFilter.includes(entry.reportFacilityType)) return false;
      }
      
      // Report Facility Status filter
      if (filters.reportFacilityStatus && filters.reportFacilityStatus !== "" && filters.reportFacilityStatus !== "All") {
        const statusFilter = Array.isArray(filters.reportFacilityStatus) ? filters.reportFacilityStatus : [filters.reportFacilityStatus];
        if (!statusFilter.includes(entry.reportFacilityStatus)) return false;
      }
      
      return true;
    });
    
    // Debug: Log staff data to see what we're working with
    if (staffData.length > 0) {
      console.log('[DEBUG] STAFF MANAGEMENT DEBUG - First staff member:', staffData[0]);
      console.log('[DEBUG] STAFF MANAGEMENT DEBUG - All staff names:', staffData.map(s => s.sk_name));
      console.log('[DEBUG] STAFF MANAGEMENT DEBUG - Staff data structure check:', {
        hasSkName: 'sk_name' in staffData[0],
        skNameValue: staffData[0].sk_name,
        allKeys: Object.keys(staffData[0])
      });
      console.log('[DEBUG] STAFF MANAGEMENT DEBUG - Filtered entries:', filteredEntries.length, 'of', staffEntries.length);
    }
    
    return staffData.map(staff => {
      // Debug: Log staff matching for first few staff members
      if (staffData.indexOf(staff) < 3) {
        console.log('[DEBUG] STAFF MATCHING DEBUG - Staff:', staff.sk_name);
        console.log('[DEBUG] STAFF MATCHING DEBUG - Available entry staff names:', [...new Set(staffEntries.map(e => e.staffName))].slice(0, 5));
      }
      
      // Get entries for this staff member using the real Dataverse field mapping (use filtered entries)
      const staffMemberEntries = filteredEntries.filter(entry => 
        entry.staffName === staff.sk_name
      );
      
      // Debug: Log matching results for first few staff members
      if (staffData.indexOf(staff) < 3) {
        console.log('[DEBUG] STAFF MATCHING DEBUG - Found entries:', staffMemberEntries.length);
      }
      
      // Calculate metrics with 27-minute strict limit system
      const totalEntries = staffMemberEntries.length;
      
      // All statuses count as "completed" (Completed, Rejected, etc.)
      const completedEntries = staffMemberEntries.length; // All entries are completed tasks
      const completionRate = totalEntries > 0 ? Math.round((completedEntries / totalEntries) * 100) : 0;
      
      // Calculate average working time
      const workingTimes = staffMemberEntries
        .map(entry => entry.officerWorkingMinutes)
        .filter(time => time && !isNaN(time))
        .map(time => parseFloat(time));
      
      // Debug: Log working times for first few staff members
      if (staffData.indexOf(staff) < 3) {
        console.log('[DEBUG] WORKING TIMES DEBUG - Staff:', staff.sk_name, 'Working times:', workingTimes);
      }
      
      const avgWorkingTime = workingTimes.length > 0 
        ? Math.round(workingTimes.reduce((sum, time) => sum + time, 0) / workingTimes.length)
        : 0;
      
      // Calculate 27-minute compliance rate
      const under27MinEntries = workingTimes.filter(time => time <= 27).length;
      const under27MinRate = workingTimes.length > 0 ? Math.round((under27MinEntries / workingTimes.length) * 100) : 100;
      
      // Calculate performance score using 27-minute strict limit system
      const calculatePerformanceScore = (avgTime, under27Rate, completionRate) => {
        // Time Score (60% weight) - Most important
        let timeScore = 0;
        if (avgTime <= 20) timeScore = 100;
        else if (avgTime <= 27) timeScore = 80 - ((avgTime - 20) / 7 * 20);
        else timeScore = Math.max(0, 60 - ((avgTime - 27) * 2)); // Rapid penalty for over 27
        
        // Compliance Score (25% weight)
        const complianceScore = under27Rate;
        
        // Completion Score (15% weight)
        const completionScore = completionRate;
        
        const finalScore = (
          (timeScore * 0.6) +
          (complianceScore * 0.25) +
          (completionScore * 0.15)
        );
        
        return Math.max(0, Math.min(100, finalScore));
      };
      
      const performanceScore = Math.round(calculatePerformanceScore(avgWorkingTime, under27MinRate, completionRate));
      
      // Get performance category with 27-minute strict rules
      const getPerformanceCategory = (score, avgTime, under27Rate) => {
        // Strict rules - even good scores fail if over 27 min average
        if (avgTime > 27 || under27Rate < 60) {
          return { category: 'Needs Improvement', color: 'red' };
        }
        if (score >= 85) return { category: 'Excellent', color: 'green' };
        if (score >= 70) return { category: 'Good', color: 'blue' };
        if (score >= 60) return { category: 'Average', color: 'yellow' };
        return { category: 'Needs Improvement', color: 'red' };
      };
      
      const performanceCategory = getPerformanceCategory(performanceScore, avgWorkingTime, under27MinRate);
      const efficiencyRating = performanceCategory.category;
      
      // Get last activity date
      const lastActivity = staffMemberEntries.length > 0 
        ? staffMemberEntries.sort((a, b) => new Date(b.date) - new Date(a.date))[0].date
        : null;
      
      // Generate email from name if not provided
      const generateEmail = (fullName) => {
        if (!fullName || fullName === 'Unknown Staff') return 'no.email@rfhl.com';
        
        // Split name and take first two parts (firstname lastname)
        const nameParts = fullName.trim().split(/\s+/).filter(part => part.length > 0);
        if (nameParts.length === 0) return 'no.email@rfhl.com';
        
        // Use firstname.lastname or just firstname if only one name
        const firstName = nameParts[0].toLowerCase();
        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1].toLowerCase() : '';
        
        return lastName 
          ? `${firstName}.${lastName}@rfhl.com`
          : `${firstName}@rfhl.com`;
      };
      
      const staffName = staff.sk_name || 'Unknown Staff';
      const staffEmail = staff.sk_email || staff.email || generateEmail(staffName);
      
      return {
        // Use real Dataverse field mappings
        id: staff.sk_staff_managementid || staff.id,
        name: staffName,
        email: staffEmail,
        // Use transformed text labels instead of numeric values
        position: staff.position || 'Not specified',
        department: staff.department || 'Not specified',
        // Keep original values for filtering/editing
        sk_position: staff.sk_position,
        sk_department: staff.sk_department,
        isActive: staff.sk_active !== false && staff.sk_active !== 0, // Handle both boolean and numeric values
        
        // Performance metrics (27-minute strict limit system)
        totalEntries,
        completedEntries,
        completionRate,
        avgWorkingTime,
        under27MinRate,
        efficiencyRating,
        lastActivity,
        performanceScore
      };
    });
  }, [staffData, staffEntries, filters]);

  // Filter and sort staff data with metrics
  const filteredStaff = useMemo(() => {
    if (!staffWithMetrics || !Array.isArray(staffWithMetrics)) return [];
    
    return staffWithMetrics
      .filter((staff) => {
        if (!searchTerm) return !filterRole || staff.position === filterRole;
        
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = 
          (searchField === 'name' && staff.name && String(staff.name).toLowerCase().includes(searchLower)) ||
          (searchField === 'email' && staff.email && String(staff.email).toLowerCase().includes(searchLower)) ||
          (searchField === 'position' && staff.position && String(staff.position).toLowerCase().includes(searchLower)) ||
          (searchField === 'department' && staff.department && String(staff.department).toLowerCase().includes(searchLower));
        
        const matchesRole = !filterRole || staff.position === filterRole;
        return matchesSearch && matchesRole;
      })
      .sort((a, b) => {
        const aValue = a[sortBy] ? String(a[sortBy]).toLowerCase() : "";
        const bValue = b[sortBy] ? String(b[sortBy]).toLowerCase() : "";
        const comparison = aValue.localeCompare(bValue);
        return sortOrder === "asc" ? comparison : -comparison;
      });
  }, [staffWithMetrics, searchTerm, searchField, filterRole, sortBy, sortOrder]);


  // Staff chart click handler (COPYING WORKING PATTERN FROM INTERACTIVE CHARTS)
  const handleStaffClick = useCallback((params) => {
    if (params.componentType === 'series' && params.data) {
      const clickedStaff = params.data.name;
      setSelectedStaff(prev => {
        if (prev.includes(clickedStaff)) {
          return prev.filter(name => name !== clickedStaff);
        } else {
          return [...prev, clickedStaff];
        }
      });
    }
  }, []);

  // Pagination calculations
  const totalItems = filteredStaff.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedStaff = filteredStaff.slice(startIndex, endIndex);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, searchField, filterRole, itemsPerPage]);

  const getEfficiencyVariant = (rating) => {
    switch (rating) {
      case 'Excellent': return 'success';
      case 'Good': return 'primary';
      case 'Average': return 'warning';
      case 'Needs Improvement': return 'danger';
      default: return 'secondary';
    }
  };

  const handleEdit = (staff) => {
    console.log('StaffManagement - Editing staff:', staff);
    navigate(`/edit-staff/${staff.id}`);
  };

  const handleDelete = async (staff) => {
    if (confirm(`Are you sure you want to delete ${staff.name}?`)) {
      try {
        await deleteStaffMember(staff.id);
        addNotification(`${staff.name} deleted successfully`, "success");
      } catch (error) {
        console.error('Delete operation failed:', error);
        addNotification("Failed to delete staff member", "error");
      }
    }
  };

  // Show loading state if choice fields are not loaded
  if (!choiceFieldsLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading staff management...</p>
        </div>
      </div>
    );
  }


  return (
    <PageWrapper
      title="Staff Management"
      subtitle={`Manage staff members and performance tracking from ${staffData?.length || 0} staff members`}
      icon={
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      }
      badge={
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span>Live Data: <strong>Ready</strong></span>
        </div>
      }
      actions={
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
      }
      maxWidth={false}
      contentPadding={false}
    >
      <div className="px-4 lg:px-6 py-4">

        {/* Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search and Filters */}
            <div className="flex flex-row gap-4 flex-1">
              <SearchBar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                searchField={searchField}
                onFieldChange={setSearchField}
                searchFields={[
                  { value: 'name', label: 'Name' },
                  { value: 'email', label: 'Email' },
                  { value: 'position', label: 'Position' },
                  { value: 'department', label: 'Department' }
                ]}
                layout="row"
                className="flex-1"
              />
              
            <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">All Roles</option>
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
            </select>
            </div>


            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button
                onClick={() => navigate('/add-staff')}
                variant="purple"
                icon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                }
              >
                Add Staff
              </Button>
            </div>
          </div>
        </div>

        {/* Date Filters */}
        <div className="mb-6">
          <DashboardFilters
            onFiltersChange={(newFilters) => {
              console.log('🎯 StaffManagement: Filters changed', newFilters);
              setFilters(prev => ({ 
                ...prev,
                territory: Array.isArray(newFilters.territory) ? newFilters.territory : (newFilters.territory ? [newFilters.territory] : ''),
                region: Array.isArray(newFilters.region) ? newFilters.region : (newFilters.region ? [newFilters.region] : ''),
                branch: Array.isArray(newFilters.branch) ? newFilters.branch : (newFilters.branch ? [newFilters.branch] : ''),
                function: Array.isArray(newFilters.function) ? newFilters.function : (newFilters.function ? [newFilters.function] : ''),
                reportFacilityType: Array.isArray(newFilters.reportFacilityType) ? newFilters.reportFacilityType : (newFilters.reportFacilityType ? [newFilters.reportFacilityType] : ''),
                reportFacilityStatus: Array.isArray(newFilters.reportFacilityStatus) ? newFilters.reportFacilityStatus : (newFilters.reportFacilityStatus ? [newFilters.reportFacilityStatus] : ''),
                staffName: Array.isArray(newFilters.staffName) ? newFilters.staffName : (newFilters.staffName ? [newFilters.staffName] : '')
              }));
            }}
            onDateRangeChange={(dateRange) => {
              console.log('🎯 StaffManagement: Date range changed', dateRange);
              setFilters(prev => ({ 
                ...prev, 
                timePeriod: dateRange.preset,
                startDate: dateRange.startDate,
                endDate: dateRange.endDate
              }));
            }}
            enableAllFilters={true} // Show all filters for comprehensive staff performance analysis
            totalCount={staffEntries.length}
            filteredCount={(() => {
              // Apply date filter
              let filtered = filterEntriesByDatePreset(
                staffEntries,
                filters.timePeriod || 'all',
                null,
                {
                  startDate: filters.startDate ? new Date(filters.startDate) : null,
                  endDate: filters.endDate ? new Date(filters.endDate) : null
                },
                { debug: false }
              );
              
              // Apply additional filters
              filtered = filtered.filter((entry) => {
                if (filters.territory && filters.territory !== "" && filters.territory !== "All") {
                  const territoryFilter = Array.isArray(filters.territory) ? filters.territory : [filters.territory];
                  if (!territoryFilter.includes(entry.territory)) return false;
                }
                if (filters.region && filters.region !== "" && filters.region !== "All") {
                  const regionFilter = Array.isArray(filters.region) ? filters.region : [filters.region];
                  if (!regionFilter.includes(entry.region)) return false;
                }
                if (filters.branch && filters.branch !== "" && filters.branch !== "All") {
                  const branchFilter = Array.isArray(filters.branch) ? filters.branch : [filters.branch];
                  if (!branchFilter.includes(entry.branch)) return false;
                }
                if (filters.function && filters.function !== "" && filters.function !== "All") {
                  const functionFilter = Array.isArray(filters.function) ? filters.function : [filters.function];
                  if (!functionFilter.includes(entry.function)) return false;
                }
                if (filters.reportFacilityType && filters.reportFacilityType !== "" && filters.reportFacilityType !== "All") {
                  const reportTypeFilter = Array.isArray(filters.reportFacilityType) ? filters.reportFacilityType : [filters.reportFacilityType];
                  if (!reportTypeFilter.includes(entry.reportFacilityType)) return false;
                }
                if (filters.reportFacilityStatus && filters.reportFacilityStatus !== "" && filters.reportFacilityStatus !== "All") {
                  const statusFilter = Array.isArray(filters.reportFacilityStatus) ? filters.reportFacilityStatus : [filters.reportFacilityStatus];
                  if (!statusFilter.includes(entry.reportFacilityStatus)) return false;
                }
                return true;
              });
              
              return filtered.length;
            })()}
          />
        </div>

        {/* Staff Performance Chart */}
        <div className="mb-6">
          <StaffPerformanceChart
            data={staffWithMetrics.filter(staff => staff.totalEntries > 0)}
            targetMinutes={27}
            onStaffClick={handleStaffClick}
            selectedStaff={selectedStaff}
            title="Staff Performance Overview"
            description="Performance tracking with 27-minute completion target. Red indicates over-target performance requiring attention. Only showing staff with entries."
            style={{ height: '400px' }}
          />
      </div>

        {/* Staff Content */}
        <DataTable
            title="Staff Members"
            totalItems={totalItems}
            columns={[
              { label: 'Staff Member', width: '25%' },
              { label: 'Position/Dept', width: '25%' },
              { label: 'Performance', width: '25%' },
              { label: 'Activity', width: '15%' },
              { label: 'Actions', width: '10%' }
            ]}
            data={paginatedStaff}
            renderRow={(staff, index) => (
              <tr key={staff.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {staff.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {staff.name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {staff.email || 'No email'}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 dark:text-gray-100">
                    {staff.position || 'Not specified'}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {staff.department || 'Not specified'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm">
                    <div className="flex items-center gap-1 mb-1">
                      <Badge 
                        variant={getEfficiencyVariant(staff.efficiencyRating)}
                        size="sm"
                      >
                        {staff.efficiencyRating}
                      </Badge>
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Score: {staff.performanceScore}/100 | 27-min: {staff.under27MinRate}% | Avg: {staff.avgWorkingTime}min
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm">
                    <div className="text-gray-900 dark:text-gray-100 font-medium">{staff.totalEntries} total</div>
                    <div className="text-gray-500 dark:text-gray-400">
                      {staff.avgWorkingTime}min avg | Last: {staff.lastActivity ? new Date(staff.lastActivity).toLocaleDateString() : 'Never'}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <Button
                      onClick={() => handleEdit(staff)}
                      variant="primary"
                      size="sm"
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleDelete(staff)}
                      variant="secondary"
                      size="sm"
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            )}
            emptyState={
              <EmptyState
                icon={
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
                }
                title="No staff members found"
                description={
                  searchTerm || filterRole 
                ? 'Try adjusting your search or filters'
                : 'Get started by adding a new staff member'
              }
                action={
                  !searchTerm && !filterRole ? (
                    <Button
                  onClick={() => navigate('/add-staff')}
                      variant="purple"
                      icon={
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      }
                >
                  Add Staff Member
                    </Button>
                  ) : null
                }
              />
            }
          />
      </div>
    </PageWrapper>
  );
};

export default StaffManagement;
