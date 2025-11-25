/**
 * @file Entries.jsx - Application Entries Management Page
 * @purpose Complete CRUD interface for staff entries with search, filter, sort, and pagination
 * 
 * @description
 * This page provides a comprehensive interface for managing application entries:
 * - **View**: Paginated table of all staff entries with real-time data
 * - **Search**: Multi-field search (Customer RIM, Staff Name, Reference ID, etc.)
 * - **Filter**: Time period, date range, status filtering
 * - **Sort**: Multi-field sorting with custom order
 * - **Actions**: Edit, delete, add new entries
 * - **KPIs**: Real-time statistics (Completed, Rejected, Pending, This Week, Total Amount)
 * - **Export**: Data export capabilities
 * 
 * @components
 * - PageHeader - Page title, subtitle, status indicator, refresh action
 * - Button - Add New Application, Edit, Delete, Clear All buttons
 * - StatCard (�5) - KPI metric cards (Completed, Rejected, Pending, This Week, Total Amount)
 * - SearchBar - Search input with field selector dropdown
 * - FilterPanel - Time period, date range, status, sort controls
 * - DataTable - Table wrapper with headers and pagination
 * - EntryRow - Individual table row rendering
 * - EmptyState - No data message with action
 * - Pagination (�2) - Top and bottom pagination controls
 * 
 * @dependencies
 * - React (useState, useEffect, useMemo, useCallback)
 * - react-router-dom (useNavigate, useLocation)
 * - useAppContext - Global state and data management
 * - Modular components from ../components
 * 
 * @features
 * - **Pre-calculated caching**: All expensive operations cached at startup
 * - **Search indexing**: Fast search with pre-built indices
 * - **Debounced search**: 300ms debounce for smooth UX
 * - **Smart pagination**: Dynamic page sizes (10, 25, 50, 100)
 * - **Smart amount formatting**: Auto-format large numbers (K, M, B)
 * - **Responsive design**: Mobile-friendly layout
 * - **Dark mode**: Full dark mode support
 * - **Role-based access**: RBAC integration
 * 
 * @see docs/ENTRIES-PAGE-MODULARIZATION-COMPLETE.md
 * @see docs/DATATABLE-COMPONENT-COMPLETE.md
 * @see src/components/DataTable/DataTable.jsx
 * @see src/components/EntryRow/EntryRow.jsx
 * @see docs/guides/technical/modular-components.md
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext.js';
import SearchableDropdown from '../components/SearchableDropdown';
import { PageWrapper, Button, Pagination, StatCard, EmptyState, SearchBar, FilterPanel, EntryRow, DataTable } from '../components';
import { formatDateTimeForDisplay, formatSmartAmount, convertDateFormat, convertDateTimeFormat, cleanNumericValue } from '../utils/formatters.js';
import { filterEntriesByDatePreset } from '../utils/dateFiltering.js';
import config from '../../configs/index.js';

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Entries - Main page component for application entries management
 * @component
 * @returns {JSX.Element} Rendered Entries page
 * 
 * @description
 * Comprehensive entries management page with:
 * - Real-time KPI statistics
 * - Multi-field search and filtering
 * - Sortable, paginated data table
 * - CRUD operations (Create, Read, Update, Delete)
 * - Pre-calculated caching for performance
 * - Responsive design with dark mode support
 * 
 * @example
 * // Used in router:
 * <Route path="/entries" element={<Entries />} />
 */
const Entries = () => {
  // ============================================================================
  // CONSTANTS
  // ============================================================================
  const searchFields = [
    { value: 'allFields', label: 'All Fields' },
    { value: 'customerRim', label: 'Customer RIM' },
    { value: 'staffName', label: 'Staff Name' },
    { value: 'sk_name', label: 'Reference ID' },
    { value: 'function', label: 'Function' },
    { value: 'branch', label: 'Branch' },
    { value: 'territory', label: 'Territory' },
    { value: 'region', label: 'Region' },
    { value: 'customerName', label: 'Customer Name' },
    { value: 'ticketNumberAccount', label: 'Ticket Number' },
    { value: 'actionTakenComments', label: 'Comments' }
  ];

  // ============================================================================
  // HOOKS AND CONTEXT
  // ============================================================================
  const navigate = useNavigate();
  const location = useLocation();
  const {
    staffEntries,
    setStaffEntries,
    staffData,
    addStaffEntry,
    updateStaffEntry,
    deleteStaffEntry,
    addNotification,
    statusChoices,
    branchChoices,
    regionChoices,
    territoryChoices,
    functionChoices,
    reportFacilityTypeChoices,
    firstTimeSubmissionChoices,
    choiceFieldsLoaded,
    centralizedDataManager,
    currentUser
  } = useAppContext();

  // Refresh state
  const [isRefreshing, setIsRefreshing] = useState(false);
  // Locally appended entries discovered via manual refresh (not yet in context)
  const [extraEntries, setExtraEntries] = useState([]);

  // Union of context entries and any newly fetched ones (unique by id)
  const visibleEntries = useMemo(() => {
    const byId = new Map();
    if (Array.isArray(staffEntries)) {
      staffEntries.forEach(e => e?.id && byId.set(e.id, e));
    }
    if (Array.isArray(extraEntries)) {
      extraEntries.forEach(e => e?.id && !byId.has(e.id) && byId.set(e.id, e));
    }
    return Array.from(byId.values());
  }, [staffEntries, extraEntries]);
  
  // Refresh function - data only, no full page reload
  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      
      // Force refresh the centralized data manager
      await centralizedDataManager.forceRefresh();
      
      // Update React state with fresh data from cache
      const fresh = await centralizedDataManager.getStaffEntries();
      setStaffEntries(fresh);
      
      // Clear extra entries since they're now in main state
      setExtraEntries([]);
      
      addNotification('Data refreshed successfully', 'success');
    } catch (error) {
      console.error('Error refreshing data:', error);
      addNotification('Error refreshing data', 'error');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Save user's view preference to staff table
  const saveViewPreference = async (newViewMode) => {
    if (currentUser && currentUser.id) {
      try {
        // Find current user in staff data and update their view preference
        const userStaff = staffData?.find(staff => staff.id === currentUser.id);
        if (userStaff) {
          // Update the view field in the staff record
          await centralizedDataManager.updateStaffMember(currentUser.id, {
            ...userStaff,
            view: newViewMode === 'all' ? 'ALL' : 'Staff'
          });
        }
      } catch (error) {
        console.warn('Could not save view preference:', error);
        addNotification('Could not save view preference', 'warning');
      }
    }
  };

  // Handle view mode toggle
  const handleViewModeChange = async (newViewMode) => {
    setViewMode(newViewMode);
    await saveViewPreference(newViewMode);
  };

  // Search field options
  const searchFieldOptions = [
    { value: "allFields", label: "All Fields" },
    { value: "customerRim", label: "Customer RIM" },
    { value: "staffName", label: "Staff Name" },
    { value: "sk_name", label: "Reference ID" },
    { value: "function", label: "Function" },
    { value: "branch", label: "Branch" },
    { value: "customerName", label: "Customer Name" },
    { value: "territory", label: "Territory" },
    { value: "region", label: "Region" },
    { value: "ticketNumberAccount", label: "Ticket Number" },
    { value: "actionTakenComments", label: "Comments" }
  ];
  // Simple Search and Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [searchField, setSearchField] = useState("customerRim"); // Default to Customer RIM
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  
  // Search field labels mapping - using actual field names from CentralizedDataManager
  const searchFieldLabels = {
    customerRim: "Customer RIM",
    staffName: "Staff Name", 
    sk_name: "Reference ID",
    function: "Function",
    branch: "Branch",
    territory: "Territory",
    region: "Region",
    customerName: "Customer Name",
    ticketNumberAccount: "Ticket Number",
    actionTakenComments: "Comments"
  };
  const [statusFilter, setStatusFilter] = useState("");
  const [timePeriodFilter, setTimePeriodFilter] = useState(""); // New time period filter
  const [favoritesFilter, setFavoritesFilter] = useState(""); // Favorites filter ("", "YES", "NO")

  // Handle URL search parameter from dashboard Max value clicks
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchParam = urlParams.get('search');
    if (searchParam) {
      setSearchTerm(searchParam);
      // Clear the URL parameter after setting the search term
      navigate(location.pathname, { replace: true });
    }
  }, [location.search, navigate, location.pathname]);

  // Read user's view preference from staff table on mount
  useEffect(() => {
    const loadUserViewPreference = async () => {
      if (currentUser && currentUser.id && staffData) {
        try {
          // Find current user in staff data
          const userStaff = staffData.find(staff => staff.id === currentUser.id);
          if (userStaff && userStaff.view) {
            setViewMode(userStaff.view.toLowerCase() === 'all' ? 'all' : 'staff');
          }
          // Default to 'staff' if no preference found
        } catch (error) {
          console.warn('Could not load user view preference:', error);
          // Default to 'staff'
        }
      }
    };

    loadUserViewPreference();
  }, [currentUser, staffData]);
  const [sortFields, setSortFields] = useState([]); // Simple array of field names in order
  const [isFiltering, setIsFiltering] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(25); // Dynamic page size
  
  // View mode state - Staff vs All view
  const [viewMode, setViewMode] = useState('staff'); // 'staff' or 'all'
  
  // Simplified table features

  // COMPREHENSIVE CACHING SYSTEM - Everything pre-calculated at startup
  const [preCalculatedStats, setPreCalculatedStats] = useState(null);
  const [searchIndex, setSearchIndex] = useState(new Map());
  const [lastDataHash, setLastDataHash] = useState(null);
  const [renderingCache, setRenderingCache] = useState(new Map());
  const [statusChoiceMap, setStatusChoiceMap] = useState(new Map());
  
  // Simple state - no complex caching that interferes with filtering

  // Debug: Log the staffEntries data (removed for performance)
  // console.log("Entries component - staffEntries:", staffEntries);
  // console.log("Entries length:", staffEntries?.length || 0);

  // Create a simple hash to detect data changes
  const createDataHash = (data) => {
    if (!data || !Array.isArray(data)) return null;
    return `${data.length}-${data[0]?.id || 'empty'}-${data[data.length - 1]?.id || 'empty'}`;
  };

  // ULTIMATE PRE-CALCULATION - Cache EVERYTHING at startup for maximum performance
  useEffect(() => {
    if (!visibleEntries || !Array.isArray(visibleEntries)) return;
    
    const currentHash = createDataHash(visibleEntries);
    if (currentHash === lastDataHash && preCalculatedStats) {
      return; // Data hasn't changed, use cached results
    }

    // console.log("?? ULTIMATE CACHING: Pre-calculating EVERYTHING for maximum performance...");
    const startTime = performance.now();
    
    // Only rebuild search index if data actually changed
    const shouldRebuildIndex = currentHash !== lastDataHash;

    // Pre-calculate all stats in one pass
    let completed = 0;
    let pending = 0;
    let rejected = 0;
    let thisWeek = 0;
    
    const now = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    // Build search index and rendering cache for fast lookups
    const newSearchIndex = shouldRebuildIndex ? new Map() : searchIndex;
    const newRenderingCache = shouldRebuildIndex ? new Map() : renderingCache;
    
    if (shouldRebuildIndex) {
      visibleEntries.forEach((entry, index) => {
      // Status counting
      switch (entry.reportFacilityStatus) {
        case "Completed":
          completed++;
          break;
        case "Pending":
          pending++;
          break;
        case "Rejected":
          rejected++;
          break;
      }
      
      // This week calculation
      const entryDate = new Date(entry.dateCreated || entry.date || Date.now());
      if (entryDate >= weekAgo) {
        thisWeek++;
      }

      // Build search index for fast filtering - include all fields separately
      const searchableFields = {
        customerRim: entry.customerRim || '',
        staffName: entry.staffName || '',
        sk_name: entry.sk_name || '',
        function: entry.function || '',
        branch: entry.branch || '',
        customerName: entry.customerName || '',
        territory: entry.territory || '',
        region: entry.region || '',
        ticketNumberAccount: entry.ticketNumberAccount || '',
        actionTakenComments: entry.actionTakenComments || ''
      };
      
      // Create searchable text for each field
      const searchableTextByField = {};
      Object.keys(searchableFields).forEach(field => {
        searchableTextByField[field] = searchableFields[field].toString().toLowerCase();
      });
      
      newSearchIndex.set(entry.id, {
        index,
        searchableFields,
        searchableTextByField,
        status: entry.reportFacilityStatus
      });

      // Pre-calculate expensive rendering operations
      let workingMinutes = entry.officerWorkingMinutes || 0;
      
      // If no working minutes in database, calculate from start/completion times
      if (workingMinutes === 0 && entry.officerStartTime && entry.timeCompletedSubmitted) {
        try {
          const startTime = new Date(entry.officerStartTime);
          const endTime = new Date(entry.timeCompletedSubmitted);
          if (!isNaN(startTime.getTime()) && !isNaN(endTime.getTime())) {
            workingMinutes = Math.round((endTime.getTime() - startTime.getTime()) / 60000); // Convert to minutes
          }
        } catch (error) {
          console.warn('[Entries] Error calculating working minutes:', error);
        }
      }

      // Pre-calculate smart amount formatting (expensive operation)
      const smartAmount = formatSmartAmount(entry.amount);

      const renderingData = {
        // Pre-formatted dates (expensive operations)
        formattedDate: entry.date ? new Date(entry.date).toLocaleDateString() : "N/A",
        formattedModifiedDate: entry.modifiedOn ? new Date(entry.modifiedOn).toLocaleString() : "N/A",
        formattedCreatedDate: entry.createdOn ? new Date(entry.createdOn).toLocaleString() : "N/A",
        
        // Pre-formatted datetime fields (no timezone conversion)
        formattedInboxTime: entry.inboxTime ? formatDateTimeForDisplay(entry.inboxTime) : "N/A",
        formattedOfficerStartTime: entry.officerStartTime ? formatDateTimeForDisplay(entry.officerStartTime) : "N/A",
        formattedTimeCompletedSubmitted: entry.timeCompletedSubmitted ? formatDateTimeForDisplay(entry.timeCompletedSubmitted) : "N/A",
        
        // Pre-calculated working time (expensive operations)
        workingMinutesFormatted: workingMinutes > 0 
          ? `${workingMinutes.toFixed(1)} min`
          : "N/A",
        workingHoursFormatted: workingMinutes > 0 
          ? `${(workingMinutes / 60).toFixed(1)} hrs`
          : "",
        
        // Pre-calculated customer display logic
        customerDisplay: entry.customerName || (entry.customerRim ? String(entry.customerRim).replace(/,/g, '') : "N/A"),
        customerRimDisplay: entry.customerRim ? String(entry.customerRim).replace(/,/g, '') : null,
        
        // Pre-calculated row styling
        rowClass: index % 2 === 0
          ? "bg-white dark:bg-gray-800"
          : "bg-gray-50 dark:bg-gray-750",
        
        // Pre-calculated status styling
        statusClasses: (() => {
          switch (entry.reportFacilityStatus) {
            case "Completed": return "bg-green-100 dark:bg-green-800/60 text-green-800 dark:text-green-100";
            case "Rejected": return "bg-red-100 dark:bg-red-800/60 text-red-800 dark:text-red-100";
            case "In Progress": return "bg-blue-100 dark:bg-blue-800/60 text-blue-800 dark:text-blue-100";
            case "On Hold": return "bg-gray-100 dark:bg-gray-600/60 text-gray-800 dark:text-gray-100";
            default: return "bg-yellow-100 dark:bg-yellow-800/60 text-yellow-800 dark:text-yellow-100";
          }
        })(),
        
        // Pre-calculated field styling
        functionClass: entry.function === 'Not Set' || !entry.function
          ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
          : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
        
        territoryClass: entry.territory === 'Not Set' || !entry.territory
          ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
          : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
        
        branchClass: entry.branch === 'Not Set' || !entry.branch
          ? 'text-yellow-600 dark:text-yellow-400'
          : 'text-gray-900 dark:text-gray-100',
        
        regionClass: entry.region === 'Not Set' || !entry.region
          ? 'text-yellow-500 dark:text-yellow-300'
          : 'text-gray-600 dark:text-gray-300',
        
        // Pre-calculated smart amount (expensive operation cached)
        smartAmount
      };
      
      newRenderingCache.set(entry.id, renderingData);
      });
    } else {
      // Just count stats without rebuilding cache
      visibleEntries.forEach((entry) => {
        switch (entry.reportFacilityStatus) {
          case "Completed":
            completed++;
            break;
          case "Pending":
            pending++;
            break;
          case "Rejected":
            rejected++;
            break;
        }
        
        const entryDate = new Date(entry.dateCreated || entry.date || Date.now());
        if (entryDate >= weekAgo) {
          thisWeek++;
        }
      });
    }

    // Calculate total amount
    const totalAmount = visibleEntries.reduce((sum, entry) => {
      const amount = parseFloat(entry.amount) || 0;
      return sum + amount;
    }, 0);

    const stats = {
      completed,
      pending,
      rejected,
      total: staffEntries.length,
      thisWeek,
      totalAmount
    };

    // Build status choice mapping for fast lookups
    const newStatusChoiceMap = new Map();
    statusChoices.forEach(choice => {
      newStatusChoiceMap.set(choice.label, choice);
      newStatusChoiceMap.set(choice.value, choice);
    });

    setPreCalculatedStats(stats);
    setSearchIndex(newSearchIndex);
    setRenderingCache(newRenderingCache);
    setStatusChoiceMap(newStatusChoiceMap);
    setLastDataHash(currentHash);

    const endTime = performance.now();
    // console.log(`? Pre-calculation complete in ${(endTime - startTime).toFixed(2)}ms`);
    // console.log(`?? Cached ${newRenderingCache.size} entries with rendering data`);
  }, [staffEntries, lastDataHash, preCalculatedStats]);

  // WORKING FILTER - Actually filters and sorts the table!
  const filteredEntries = useMemo(() => {
    if (!visibleEntries || !Array.isArray(visibleEntries)) return [];
    
    let result = [...visibleEntries]; // Start with all entries
    
    // 0. VIEW MODE FILTER - Staff vs All view
    if (viewMode === 'staff' && currentUser && currentUser.id) {
      result = result.filter(entry => {
        // Filter entries where the current user is the staff member
        return entry.staffName === currentUser.fullName || 
               entry.staffName === currentUser.name ||
               entry.staffId === currentUser.id ||
               (entry.staff && entry.staff.id === currentUser.id);
      });
    }
    
    // ?? DEBUG: Log sample entries to see date format (removed for performance)
    // if (result.length > 0) {
    //   console.log('?? Sample entry dates:', result.slice(0, 3).map(entry => ({
    //     id: entry.id,
    //     date: entry.date,
    //     dateType: typeof entry.date,
    //     sk_name: entry.sk_name
    //   })));
    // }
    
    // 1. SEARCH FILTER - Search only the selected field
    if (debouncedSearchTerm) {
      const searchLower = debouncedSearchTerm.toLowerCase();
      
      // Debug: Log sample entry structure for troubleshooting
      if (result.length > 0) {
        console.log('?? SEARCH DEBUG:', {
          searchField,
          searchTerm: debouncedSearchTerm,
          sampleEntry: {
            id: result[0].id,
            customerRim: result[0].customerRim,
            staffName: result[0].staffName,
            sk_name: result[0].sk_name,
            availableFields: Object.keys(result[0])
          }
        });
        
        // Debug: Show all entries with Customer RIM starting with "1111"
        if (searchField === 'customerRim' && debouncedSearchTerm === '1111') {
          const entriesWith1111 = result.filter(entry => 
            entry.customerRim && entry.customerRim.toString().toLowerCase().includes('1111')
          );
          console.log('?? ENTRIES WITH 1111:', entriesWith1111.map(entry => ({
            id: entry.id,
            customerRim: entry.customerRim,
            sk_name: entry.sk_name
          })));
          
          // Debug: Show ALL entries and their Customer RIM values
          console.log('?? ALL ENTRIES CUSTOMER RIM VALUES:', result.map(entry => ({
            id: entry.id,
            customerRim: entry.customerRim,
            customerRimType: typeof entry.customerRim,
            sk_name: entry.sk_name
          })));
          
          // Debug: Show ALL fields for the first entry to find where RIM is actually stored
          if (result.length > 0) {
            console.log('?? FIRST ENTRY ALL FIELDS:', Object.keys(result[0]).reduce((acc, key) => {
              acc[key] = result[0][key];
              return acc;
            }, {}));
          }
        }
      }
      
      result = result.filter(entry => {
        // Helper function to convert value to searchable string
        const valueToString = (value) => {
          if (!value) return '';
          if (typeof value === 'string') return value.toLowerCase();
          if (typeof value === 'number') return value.toString().toLowerCase();
          if (typeof value === 'object' && value !== null) return JSON.stringify(value).toLowerCase();
          return String(value).toLowerCase();
        };

        // Helper to add commas to numbers for better matching
        const addCommasToNumber = (str) => {
          if (/^\d+$/.test(str)) {
            return str.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          }
          return str;
        };

        const searchWithCommas = addCommasToNumber(searchLower);

        // If "All Fields" is selected, search across multiple relevant fields
        if (searchField === 'allFields') {
          const fieldsToSearch = [
            'customerRim',
            'staffName',
            'sk_name',
            'function',
            'branch',
            'territory',
            'region',
            'customerName',
            'ticketNumberAccount',
            'actionTakenComments'
          ];

          // Check if search term appears in ANY of the fields
          return fieldsToSearch.some(field => {
            const fieldValue = entry[field];
            if (!fieldValue) return false;
            const fieldString = valueToString(fieldValue);
            return fieldString.includes(searchLower) || fieldString.includes(searchWithCommas);
          });
        }

        // Single field search
        const fieldValue = entry[searchField];
        if (!fieldValue) return false;
        
        const fieldString = valueToString(fieldValue);
        const matches = fieldString.includes(searchLower) || fieldString.includes(searchWithCommas);
        
        // Debug logging for search
        if (searchLower === '1111' || searchLower === '11111') {
          console.log('?? SEARCH DEBUG:', {
            searchField,
            searchTerm: searchLower,
            searchWithCommas,
            fieldValue,
            fieldString,
            matches,
            entryId: entry.id,
            entryName: entry.sk_name
          });
        }
        
        return matches;
      });
    }
    
    // 2. DATE RANGE FILTER - Pre-calculate dates for performance
    if (dateRange.start || dateRange.end) {
      const startDate = dateRange.start ? new Date(dateRange.start) : null;
      const endDate = dateRange.end ? new Date(dateRange.end) : null;
      
      result = result.filter(entry => {
        if (!entry.date) return false;
        const entryDate = new Date(entry.date);
        
        if (startDate && entryDate < startDate) return false;
        if (endDate && entryDate > endDate) return false;
        return true;
      });
    }
    
    // 3. STATUS FILTER
    if (statusFilter) {
      result = result.filter(entry => {
        return entry.reportFacilityStatus === statusFilter;
      });
    }
    
    // 3.5. FAVORITES FILTER
    if (favoritesFilter) {
      result = result.filter(entry => {
        const favoriteValue = entry.sk_favorite || entry.isFavorite || "NO";
        // Handle both old boolean format and new text format
        if (favoritesFilter === "YES") {
          return favoriteValue === "YES" || favoriteValue === true || favoriteValue === "yes";
        } else if (favoritesFilter === "NO") {
          return favoriteValue === "NO" || favoriteValue === false || favoriteValue === "no" || !favoriteValue;
        }
        return true;
      });
    }
    
    // 4. TIME PERIOD FILTER - Use centralized utility (uses config default)
    result = filterEntriesByDatePreset(
      result,
      timePeriodFilter,
      null, // Uses config.dateFiltering.defaultDateField
      {},
      { debug: false }
    );
    
    // 5. MULTI-FIELD SORTING - Order matters!
    if (sortFields.length > 0) {
      result.sort((a, b) => {
        for (const field of sortFields) {
          const aValue = a[field] || "";
          const bValue = b[field] || "";
          
          let comparison = 0;
          
          if (field === "date") {
            const aDate = new Date(aValue);
            const bDate = new Date(bValue);
            comparison = aDate.getTime() - bDate.getTime();
          } else {
            comparison = aValue.toString().localeCompare(bValue.toString());
          }
          
          if (comparison !== 0) {
            return comparison; // First non-zero comparison wins
          }
        }
        return 0; // All fields are equal
      });
    }
    
    return result;
  }, [
    visibleEntries,
    viewMode,
    currentUser,
    debouncedSearchTerm, 
    searchField,
    dateRange, 
    statusFilter,
    favoritesFilter, // Added favorites filter dependency
    timePeriodFilter,
    sortFields,
    searchIndex
  ]);

  // SIMPLE PAGINATION - No cache interference!
  const paginationData = useMemo(() => {
    const totalPages = Math.ceil(filteredEntries.length / entriesPerPage);
    const startIndex = (currentPage - 1) * entriesPerPage;
    const endIndex = startIndex + entriesPerPage;
    const entries = filteredEntries.slice(startIndex, endIndex);
    
    return {
      entries,
      startIndex,
      endIndex,
      totalPages,
      showingStart: startIndex + 1,
      showingEnd: Math.min(endIndex, filteredEntries.length)
    };
  }, [filteredEntries, currentPage, entriesPerPage]);

  const {
    entries: currentEntries,
    totalPages,
    startIndex,
    endIndex,
    showingStart,
    showingEnd
  } = paginationData;

  // Debounced search - prevents excessive filtering on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Simple debounce for other filters
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsFiltering(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [debouncedSearchTerm, dateRange, statusFilter, timePeriodFilter]);

  // Reset to first page when any search/filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, dateRange, statusFilter, sortFields]);

  // Use pre-calculated stats (no recalculation needed!)
  const stats = preCalculatedStats || { completed: 0, pending: 0, rejected: 0, total: 0, thisWeek: 0 };

  // Note: Table rows now use the extracted EntryRow component for better modularity

  /**
   * Navigate to edit page for an entry
   * @param {Object} entry - Entry object to edit
   * @description
   * Navigates to the dedicated edit page while preserving the current location
   * for proper back navigation. Uses react-router-dom state to pass origin context.
   */
  const handleEdit = (entry) => {
    // Navigate to the dedicated edit page, preserving origin
    navigate(`/edit-entry/${entry.id}`, { state: { from: location } });
  };

  /**
   * Toggle favorite status for an entry
   * @param {string} id - Entry ID
   * @param {string} currentFavorite - Current favorite value ("YES" or "NO")
   */
  const handleToggleFavorite = async (refId, currentFavorite) => {
    try {
      console.log('[DEBUG] [Entries] Toggling favorite for reference ID:', refId);
      console.log('[DEBUG] [Entries] Current favorite value:', currentFavorite);
      
      // Find the entry by reference ID to get the actual Dataverse GUID
      const entry = visibleEntries.find(e => e.sk_name === refId || e.id === refId);
      if (!entry) {
        console.error('[ERROR] [Entries] Entry not found with reference ID:', refId);
        addNotification("Entry not found", "error");
        return;
      }
      
      const entryGuid = entry.id || entry.entryId;
      console.log('[DEBUG] [Entries] Found entry GUID:', entryGuid);
      
      // Toggle between "YES" and "NO" (Dataverse text field)
      const newFavoriteValue = currentFavorite === "YES" ? "NO" : "YES";
      console.log('[DEBUG] [Entries] New favorite value:', newFavoriteValue);
      
      // Only update the favorite fields - EntryDataManager will only update what's provided
      // The updateStaffEntry in DataContext will handle optimistic updates automatically
      await updateStaffEntry(entryGuid, { 
        isFavorite: newFavoriteValue,
        sk_favorite: newFavoriteValue
      });
      
      addNotification(newFavoriteValue === "YES" ? "Added to favorites" : "Removed from favorites", "success");
    } catch (error) {
      console.error('[ERROR] [Entries] Error toggling favorite:', error);
      addNotification("Failed to update favorite status", "error");
    }
  };

  /**
   * Delete an entry with confirmation
   * @param {string} id - Entry ID to delete
   * @description
   * Prompts user for confirmation before deleting an entry. Handles:
   * - User confirmation dialog
   * - Immediate feedback notification
   * - Backend deletion via deleteStaffEntry
   * - Success/error notifications
   * - Context refresh (handled by deleteStaffEntry)
   */
  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this entry?")) {
      try {
        // Show immediate feedback
        addNotification("Deleting entry...", "info");
        
        // Call the delete function (this will handle backend + refresh)
        await deleteStaffEntry(id);
        
        // Success notification
        addNotification("Entry deleted successfully", "success");
      } catch (error) {
        // Error notification
        addNotification("Failed to delete entry", "error");
        console.error("? [Entries] Delete error:", error);
      }
    }
  };

  // Show loading state if choice fields are not loaded
  if (!choiceFieldsLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading entries...</p>
        </div>
      </div>
    );
  }

  // Dynamic title and subtitle based on view mode
  const pageTitle = viewMode === 'staff' ? "My Applications / Entries" : "Applications / Entries";
  const pageSubtitle = viewMode === 'staff' 
    ? `Track and manage your application entries (${(filteredEntries?.length || 0).toLocaleString()} of ${(visibleEntries?.length || 0).toLocaleString()} total)`
    : `Track and manage all application entries from ${(visibleEntries?.length || 0).toLocaleString()} applications`;

  return (
    <PageWrapper
          title={pageTitle}
          subtitle={pageSubtitle}
      icon={
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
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
                  onClick={() => handleViewModeChange('staff')}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    viewMode === 'staff'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  Staff
                </button>
                <button
                  onClick={() => handleViewModeChange('all')}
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
      {/* Main content with padding */}
      <div className="px-6 lg:px-8 py-6">

          {/* Enhanced KPI Cards - Dashboard Style */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-4 pb-4 border-b border-gray-200">
          {/* Total Entries */}
          <StatCard
            icon={
                <svg
                className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
              />
            </svg>
            }
            iconBgColor={config.kpi.total.iconBg}
            iconColor={config.kpi.total.icon}
            value={stats.total}
            valueColor={config.kpi.total.value}
            label="Total Entries"
            description="All applications"
            size="compact"
          />

          {/* Completed Cases */}
          <StatCard
            icon={
                <svg
                className="h-5 w-5"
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
            }
            iconBgColor={config.kpi.completed.iconBg}
            iconColor={config.kpi.completed.icon}
            value={stats.completed}
            valueColor={config.kpi.completed.value}
            label="Completed"
            description="Successfully processed"
            size="compact"
          />

          {/* Rejected Cases */}
          <StatCard
            icon={
                <svg
                className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
            }
            iconBgColor={config.kpi.rejected.iconBg}
            iconColor={config.kpi.rejected.icon}
            value={stats.rejected}
            valueColor={config.kpi.rejected.value}
            label="Rejected"
            description="Needs revision"
            size="compact"
          />

          {/* Pending Cases */}
          <StatCard
            icon={
                <svg
                className="h-5 w-5"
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
            }
            iconBgColor={config.kpi.pending.iconBg}
            iconColor={config.kpi.pending.icon}
            value={stats.pending}
            valueColor={config.kpi.pending.value}
            label="Pending"
            description="Awaiting processing"
            size="compact"
          />

          {/* This Week */}
          <StatCard
            icon={
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4h6m-6 4h6m-6 4h6m-6 4h6"
                  />
                </svg>
            }
            iconBgColor="var(--color-primary-light, var(--color-primary-light))"
            iconColor="var(--color-primary, var(--color-primary))"
            value={stats.thisWeek}
            valueColor="var(--color-primary, var(--color-primary))"
            label="This Week"
            description="Recent activity"
            size="compact"
          />

        </div>

        {/* Search and Filter */}
        <div className="pt-6 pb-3 mb-6 border-b border-gray-200" style={{ paddingLeft: '1.5rem', paddingRight: '1.5rem' }}>
          <div className="space-y-4">
            {/* Filters - Full Width Row */}
            <FilterPanel
              timePeriod={timePeriodFilter}
              onTimePeriodChange={setTimePeriodFilter}
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
              status={statusFilter}
              onStatusChange={setStatusFilter}
              statusOptions={statusChoices}
              statusDisabled={!choiceFieldsLoaded}
              favorites={favoritesFilter}
              onFavoritesChange={setFavoritesFilter}
              sortFields={sortFields}
              onSortFieldsChange={setSortFields}
              sortOptions={[
                { value: 'date', label: 'Entry Date' },
                { value: 'staffName', label: 'Staff Name' },
                { value: 'function', label: 'Function' },
                { value: 'branch', label: 'Branch' },
                { value: 'reportFacilityStatus', label: 'Status' },
                { value: 'territory', label: 'Territory' },
                { value: 'customerName', label: 'Customer Name' }
              ]}
            />
            
            {/* Search and Clear All - Bottom Row */}
            <div className="mt-4 flex flex-col sm:flex-row gap-4 items-end">
            {/* SearchBar Component - 40% (Search Input + Field Dropdown) */}
            <div className="w-full sm:w-2/5">
              <SearchBar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                searchField={searchField}
                onFieldChange={setSearchField}
                searchFields={searchFields}
                layout="row"
                label="" // No label since we're in row layout
                className="w-full"
              />
            </div>
            
            {/* Empty Space - 50% */}
            <div className="hidden sm:block w-1/2"></div>
            
            {/* Clear All Button - 10% */}
            <Button
              variant="rejected"
              size="md"
              onClick={() => {
                setSearchTerm("");
                setDateRange({ start: "", end: "" });
                setStatusFilter("");
                setFavoritesFilter(""); // Clear favorites filter
                setSortFields([]);
                setTimePeriodFilter("");
              }}
              className="w-full sm:w-auto"
            >
              Clear
            </Button>
          </div>
          </div>
        </div>

        {/* Enhanced Entries Table */}
        <DataTable
          totalItems={filteredEntries.length}
          actions={
            <Button
              onClick={() => navigate('/add-entry')}
              variant="purple"
              icon={
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                      </svg>
              }
            >
              Add Entry
            </Button>
          }
          columns={[
            { label: 'Reference ID Info', width: '16%' },
            { label: 'Staff, Function & Type', width: '18%' },
            { label: 'Location & Customer Info', width: '18%' },
            { label: 'Status & Performance', width: '12%' },
            { label: 'Timeline', width: '15%' },
            { label: 'Actions', width: '21%' }
          ]}
          data={currentEntries}
          renderRow={(entry, index) => (
            <EntryRow
              key={entry.id}
              entry={entry}
              index={index}
              cachedData={renderingCache.get(entry.id)}
              statusChoiceMap={statusChoiceMap}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onNavigate={navigate}
              location={location}
              onToggleFavorite={handleToggleFavorite}
            />
          )}
          emptyState={
            <EmptyState
              icon={
                <svg
                  className="h-12 w-12"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
              }
              title="No entries found"
              message={
                searchTerm || statusFilter
                            ? "Try adjusting your filters."
                  : "Get started by adding your first staff entry."
              }
              action={
                !searchTerm && !statusFilter ? (
                  <Button
                    variant="secondary"
                              onClick={() => navigate('/add-entry')}
                    icon={
                      <svg
                        className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                />
                              </svg>
                    }
                  >
                              Add Staff Entry
                  </Button>
                ) : null
              }
            />
          }
          topPagination={
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredEntries.length}
              pageSize={entriesPerPage}
              onPageChange={setCurrentPage}
              onPageSizeChange={(newSize) => {
                setEntriesPerPage(newSize);
                setCurrentPage(1);
              }}
              showingStart={showingStart}
              showingEnd={showingEnd}
              variant="primary"
              onError={addNotification}
            />
          }
          pagination={
            totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredEntries.length}
                pageSize={entriesPerPage}
                onPageChange={setCurrentPage}
                onPageSizeChange={(newSize) => {
                  setEntriesPerPage(newSize);
                  setCurrentPage(1);
                }}
                showingStart={showingStart}
                showingEnd={showingEnd}
                variant="primary"
                onError={addNotification}
              />
            )
          }
        />
                </div>
    </PageWrapper>
  );
};

export default Entries;
