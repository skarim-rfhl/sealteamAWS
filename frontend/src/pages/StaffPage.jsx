/**
 * @file StaffPage.jsx - Personal staff workspace with task management and time tracking
 * @purpose Provide staff members with a dedicated workspace to manage multiple tasks simultaneously
 * 
 * @description
 * The Staff Page is a personal workspace for staff members to manage their active tasks.
 * It features automatic time tracking, multi-task management, and seamless task switching.
 * 
 * Key features:
 * - Multi-tab interface (Main tabs: Tasks, Performance, Schedule, Settings)
 * - Task sub-tabs within Tasks (each task = separate entry being worked on)
 * - Automatic time tracking (only 1 task active at a time)
 * - Auto-save to Dataverse (sk_tasks field in staff table)
 * - Pause/resume functionality when switching between tasks
 * - Persists across page refreshes and devices (stored in Dataverse)
 * 
 * @component StaffPage
 * @dependencies
 * - React (hooks: useState, useEffect, useMemo, useCallback)
 * - useAppContext (for current user and data access)
 * - PageWrapper (for consistent page layout)
 * 
 * @dataFlow
 * 1. Load current user's active tasks from staff table (sk_tasks field)
 * 2. Parse JSON array of active tasks
 * 3. Display as sub-tabs within Tasks main tab
 * 4. Active task = timer running, auto-saves on any change
 * 5. Switch tasks = pause current, resume clicked task
 * 6. Complete task = save to entries table, remove from sk_tasks
 * 
 * @storage
 * Staff table field: sk_tasks (text, stores JSON)
 * Format:
 * {
 *   "activeTasks": [
 *     {
 *       "id": "temp_uuid",
 *       "referenceId": null,
 *       "status": "active" | "paused",
 *       "startTime": "2025-10-14T10:30:00Z",
 *       "lastActiveTime": "2025-10-14T11:15:00Z",
 *       "accumulatedSeconds": 2700, // Track in seconds to preserve precision
 *       "formData": { ...all entry fields... },
 *       "timeSegments": [
 *         { "start": "10:30:00", "end": "11:15:00", "seconds": 2700 }
 *       ]
 *     }
 *   ]
 * }
 * 
 * @see docs/guides/technical/react-patterns.md
 * @see src/pages/AddEntry.jsx - Similar form structure
 */

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useAppContext } from '../hooks/useAppContext.js';
import { PageWrapper, Button, Card, FormSection, FormGrid, DateInput, SmartTimeInput, Input, ConfirmModal, GridCell, GridProvider } from '../components';
import SearchableDropdown from '../components/SearchableDropdown';
import RelationshipFilteredDropdown from '../components/RelationshipFilteredDropdown';
import DynamicRelationshipField from '../components/DynamicRelationshipField';
import AutocompleteInput from '../components/AutocompleteInput';
import { getPrimaryColor } from '../theme';
// Removed createStaffEntry import - using addStaffEntry from useAppContext instead
import config from '../../configs/index.js';

// ============================================================================
// COMPONENT: StaffPage
// ============================================================================

const StaffPage = () => {
  const {
    currentUser,
    staffData,
    staffEntries,
    addNotification,
    statusChoices,
    branchChoices,
    regionChoices,
    territoryChoices,
    functionChoices,
    reportFacilityTypeChoices,
    firstTimeSubmissionChoices,
    currencyTypeChoices,
    fieldRelationships,
    addStaffEntry,
  } = useAppContext();

  // Main tab state
  const [activeMainTab, setActiveMainTab] = useState('grid');

  // Task management state
  const [activeTasks, setActiveTasks] = useState([]);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Supervisor section state
  const [supervisorSectionExpanded, setSupervisorSectionExpanded] = useState(false);

  // Timer state
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [lastSaveTime, setLastSaveTime] = useState(Date.now());

  // Two-tier tab state
  const [selectedFunction, setSelectedFunction] = useState(null);
  
  // Grid keyboard navigation state
  const [focusedCell, setFocusedCell] = useState({ rowIndex: 0, colIndex: 1 }); // Start at Function column (skip Timer)
  const [isKeyboardNavigating, setIsKeyboardNavigating] = useState(false);
  
  // Cell range selection state
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectionEnd, setSelectionEnd] = useState(null);
  
  // Copy/paste state
  const [copiedData, setCopiedData] = useState(null);
  
  // Undo/redo state
  const [actionHistory, setActionHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [maxHistorySize] = useState(20);
  
  // Single dropdown open state - centralized management
  const [openDropdown, setOpenDropdown] = useState(null); // { rowIndex, colIndex }
  const dropdownJustClosedRef = useRef(false); // Prevent immediate re-open after close
  
  // Arrow key navigation throttle
  const lastArrowKeyTime = useRef(0);
  const ARROW_KEY_THROTTLE_MS = 75; // 75ms delay between moves (feels natural)
  
  // Single row selection state (for easy row focusing)
  const [focusedRowIndex, setFocusedRowIndex] = useState(0); // Index of focused row
  
  // Centralized column configuration - percentages for responsive behavior
  const DEFAULT_COLUMN_CONFIG = {
    0: { label: "Timer", ratio: 4, minRatio: 2, maxRatio: 8 },
    1: { label: "Function", ratio: 8, minRatio: 3, maxRatio: 15 },
    2: { label: "Report Type", ratio: 8, minRatio: 3, maxRatio: 15 },
    3: { label: "Territory", ratio: 5.5, minRatio: 3, maxRatio: 15 },
    4: { label: "Branch", ratio: 6.5, minRatio: 3, maxRatio: 15 },
    5: { label: "Region", ratio: 6.5, minRatio: 3, maxRatio: 15 },
    6: { label: "Status", ratio: 5, minRatio: 3, maxRatio: 15 },
    7: { label: "RIM #", ratio: 6, minRatio: 2, maxRatio: 15 },
    8: { label: "Customer Name", ratio: 8, minRatio: 3, maxRatio: 20 },
    9: { label: "Ticket #", ratio: 8.5, minRatio: 3, maxRatio: 15 },
    10: { label: "Amount", ratio: 5.5, minRatio: 3, maxRatio: 15 },
    11: { label: "Currency", ratio: 5, minRatio: 3, maxRatio: 15 },
    12: { label: "First Time", ratio: 3.25, minRatio: 3, maxRatio: 15 },
    13: { label: "Comments", ratio: 15, minRatio: 3, maxRatio: 25 },
    14: { label: "Inbox Date/Time", ratio: 5.25, minRatio: 3, maxRatio: 15 }
  };
  
  // Container width and column ratios state
  const [containerWidth, setContainerWidth] = useState(1200); // Default width
  const [columnRatios, setColumnRatios] = useState(() => {
    const ratios = {};
    Object.keys(DEFAULT_COLUMN_CONFIG).forEach(key => {
      ratios[key] = DEFAULT_COLUMN_CONFIG[key].ratio; // Start with base ratios
    });
    return ratios;
  });
  
  // Table container ref for ResizeObserver
  const tableContainerRef = useRef(null);
  
  // Track container width changes with ResizeObserver
  useEffect(() => {
    if (!tableContainerRef.current) return;
    
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const width = entry.contentRect.width;
        setContainerWidth(width);
      }
    });
    
    // Set initial width
    const initialWidth = tableContainerRef.current.offsetWidth;
    if (initialWidth > 0) {
      setContainerWidth(initialWidth);
    }
    
    resizeObserver.observe(tableContainerRef.current);
    
    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Invalid cells state for visual feedback
  const [invalidCells, setInvalidCells] = useState(new Set());

  // Row heights state - default to 32px (2rem)
  const [rowHeights, setRowHeights] = useState(() => {
    const heights = {};
    // Initialize with default height for existing rows
    return heights;
  });

  // Default row height
  const DEFAULT_ROW_HEIGHT = 80; // 5rem in pixels

  // Confirmation modal states
  const [showAddTaskConfirm, setShowAddTaskConfirm] = useState(false);
  const [showCompleteTaskConfirm, setShowCompleteTaskConfirm] = useState(false);
  const [showDeleteTaskConfirm, setShowDeleteTaskConfirm] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Refs for text inputs to allow direct focusing
  const textInputRefs = useRef({});
  
  // Centralized dropdown state management - only one dropdown can be open at a time
  const handleDropdownOpen = (rowIndex, colIndex) => {
    // Close any existing dropdown first
    
    // Blur all text inputs when dropdown opens
    blurAllTextInputs();
    
    // Set the new dropdown as open
    setOpenDropdown({ rowIndex, colIndex });
  };
  
  const handleDropdownClose = () => {
    setOpenDropdown(null);
    // Set flag to prevent immediate re-open
    dropdownJustClosedRef.current = true;
    // Clear flag after short delay
    setTimeout(() => {
      dropdownJustClosedRef.current = false;
    }, 50); // 50ms debounce (faster!)
  };

  // Helper function to blur all text inputs
  const blurAllTextInputs = () => {
    Object.values(textInputRefs.current).forEach(inputRef => {
      if (inputRef && document.activeElement === inputRef) {
        inputRef.blur();
      }
    });
  };

  // Single row selection functions
  const selectRow = (rowIndex, event) => {
    event?.stopPropagation();
    setFocusedRowIndex(rowIndex);
    // Also switch to this task if it exists
    if (activeTasks[rowIndex]) {
      handleSwitchTask(activeTasks[rowIndex].id);
    }
  };

  // Get the focused task for button actions
  const getFocusedTask = () => {
    return activeTasks[focusedRowIndex] || null;
  };

  // Sync focused row with active task
  useEffect(() => {
    if (activeTaskId && activeTasks.length > 0) {
      const activeIndex = activeTasks.findIndex(task => task.id === activeTaskId);
      if (activeIndex !== -1 && activeIndex !== focusedRowIndex) {
        setFocusedRowIndex(activeIndex);
      }
    }
  }, [activeTaskId, activeTasks, focusedRowIndex]);
  
  // Load column ratios from localStorage
  const loadColumnRatios = () => {
    try {
      const saved = localStorage.getItem('staffPage_columnRatios');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge with default config to ensure all columns exist
        const defaultRatios = {};
        Object.keys(DEFAULT_COLUMN_CONFIG).forEach(key => {
          defaultRatios[key] = DEFAULT_COLUMN_CONFIG[key].ratio;
        });
        setColumnRatios({ ...defaultRatios, ...parsed });
      }
    } catch (e) {
      console.warn('Failed to load column ratios:', e);
    }
  };

  // Note: Removed viewport resize handler - using fixed pixel widths for Excel-style behavior
  
  // Save column ratios to localStorage
  const saveColumnRatios = (newRatios) => {
    try {
      localStorage.setItem('staffPage_columnRatios', JSON.stringify(newRatios));
    } catch (e) {
      console.warn('Failed to save column ratios:', e);
    }
  };

  // Reset columns to default ratios
  const resetColumnsToDefault = () => {
    if (!window.confirm('Reset all columns to their default widths? This cannot be undone.')) {
      return;
    }
    const defaultRatios = {};
    Object.keys(DEFAULT_COLUMN_CONFIG).forEach(key => {
      defaultRatios[key] = DEFAULT_COLUMN_CONFIG[key].ratio;
    });
    setColumnRatios(defaultRatios);
    saveColumnRatios(defaultRatios);
  };

  // Load row heights from localStorage
  const loadRowHeights = () => {
    try {
      const saved = localStorage.getItem('staffPage_rowHeights');
      if (saved) {
        const parsed = JSON.parse(saved);
        setRowHeights(parsed);
      }
    } catch (e) {
      console.warn('Failed to load row heights:', e);
    }
  };

  // Save row heights to localStorage
  const saveRowHeights = (newHeights) => {
    try {
      localStorage.setItem('staffPage_rowHeights', JSON.stringify(newHeights));
    } catch (e) {
      console.warn('Failed to save row heights:', e);
    }
  };
  
  // Handle column resize - Excel-style with ratios (only affects 2 adjacent columns)
  const handleColumnResize = (colIndex, pixelDelta) => {
    const config = DEFAULT_COLUMN_CONFIG[colIndex];
    if (!config) return;
    
    // Use container width, fallback to 1200 if not available
    const currentContainerWidth = containerWidth || 1200;
    
    // Convert pixel delta to ratio delta based on container width
    const ratioDelta = (pixelDelta / currentContainerWidth) * 100;
    const currentRatio = columnRatios[colIndex];
    const newRatio = currentRatio + ratioDelta;
    const clampedRatio = Math.max(config.minRatio, Math.min(config.maxRatio, newRatio));
    
    // Find the next column to adjust (the column to the right)
    const nextColIndex = colIndex + 1;
    const nextConfig = DEFAULT_COLUMN_CONFIG[nextColIndex];
    
    if (!nextConfig) {
      // If there's no next column, just resize the current one
      const newRatios = { ...columnRatios, [colIndex]: clampedRatio };
      setColumnRatios(newRatios);
      saveColumnRatios(newRatios);
      return;
    }
    
    // Calculate the new ratio for the next column
    const nextCurrentRatio = columnRatios[nextColIndex];
    const ratioDifference = clampedRatio - currentRatio;
    const nextNewRatio = nextCurrentRatio - ratioDifference;
    const nextClampedRatio = Math.max(
      nextConfig.minRatio, 
      Math.min(nextConfig.maxRatio, nextNewRatio)
    );
    
    // If the next column can't accommodate the full difference, 
    // adjust the current column's final ratio
    const actualDifference = nextCurrentRatio - nextClampedRatio;
    const finalCurrentRatio = currentRatio + actualDifference;
    
    // Update both columns
    const newRatios = { 
      ...columnRatios, 
      [colIndex]: Math.max(config.minRatio, Math.min(config.maxRatio, finalCurrentRatio)),
      [nextColIndex]: nextClampedRatio
    };
    
    setColumnRatios(newRatios);
    saveColumnRatios(newRatios);
  };
  
  // Render row selection header

  // Render resizable column header
  const renderResizableHeader = (colIndex, alignment = 'text-left', isLast = false) => {
    const config = DEFAULT_COLUMN_CONFIG[colIndex];
    if (!config) return null;
    
    return (
      <th 
        className={`px-2 py-2 ${alignment} text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-b border-gray-300 relative`}
        style={{ width: getColumnWidth(colIndex) }}
      >
        {config.label}
        {!isLast && (
          <div
            className="absolute top-0 right-0 w-1 h-full bg-transparent hover:bg-blue-500 cursor-col-resize opacity-0 hover:opacity-100 transition-opacity"
            onMouseDown={(e) => handleHeaderMouseDown(e, colIndex)}
             title={`Drag to resize column (${config.minRatio}-${config.maxRatio}%)`}
          />
        )}
      </th>
    );
  };
  
  // Get percentage width for a specific column (responsive)
  const getColumnWidth = (colIndex) => {
    const ratio = columnRatios[colIndex] || DEFAULT_COLUMN_CONFIG[colIndex]?.ratio || 8;
    return `${ratio}%`; // Use simple percentage, let CSS handle borders
  };

  // Get row height for a specific row
  const getRowHeight = (rowIndex) => {
    return rowHeights[rowIndex] || DEFAULT_ROW_HEIGHT;
  };

  // Handle row height resize
  const handleRowMouseDown = (rowIndex, e) => {
    e.preventDefault();
    e.stopPropagation();

    const startY = e.clientY;
    const startHeight = getRowHeight(rowIndex);

    const handleMouseMove = (e) => {
      const deltaY = e.clientY - startY;
      const newHeight = Math.max(24, startHeight + deltaY); // Min height 24px
      
      const newHeights = {
        ...rowHeights,
        [rowIndex]: newHeight
      };
      
      setRowHeights(newHeights);
      saveRowHeights(newHeights);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  
  // Helper function to render resize handle
  const renderResizeHandle = (colIndex, isLastColumn = false) => {
    if (isLastColumn) return null;
    
    return (
      <div
        className="absolute top-0 right-0 w-1 h-full bg-transparent hover:bg-blue-500 cursor-col-resize opacity-0 hover:opacity-100 transition-opacity z-10"
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleHeaderMouseDown(e, colIndex);
        }}
         title={`Drag to resize column (${DEFAULT_COLUMN_CONFIG[colIndex]?.minRatio || 3}-${DEFAULT_COLUMN_CONFIG[colIndex]?.maxRatio || 15}%)`}
      />
    );
  };

  // Render table cell with fixed pixel width and full-height resize handle
  const renderTableCell = (index, colIndex, children, additionalClasses = "", isLastColumn = false) => {
    return (
      <td 
        className={getCellClassName(index, colIndex, `border-r border-b border-gray-300 p-0 relative ${additionalClasses}`)}
        data-row={index}
        data-col={colIndex}
        style={{ width: getColumnWidth(colIndex) }}
        onClick={(e) => { 
          e.stopPropagation(); 
          
          // Handle selection logic in click instead of mouse down
          if (e.shiftKey && selectionStart) {
            // Shift+Click extends selection
            setSelectionEnd({ rowIndex: index, colIndex });
          } else {
            // Normal click starts new selection
            setSelectionStart({ rowIndex: index, colIndex });
            setSelectionEnd({ rowIndex: index, colIndex });
          }
          
          selectCell(index, colIndex, e); 
        }}
        onDoubleClick={(e) => { e.stopPropagation(); focusCell(index, colIndex); }}
      >
        {children}
        {renderResizeHandle(colIndex, isLastColumn)}
      </td>
    );
  };
  
  // Handle header mouse down for column resizing
  const handleHeaderMouseDown = (e, colIndex) => {
    e.preventDefault();
    e.stopPropagation();
    
    const startX = e.clientX;
    const startRatio = columnRatios[colIndex];
    
    const handleMouseMove = (e) => {
      const pixelDelta = e.clientX - startX;
      handleColumnResize(colIndex, pixelDelta);
    };
    
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  // Main tabs configuration (REMOVED EMOJIS - using text only)
  const mainTabs = [
    { id: 'grid', label: 'Grid' },
    { id: 'performance', label: 'Performance' },
    { id: 'schedule', label: 'Schedule' },
    { id: 'settings', label: 'Settings' },
  ];

  // ============================================================================
  // DATAVERSE INTEGRATION
  // ============================================================================

  // Load active tasks from localStorage first, then Dataverse
  const loadActiveTasks = async () => {
    try {
      setIsLoading(true);

      if (!currentUser || !staffData) {
        setActiveTasks([]);
        setIsLoading(false);
        return;
      }

      // Try localStorage first (most recent)
      const loadFromLocalStorage = () => {
        try {
          const savedTasks = localStorage.getItem('staffWorkspace_tasks');
          if (savedTasks) {
            const draft = JSON.parse(savedTasks);
            const savedTime = new Date(draft.savedAt);
            const now = new Date();
            const hoursSinceSave = (now - savedTime) / (1000 * 60 * 60);
            
            // Only load localStorage draft if it's less than 24 hours old
            if (hoursSinceSave < 24 && draft.activeTasks) {
              return draft.activeTasks;
            }
          }
        } catch (error) {
          console.error('[StaffPage] Error loading from localStorage:', error);
        }
        return null;
      };

      // Try Dataverse as fallback
      const loadFromDataverse = () => {
        try {
          // Find current user in staff data
          const currentStaff = staffData.find(staff => 
            staff.sk_name === currentUser.fullName || 
            staff.sk_name === currentUser.name ||
            staff.id === currentUser.id
          );

          if (!currentStaff) {
            return null;
          }

          // Parse sk_tasks field
          const tasksJson = currentStaff.sk_tasks || currentStaff.tasks;
          
          if (tasksJson) {
            const tasksData = JSON.parse(tasksJson);
            const tasks = tasksData.activeTasks || [];
            return tasks;
          }
        } catch (error) {
          console.error('[StaffPage] Error loading from Dataverse:', error);
        }
        return null;
      };

      // Load tasks (localStorage first, then Dataverse)
      let tasks = loadFromLocalStorage();
      if (!tasks) {
        tasks = loadFromDataverse();
      }

      if (tasks && tasks.length > 0) {
        setActiveTasks(tasks);
        
        // Set first active task as current, or first task if none active
        const activeTask = tasks.find(t => t.status === 'active');
        if (activeTask) {
          setActiveTaskId(activeTask.id);
          // Calculate elapsed time since last active
          if (activeTask.lastActiveTime) {
            const elapsed = Math.floor((Date.now() - new Date(activeTask.lastActiveTime).getTime()) / 1000);
            setTimerSeconds(elapsed);
          }
        } else if (tasks.length > 0) {
          setActiveTaskId(tasks[0].id);
          // Initialize timer with accumulated time for paused/completed tasks
          const firstTask = tasks[0];
          if (firstTask.accumulatedSeconds) {
            setTimerSeconds(firstTask.accumulatedSeconds);
          }
        }
      } else {
        setActiveTasks([]);
      }

      setIsLoading(false);
    } catch (error) {
      console.error('[StaffPage] Error loading active tasks:', error);
      addNotification('Error loading active tasks', 'error');
      setActiveTasks([]);
      setIsLoading(false);
    }
  };

  // Load active tasks from Dataverse on mount
  useEffect(() => {
    loadActiveTasks();
  }, [currentUser, staffData]);

  // Save active tasks to Dataverse (debounced)
  const saveActiveTasks = useCallback(async (tasks) => {
    try {
      if (!currentUser || !staffData) {
        return;
      }

      const currentStaff = staffData.find(staff => 
        staff.sk_name === currentUser.fullName || 
        staff.sk_name === currentUser.name ||
        staff.id === currentUser.id
      );

      if (!currentStaff) {
        return;
      }

      // Build JSON payload
      const tasksJson = JSON.stringify({
        activeTasks: tasks,
        lastUpdated: new Date().toISOString()
      });

      // Save to Dataverse sk_tasks field
      const staffTableLogicalName = config.tables.staffManagement;
      const tasksFieldLogicalName = "sk_tasks"; // Hardcoded based on screenshot
      
      // Get the GUID primary key - use the correct field name
      const staffId = currentStaff.sk_staff_managementid;
      
      if (!staffId) {
        console.error('[StaffPage] Cannot save: Staff GUID not found in staff record. Available keys:', Object.keys(currentStaff));
        console.error('[StaffPage] Current staff record:', currentStaff);
        addNotification('Error: Staff ID (GUID) not found', 'error');
        return;
      }


      await Xrm.WebApi.updateRecord(staffTableLogicalName, staffId, {
        [tasksFieldLogicalName]: tasksJson
      });

      setLastSaveTime(Date.now());
      
    } catch (error) {
      console.error('[StaffPage] Error saving tasks:', error);
      addNotification('Error saving tasks', 'error');
    }
  }, [currentUser, staffData, addNotification]);

  // Auto-save to localStorage immediately, Dataverse on navigation
  useEffect(() => {
    if (activeTasks.length === 0) return;

    // Save to localStorage immediately for instant persistence
    const saveToLocalStorage = () => {
      const formState = {
        activeTasks: activeTasks,
        savedAt: new Date().toISOString()
      };
      localStorage.setItem('staffWorkspace_tasks', JSON.stringify(formState));
    };

    // Save immediately to localStorage
    saveToLocalStorage();

    // Also save to Dataverse with debounce (less frequent)
    const debounceTimer = setTimeout(() => {
      saveActiveTasks(activeTasks);
    }, 5000); // 5 second debounce for Dataverse

    return () => clearTimeout(debounceTimer);
  }, [activeTasks, saveActiveTasks]);

  // Save to Dataverse when user navigates away
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (activeTasks.length > 0) {
        // Save to Dataverse before leaving
        saveActiveTasks(activeTasks);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [activeTasks, saveActiveTasks]);

  // ============================================================================
  // TIMER LOGIC
  // ============================================================================

  // Get current active task status for timer dependency
  const activeTaskStatus = useMemo(() => {
    if (!activeTaskId) return null;
    const activeTask = activeTasks.find(t => t.id === activeTaskId);
    return activeTask?.status;
  }, [activeTaskId, activeTasks]);

  // Timer effect - runs every second for active task
  useEffect(() => {
    if (!activeTaskId || activeTaskStatus !== 'active') return;

    const activeTask = activeTasks.find(t => t.id === activeTaskId);
    if (!activeTask) return;

    // Start timer from accumulated time instead of 0
    const baseTime = activeTask.accumulatedSeconds || 0;
    const startTime = Date.now();
    
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      setTimerSeconds(baseTime + elapsed); // Add elapsed seconds to base
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTaskId, activeTaskStatus]); // Restart timer when status changes

  // Format timer display (HH:MM:SS)
  const formatTimer = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Format timer display for table cells (MM:SS)
  const formatTableTimer = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // ============================================================================
  // TASK MANAGEMENT
  // ============================================================================

  // Handle creating new task (internal function)
  const handleNewTask = () => {
    const now = new Date();
    const todayDate = now.toISOString().split('T')[0];
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

    const newTask = {
      id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      referenceId: null, // Will be generated when completed
      status: 'active', // New tasks start as active
      startTime: now.toISOString(),
      lastActiveTime: now.toISOString(),
      accumulatedSeconds: 0,
      formData: {
        staffName: currentUser?.fullName || currentUser?.name || '',
        date: todayDate,
        // Start date/time auto-tracked by task system
        // All other fields empty
        function: '',
        reportFacilityType: '',
        territory: '',
        branch: '',
        region: '',
        customerRim: '',
        customerName: '',
        firstTimeSubmissionLoan: '',
        ticketNumberAccount: '',
        reportFacilityStatus: '',
        inboxDateTime: '',
        // Completion date/time auto-set on task completion
        sk_officerworkingminutesmain: '',
        actionTakenComments: '',
        amount: '',
        currencyType: '',
        supervisor1Comments: '',
        supervisor1InboxDate: todayDate,
        supervisor1StartDate: todayDate,
        supervisor1EndDate: todayDate,
        supervisor1InboxTime: '',
        supervisor1StartTime: '',
        supervisor1EndTime: '',
        supervisor2Comments: '',
        supervisor2InboxDate: todayDate,
        supervisor2StartDate: todayDate,
        supervisor2EndDate: todayDate,
        supervisor2InboxTime: '',
        supervisor2StartTime: '',
        supervisor2EndTime: '',
      },
      timeSegments: [
        { start: now.toISOString(), end: null, minutes: 0 }
      ],
    };

    // Pause all other tasks
    const updatedTasks = activeTasks.map(task => ({
      ...task,
      status: 'paused'
    }));

    setActiveTasks([...updatedTasks, newTask]);
    setActiveTaskId(newTask.id);
    
    // Auto-select the "Unknown" tab since new tasks start unassigned
    setSelectedFunction('unassigned');
    
    // Timer will start automatically from 0 for new task
    addNotification('New task created', 'success');
  };

  // Handle showing add task confirmation modal
  const handleShowAddTaskConfirm = () => {
    setShowAddTaskConfirm(true);
  };

  // Handle confirming add task
  const handleConfirmAddTask = () => {
    handleNewTask();
    setShowAddTaskConfirm(false);
  };

  // Handle showing complete task confirmation modal
  const handleShowCompleteTaskConfirm = () => {
    setShowCompleteTaskConfirm(true);
  };

  // Handle confirming complete task
  const handleConfirmCompleteTask = async () => {
    await handleCompleteTask();
    setShowCompleteTaskConfirm(false);
  };

  // Handle showing delete task confirmation modal
  const handleShowDeleteTaskConfirm = (taskId) => {
    setTaskToDelete(taskId);
    setShowDeleteTaskConfirm(true);
  };

  // Handle confirming delete task
  const handleConfirmDeleteTask = async () => {
    if (taskToDelete) {
      await handleDiscardTask(taskToDelete);
      setShowDeleteTaskConfirm(false);
      setTaskToDelete(null);
    }
  };

  // Handle switching between tasks
  const handleSwitchTask = (taskId) => {
    if (taskId === activeTaskId) return;

    const now = new Date();
    const nowISO = now.toISOString();

    // Update tasks: pause current, activate clicked
    const updatedTasks = activeTasks.map(task => {
      if (task.id === activeTaskId && task.status === 'active') {
        // Pause current active task
        const lastSegment = task.timeSegments[task.timeSegments.length - 1];
        if (lastSegment && !lastSegment.end) {
          const segmentStart = new Date(lastSegment.start);
          const seconds = Math.floor((now.getTime() - segmentStart.getTime()) / 1000);
          lastSegment.end = nowISO;
          lastSegment.seconds = seconds;
          task.accumulatedSeconds = (task.accumulatedSeconds || 0) + seconds;
        }
        return { ...task, status: 'paused', lastActiveTime: nowISO };
      }
      if (task.id === taskId) {
        // Activate clicked task
        const newSegment = { start: nowISO, end: null, seconds: 0 };
        return { 
          ...task, 
          status: 'active', 
          lastActiveTime: nowISO,
          timeSegments: [...task.timeSegments, newSegment]
        };
      }
      return task;
    });

    setActiveTasks(updatedTasks);
    setActiveTaskId(taskId);
    
    // Immediately update timer to show correct time for the new tab
    const newActiveTask = updatedTasks.find(t => t.id === taskId);
    if (newActiveTask && newActiveTask.status === 'active') {
      setTimerSeconds(newActiveTask.accumulatedSeconds || 0);
    }
  };

  // Handle pausing active task
  const handlePauseTask = () => {
    if (!activeTaskId) return;

    const now = new Date();
    const nowISO = now.toISOString();

    const updatedTasks = activeTasks.map(task => {
      if (task.id === activeTaskId && task.status === 'active') {
        const lastSegment = task.timeSegments[task.timeSegments.length - 1];
        if (lastSegment && !lastSegment.end) {
          const segmentStart = new Date(lastSegment.start);
          const seconds = Math.floor((now.getTime() - segmentStart.getTime()) / 1000);
          lastSegment.end = nowISO;
          lastSegment.seconds = seconds;
          task.accumulatedSeconds = (task.accumulatedSeconds || 0) + seconds;
        }
        return { ...task, status: 'paused', lastActiveTime: nowISO };
      }
      return task;
    });

    setActiveTasks(updatedTasks);
    // Timer will stop automatically when task becomes paused
    addNotification('Task paused', 'info');
  };

  // Handle resuming paused task
  const handleResumeTask = () => {
    if (!activeTaskId) return;

    const now = new Date();
    const nowISO = now.toISOString();

    const updatedTasks = activeTasks.map(task => {
      if (task.id === activeTaskId && task.status === 'paused') {
        // Start new time segment
        task.timeSegments.push({
          start: nowISO,
          end: null,
          minutes: 0
        });
        return { ...task, status: 'active', lastActiveTime: nowISO };
      }
      return task;
    });

    setActiveTasks(updatedTasks);
    
    // Immediately update timer to show correct accumulated time
    const resumedTask = updatedTasks.find(t => t.id === activeTaskId);
    if (resumedTask && resumedTask.status === 'active') {
      setTimerSeconds(resumedTask.accumulatedSeconds || 0);
    }
    
    addNotification('Task resumed', 'success');
  };

  // Handle removing/discarding task (called from confirmation modal)
  const handleDiscardTask = async (taskId) => {
    // Calculate remaining tasks BEFORE updating state
    const remaining = activeTasks.filter(t => t.id !== taskId);
    
    setActiveTasks(remaining);
    if (activeTaskId === taskId) {
      setActiveTaskId(remaining.length > 0 ? remaining[0].id : null);
    }
    
    // Clear localStorage to prevent old data from being restored
    localStorage.removeItem('staffPage_gridState');
    
    // Save the updated state to localStorage immediately
    setTimeout(() => {
      const gridState = {
        activeTasks: remaining,
        focusedCell: focusedCell,
        isKeyboardNavigating: isKeyboardNavigating,
        timestamp: Date.now()
      };
      localStorage.setItem('staffPage_gridState', JSON.stringify(gridState));
      
      // Update Dataverse sk_tasks field to sync with localStorage
      saveActiveTasks(remaining);
    }, 100);
    
    addNotification('Task discarded', 'info');
  };

  // Generate reference ID for task
  const generateReferenceId = (entries, staffName, functionValue) => {
    const today = new Date();
    const datePrefix = today.toISOString().slice(2, 10).replace(/-/g, '');
    
    // Create staff abbreviation
    const createAbbreviation = (name, maxLength) => {
      if (!name) return 'UNKN';
      const cleaned = name.replace(/[^a-zA-Z\s]/g, '').trim();
      const words = cleaned.split(/\s+/);
      
      if (words.length >= 2) {
        return words.map(w => w[0]).join('').substr(0, maxLength).toUpperCase();
      } else {
        return cleaned.substr(0, maxLength).toUpperCase();
      }
    };
    
    const staffAbbr = createAbbreviation(staffName, 4);
    
    // Find highest running number for today's date + staff combination
    let maxRunningNumber = 0;
    if (entries && entries.length > 0) {
      const searchPrefix = `${datePrefix}-${staffAbbr}`;
      entries.forEach(entry => {
        const refId = String(entry.sk_name || entry.referenceId || '');
        if (refId && refId.startsWith(searchPrefix)) {
          const parts = refId.split('-');
          if (parts.length >= 3) {
            const runningNum = parseInt(parts[2]);
            if (!isNaN(runningNum) && runningNum > maxRunningNumber) {
              maxRunningNumber = runningNum;
            }
          }
        }
      });
    }
    
    // Increment for new entry
    const nextRunningNumber = String(maxRunningNumber + 1).padStart(3, '0');
    
    // Convert function to abbreviation
    const functionLabel = (() => {
      if (functionValue && functionChoices.length > 0) {
        const choice = functionChoices.find(c => c.value === functionValue);
        return choice ? choice.label : functionValue;
      }
      return functionValue;
    })();
    const functionAbbr = createAbbreviation(functionLabel, 4);
    
    const refId = `${datePrefix}-${staffAbbr}-${nextRunningNumber}-${functionAbbr}`;
    return refId;
  };

  // Combine date with time fields to create datetime strings for Dataverse
  // Only combine if BOTH date AND time are present (so empty supervisor times don't get posted)
  const combineDatetime = (time, date) => {
    if (!time || !date || time.trim() === '' || date.trim() === '') return '';
    return `${date}T${time}`;
  };

  // Handle completing task (save to entries table)
  const handleCompleteTask = async () => {
    if (!activeTaskId) return;

    try {
      setIsSaving(true);
      
      const task = activeTasks.find(t => t.id === activeTaskId);
      if (!task) {
        throw new Error('Task not found');
      }

      // Close current time segment if active
      let finalFormData = { ...task.formData };
      let finalAccumulatedSeconds = task.accumulatedSeconds || 0;

      if (task.status === 'active') {
        const now = new Date();
        const lastSegment = task.timeSegments[task.timeSegments.length - 1];
        if (lastSegment && !lastSegment.end) {
          const segmentStart = new Date(lastSegment.start);
          const seconds = Math.floor((now.getTime() - segmentStart.getTime()) / 1000);
          finalAccumulatedSeconds += seconds;
        }
      }

        // Set working minutes to accumulated time (round seconds to minutes)
        const finalMinutes = Math.round(finalAccumulatedSeconds / 60);
        finalFormData.sk_officerworkingminutesmain = String(finalMinutes);

      // Set start and end times automatically
      const now = new Date();
      const startDate = new Date(task.startTime);
      finalFormData.officerStartDate = startDate.toISOString().split('T')[0];
      finalFormData.officerStartTime = startDate.toTimeString().split(' ')[0].substring(0, 5);
      finalFormData.timeCompletedDate = now.toISOString().split('T')[0];
      finalFormData.timeCompletedSubmitted = now.toTimeString().split(' ')[0].substring(0, 5);
      
      // Set today's date for the entry
      finalFormData.date = now.toISOString().split('T')[0];

      // Set staff name from current user
      finalFormData.staffName = currentUser?.fullName || currentUser?.name || '';

      // Generate reference ID
      const referenceId = generateReferenceId(staffEntries, finalFormData.staffName, finalFormData.function);
      finalFormData.referenceId = referenceId;
      finalFormData.sk_name = referenceId; // Also set sk_name

      // Set status to Completed
      finalFormData.reportFacilityStatus = statusChoices.find(s => 
        s.label && s.label.toLowerCase() === 'completed'
      )?.value || '';

      // Transform data like AddEntry does
      const entryData = {
        ...finalFormData,
        // Ensure all choice fields are included explicitly
        function: finalFormData.function,
        reportFacilityType: finalFormData.reportFacilityType,
        territory: finalFormData.territory,
        branch: finalFormData.branch,
        region: finalFormData.region,
        reportFacilityStatus: finalFormData.reportFacilityStatus,
        firstTimeSubmissionLoan: finalFormData.firstTimeSubmissionLoan,
        currencyType: finalFormData.currencyType,
        // Working minutes - use the same pattern as amount field
        officerWorkingMinutes: parseFloat(finalFormData.sk_officerworkingminutesmain) || 0,
        id: Date.now(),
        dateCreated: new Date().toISOString(),
        // Clean Customer RIM - remove all non-numeric characters and limit to 10 digits
        customerRim: finalFormData.customerRim ? finalFormData.customerRim.replace(/[^\d]/g, '').substring(0, 10) : '',
        // Set favorite status (default to NO for completed tasks)
        isFavorite: "NO",
        sk_favorite: "NO",
        // Convert time fields to full datetime for Dataverse
        inboxTime: finalFormData.inboxDateTime ? new Date(finalFormData.inboxDateTime).toISOString() : null,
        officerStartTime: combineDatetime(finalFormData.officerStartTime, finalFormData.officerStartDate),
        timeCompletedSubmitted: combineDatetime(finalFormData.timeCompletedSubmitted, finalFormData.timeCompletedDate),
        supervisor1Comments: finalFormData.supervisor1Comments || '',
        supervisor1InboxTime: combineDatetime(finalFormData.supervisor1InboxTime, finalFormData.supervisor1InboxDate),
        supervisor1StartTime: combineDatetime(finalFormData.supervisor1StartTime, finalFormData.supervisor1StartDate),
        supervisor1EndTime: combineDatetime(finalFormData.supervisor1EndTime, finalFormData.supervisor1EndDate),
        supervisor2Comments: finalFormData.supervisor2Comments || '',
        supervisor2InboxTime: combineDatetime(finalFormData.supervisor2InboxTime, finalFormData.supervisor2InboxDate),
        supervisor2StartTime: combineDatetime(finalFormData.supervisor2StartTime, finalFormData.supervisor2StartDate),
        supervisor2EndTime: combineDatetime(finalFormData.supervisor2EndTime, finalFormData.supervisor2EndDate)
      };

      
      // Save to entries table using the same function as AddEntry
      await addStaffEntry(entryData);

      // Remove task from active tasks
      const updatedTasks = activeTasks.filter(t => t.id !== activeTaskId);
      setActiveTasks(updatedTasks);
      
      // Clear localStorage to prevent old data from being restored
      localStorage.removeItem('staffPage_gridState');
      
      // Save the updated state to localStorage immediately
      setTimeout(() => {
        const gridState = {
          activeTasks: updatedTasks,
          focusedCell: focusedCell,
          isKeyboardNavigating: isKeyboardNavigating,
          timestamp: Date.now()
        };
        localStorage.setItem('staffPage_gridState', JSON.stringify(gridState));
        
        // Update Dataverse sk_tasks field to sync with localStorage
        saveActiveTasks(updatedTasks);
      }, 100);
      
      // Switch to another task if available
      if (updatedTasks.length > 0) {
        setActiveTaskId(updatedTasks[0].id);
      } else {
        setActiveTaskId(null);
      }

      addNotification(`Task completed! Reference ID: ${referenceId}`, 'success');
      setIsSaving(false);
      
    } catch (error) {
      console.error('[StaffPage] Error completing task:', error);
      addNotification(`Error completing task: ${error.message}`, 'error');
      setIsSaving(false);
    }
  };

  // Update task form data (for active task only - used in Tasks tab)
  const updateTaskFormData = (updates) => {
    setActiveTasks(prevTasks => prevTasks.map(task => 
      task.id === activeTaskId 
        ? { ...task, formData: { ...task.formData, ...updates } }
        : task
    ));
  };

  // Update specific task by index (for Grid tab - any row can be edited)
  const updateTaskByIndex = (taskIndex, updates) => {
    setActiveTasks(prevTasks => prevTasks.map((task, index) => 
      index === taskIndex 
        ? { ...task, formData: { ...task.formData, ...updates } }
        : task
    ));
    
    // Clear invalid cells when data is updated through normal input
    Object.keys(updates).forEach(fieldName => {
      const colIndex = getColumnIndexForField(fieldName);
      if (colIndex !== -1) {
        setInvalidCells(prev => {
          const newSet = new Set(prev);
          newSet.delete(`${taskIndex}-${colIndex}`);
          return newSet;
        });
      }
    });
  };

  // Get active task
  const activeTask = useMemo(() => {
    return activeTasks.find(t => t.id === activeTaskId);
  }, [activeTasks, activeTaskId]);

  // Get form data for active task
  const formData = activeTask?.formData || {};

  // Real-time Reference ID generation (memoized for performance)
  const realTimeReferenceId = useMemo(() => {
    if (!formData.staffName || !formData.function) {
      return 'Fill staff name & function';
    }
    
    try {
      return generateReferenceId([], formData.staffName, formData.function);
    } catch (error) {
      console.error('[StaffPage] Error generating real-time reference ID:', error);
      return 'Error generating ID';
    }
  }, [formData.staffName, formData.function]);


  // ============================================================================
  // CENTRALIZED STATE MANAGEMENT
  // ============================================================================

  // Save entire grid state to localStorage
  const saveGridState = () => {
    try {
      const gridState = {
        activeTasks: activeTasks,
        focusedCell: focusedCell,
        isKeyboardNavigating: isKeyboardNavigating,
        timestamp: Date.now()
      };
      localStorage.setItem('staffPage_gridState', JSON.stringify(gridState));
    } catch (error) {
      console.error('Failed to save grid state:', error);
    }
  };

  // Auto-save grid state whenever activeTasks changes
  useEffect(() => {
    if (activeMainTab === 'grid' && activeTasks.length > 0) {
      saveGridState();
    }
  }, [activeTasks]);

  // Load entire grid state from localStorage
  const loadGridState = () => {
    try {
      const savedState = localStorage.getItem('staffPage_gridState');
      if (savedState) {
        const gridState = JSON.parse(savedState);
        
        // Only load if data is recent (within 24 hours)
        const isRecent = Date.now() - gridState.timestamp < 24 * 60 * 60 * 1000;
        
        if (isRecent && gridState.activeTasks) {
          setActiveTasks(gridState.activeTasks);
          setFocusedCell(gridState.focusedCell || { rowIndex: 0, colIndex: 1 });
          setIsKeyboardNavigating(gridState.isKeyboardNavigating || false);
          return true;
        }
      }
    } catch (error) {
      console.error('Failed to load grid state:', error);
    }
    return false;
  };

  // Add action to history
  const addToHistory = (action) => {
    const newAction = {
      ...action,
      id: Date.now(),
      timestamp: new Date().toISOString()
    };

    setActionHistory(prev => {
      // Remove any actions after current index (when undoing then making new action)
      const newHistory = prev.slice(0, historyIndex + 1);
      
      // Add new action
      newHistory.push(newAction);
      
      // Limit history size
      if (newHistory.length > maxHistorySize) {
        newHistory.shift();
      }
      
      // Update index
      setHistoryIndex(newHistory.length - 1);
      
      return newHistory;
    });
    
    // Save state after each action
    setTimeout(saveGridState, 100);
  };

  // Undo last action
  const undoAction = () => {
    if (historyIndex >= 0 && actionHistory[historyIndex]) {
      const action = actionHistory[historyIndex];
      
      // Restore previous state
      if (action.type === 'cellEdit') {
        updateTaskFormData({ [action.fieldName]: action.previousValue });
        addNotification(`Undid: ${action.description}`, 'info');
      }
      
      // Move history index back
      setHistoryIndex(historyIndex - 1);
    } else {
      addNotification('Nothing to undo', 'warning');
    }
  };

  // Redo last undone action
  const redoAction = () => {
    if (historyIndex < actionHistory.length - 1) {
      const nextAction = actionHistory[historyIndex + 1];
      
      // Restore next state
      if (nextAction.type === 'cellEdit') {
        updateTaskFormData({ [nextAction.fieldName]: nextAction.newValue });
        addNotification(`Redid: ${nextAction.description}`, 'info');
      }
      
      // Move history index forward
      setHistoryIndex(historyIndex + 1);
    } else {
      addNotification('Nothing to redo', 'warning');
    }
  };

  // ============================================================================
  // CELL RANGE SELECTION
  // ============================================================================

  // Check if a cell is in the selected range
  const isCellInSelection = (rowIndex, colIndex) => {
    if (!selectionStart || !selectionEnd) return false;
    
    const minRow = Math.min(selectionStart.rowIndex, selectionEnd.rowIndex);
    const maxRow = Math.max(selectionStart.rowIndex, selectionEnd.rowIndex);
    const minCol = Math.min(selectionStart.colIndex, selectionEnd.colIndex);
    const maxCol = Math.max(selectionStart.colIndex, selectionEnd.colIndex);
    
    return rowIndex >= minRow && rowIndex <= maxRow && colIndex >= minCol && colIndex <= maxCol;
  };









  // Get field name for column index
  const getFieldNameForColumn = (colIndex) => {
    const fieldMap = {
      0: null,                 // Grid col 0 = Timer (no field)
      1: 'function',           // Grid col 1 = Function
      2: 'reportFacilityType', // Grid col 2 = Report Type
      3: 'territory',          // Grid col 3 = Territory
      4: 'branch',             // Grid col 4 = Branch
      5: 'region',             // Grid col 5 = Region
      6: 'reportFacilityStatus', // Grid col 6 = Status
      7: 'customerRim',        // Grid col 7 = RIM #
      8: 'customerName',       // Grid col 8 = Customer Name
      9: 'ticketNumberAccount', // Grid col 9 = Ticket #
      10: 'amount',            // Grid col 10 = Amount
      11: 'currencyType',      // Grid col 11 = Currency
      12: 'firstTimeSubmissionLoan', // Grid col 12 = First Time
      13: 'actionTakenComments', // Grid col 13 = Comments
      14: 'inboxDateTime'     // Grid col 14 = Inbox Date/Time
    };
    
    return fieldMap[colIndex] || null;
  };

  // Get display value for a field (converts choice field values to labels)
  const getDisplayValueForField = (fieldName, value) => {
    if (!value) return '';
    
    // Handle choice fields that need label conversion
    switch (fieldName) {
      case 'function':
        const functionChoice = functionChoices.find(f => f.value === value);
        return functionChoice ? functionChoice.label : String(value);
      
      case 'reportFacilityType':
        const reportChoice = reportFacilityTypeChoices.find(f => f.value === value);
        return reportChoice ? reportChoice.label : String(value);
      
      case 'territory':
        const territoryChoice = territoryChoices.find(f => f.value === value);
        return territoryChoice ? territoryChoice.label : String(value);
      
      case 'branch':
        const branchChoice = branchChoices.find(f => f.value === value);
        return branchChoice ? branchChoice.label : String(value);
      
      case 'region':
        const regionChoice = regionChoices.find(f => f.value === value);
        return regionChoice ? regionChoice.label : String(value);
      
      case 'currencyType':
        const currencyChoice = currencyTypeChoices.find(f => f.value === value);
        return currencyChoice ? currencyChoice.label : String(value);
      
      case 'firstTimeSubmissionLoan':
        const firstTimeChoice = firstTimeSubmissionLoanChoices.find(f => f.value === value);
        return firstTimeChoice ? firstTimeChoice.label : String(value);
      
      default:
        // For non-choice fields, return the value as-is
        return String(value);
    }
  };

  // Get selected range bounds
  const getSelectionBounds = () => {
    if (!selectionStart || !selectionEnd) return null;
    
    return {
      minRow: Math.min(selectionStart.rowIndex, selectionEnd.rowIndex),
      maxRow: Math.max(selectionStart.rowIndex, selectionEnd.rowIndex),
      minCol: Math.min(selectionStart.colIndex, selectionEnd.colIndex),
      maxCol: Math.max(selectionStart.colIndex, selectionEnd.colIndex),
    };
  };

  // Copy cell data (supports single cell or range)
  const copyCell = useCallback((rowIndex, colIndex) => {
    console.log('[DEBUG] CopyCell: Starting copy operation', { 
      rowIndex, 
      colIndex, 
      selectionStart, 
      selectionEnd 
    });
    
    // Check if we have a selection range
    const bounds = getSelectionBounds();
    console.log('[DEBUG] CopyCell: Selection bounds', { bounds });
    
    
    if (bounds && (bounds.maxRow !== bounds.minRow || bounds.maxCol !== bounds.minCol)) {
      // Multi-cell copy
      
      const rows = [];
      for (let r = bounds.minRow; r <= bounds.maxRow; r++) {
        if (r >= activeTasks.length) break;
        
        const task = activeTasks[r];
        if (!task || !task.formData) continue;
        
        const cols = [];
        for (let c = bounds.minCol; c <= bounds.maxCol; c++) {
          const fieldName = getFieldNameForColumn(c);
          if (fieldName) {
            const rawValue = task.formData[fieldName] || '';
            const displayValue = getDisplayValueForField(fieldName, rawValue);
            cols.push(displayValue);
          }
        }
        rows.push(cols.join('\t')); // Tab-delimited (Excel format)
      }
      
      const textToCopy = rows.join('\n'); // Newline-delimited rows
      
      // Copy to clipboard
      navigator.clipboard.writeText(textToCopy).then(() => {
        setCopiedData({
          isRange: true,
          bounds: bounds,
          text: textToCopy
        });
        
        const cellCount = (bounds.maxRow - bounds.minRow + 1) * (bounds.maxCol - bounds.minCol + 1);
        addNotification(`Copied ${cellCount} cells`, 'success');
      }).catch(err => {
        console.error('Failed to copy to clipboard:', err);
        addNotification('Unable to copy to clipboard', 'error');
      });
      
    } else {
      // Single cell copy (original logic)
      
      if (rowIndex >= activeTasks.length) return;
      
      const task = activeTasks[rowIndex];
      if (!task || !task.formData) return;
      
      const fieldName = getFieldNameForColumn(colIndex);
      if (!fieldName) return;
      
      const rawValue = task.formData[fieldName] || '';
      const displayValue = getDisplayValueForField(fieldName, rawValue);
      
      navigator.clipboard.writeText(displayValue).then(() => {
        setCopiedData({
          isRange: false,
          value: displayValue,
          fieldName: fieldName,
          rowIndex: rowIndex,
          colIndex: colIndex
        });
        
        addNotification(`Copied: ${displayValue || '(empty)'}`, 'success');
      }).catch(err => {
        console.error('Failed to copy to clipboard:', err);
        addNotification('Unable to copy to clipboard', 'error');
      });
    }
  }, [activeTasks, getFieldNameForColumn, getDisplayValueForField, getSelectionBounds, selectionStart, selectionEnd, setCopiedData, addNotification]);

  // Global copy/paste handler - works from any selected cell
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      // Handle Ctrl+C when we have a selection
      if ((e.ctrlKey || e.metaKey) && e.key === 'c' && selectionStart && selectionEnd) {
        e.preventDefault();
        console.log('[GLOBAL COPY] Ctrl+C pressed with selection range');
        copyCell(selectionStart.rowIndex, selectionStart.colIndex);
      }
      
      // Handle Ctrl+V when we have a selection
      if ((e.ctrlKey || e.metaKey) && e.key === 'v' && selectionStart && selectionEnd) {
        e.preventDefault();
        console.log('[GLOBAL PASTE] Ctrl+V pressed with selection range');
        pasteCell(selectionStart.rowIndex, selectionStart.colIndex);
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [selectionStart, selectionEnd, copyCell]);

  // ============================================================================
  // GRID KEYBOARD NAVIGATION
  // ============================================================================

  // Load centralized grid state when switching to grid tab
  useEffect(() => {
    if (activeMainTab === 'grid') {
      // Try to load centralized state first
      const stateLoaded = loadGridState();
      
      // Load column ratios
      loadColumnRatios();
      
      // Load row heights
      loadRowHeights();
      
      if (!stateLoaded) {
        // Fallback to old focus position system
        const savedFocus = localStorage.getItem('staffPage_focusedCell');
        if (savedFocus) {
          try {
            const { rowIndex, colIndex } = JSON.parse(savedFocus);
            setFocusedCell({ rowIndex: Math.max(0, rowIndex), colIndex: Math.max(1, colIndex) }); // Min column is 1 (Function)
            setIsKeyboardNavigating(true);
            
            setTimeout(() => {
              scrollToCell(Math.max(0, rowIndex), Math.max(0, colIndex));
            }, 100);
          } catch (e) {
            console.warn('Failed to parse saved focus position:', e);
          }
        } else {
          // No saved position, focus Function column (skip Timer) and scroll to it
          setFocusedCell({ rowIndex: 0, colIndex: 1 });
          setIsKeyboardNavigating(true);
          setTimeout(() => {
            scrollToCell(0, 0);
          }, 100);
        }
      } else {
        // State loaded, scroll to focused position
        setTimeout(() => {
          scrollToCell(focusedCell.rowIndex, focusedCell.colIndex);
        }, 100);
      }
    }
  }, [activeMainTab]);

  // Save focus position to localStorage
  useEffect(() => {
    if (activeMainTab === 'grid' && isKeyboardNavigating) {
      localStorage.setItem('staffPage_focusedCell', JSON.stringify(focusedCell));
    }
  }, [focusedCell, isKeyboardNavigating, activeMainTab]);


  // Add keyboard event listener for grid navigation
  useEffect(() => {
    if (activeMainTab === 'grid') {
      document.addEventListener('keydown', handleGridKeyDown);
      return () => document.removeEventListener('keydown', handleGridKeyDown);
    }
  }, [activeMainTab, focusedCell, activeTasks.length, selectionStart, selectionEnd, openDropdown]);

  // Handle keyboard navigation in grid
  const handleGridKeyDown = (e) => {
    if (activeMainTab !== 'grid') return;

    // If a dropdown is open, don't handle cell navigation - let the dropdown handle arrow keys
    if (openDropdown) {
      // Allow Enter to close the dropdown and move right
      if (e.key === 'Enter') {
        e.preventDefault();
        handleDropdownClose();
        // Move right after closing dropdown
        const maxCols = 14;
        if (openDropdown.colIndex < maxCols) {
          setTimeout(() => {
            setFocusedCell({ 
              rowIndex: openDropdown.rowIndex, 
              colIndex: openDropdown.colIndex + 1 
            });
            scrollToCell(openDropdown.rowIndex, openDropdown.colIndex + 1);
          }, 0);
        }
        return;
      }
      // Only handle Escape to close dropdown
      if (e.key === 'Escape') {
        e.preventDefault();
        handleDropdownClose();
      }
      return;
    }

    // If an input or textarea is actively focused (editing), let it handle keys naturally
    const activeElement = document.activeElement;
    const isInputFocused = activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA');
    
    if (isInputFocused) {
      // Clear dropdown flag when editing text (allow normal behavior)
      dropdownJustClosedRef.current = false;
      
      // Allow Ctrl+C and Ctrl+V even when editing
      if ((e.key === 'c' || e.key === 'C') && (e.ctrlKey || e.metaKey)) {
        // Let it fall through to copy handler below
        // Don't return early
      } else if ((e.key === 'v' || e.key === 'V') && (e.ctrlKey || e.metaKey)) {
        // Let it fall through to paste handler below
        // Don't return early
      } else if (e.key === 'Enter' || e.key === 'Escape') {
        // Intercept Enter and Escape to exit edit mode
        e.preventDefault();
        e.stopPropagation(); // Prevent double-handling by outer Escape handler
        
        console.log('[GRID KEYBOARD] Text input key:', e.key, 'Current focus:', activeElement);
        
        // Get the current cell's row and col from the input's ref key
        let currentRow = focusedCell.rowIndex;
        let currentCol = focusedCell.colIndex;
        
        // Try to extract from the ref if available
        for (const [key, ref] of Object.entries(textInputRefs.current)) {
          if (ref === activeElement) {
            const [rowStr, colStr] = key.split('-');
            currentRow = parseInt(rowStr);
            currentCol = parseInt(colStr);
            console.log('[GRID KEYBOARD] Found ref key:', key, '→ row:', currentRow, 'col:', currentCol);
            break;
          }
        }
        
        activeElement.blur();
        setIsKeyboardNavigating(true);
        
        // Move RIGHT to next column on Enter (Excel behavior)
        const maxCols = 14; // 0-14 columns (Timer to Comments)
        if (e.key === 'Enter' && currentCol < maxCols) {
          const nextCol = currentCol + 1;
          console.log('[GRID KEYBOARD] Moving right: from col', currentCol, '→ col', nextCol);
          setFocusedCell({ 
            rowIndex: currentRow, 
            colIndex: nextCol
          });
          setTimeout(() => {
            scrollToCell(currentRow, nextCol);
          }, 0);
        } else if (e.key === 'Escape') {
          console.log('[GRID KEYBOARD] Escape pressed - staying at row:', currentRow, 'col:', currentCol);
          // Just blur, don't move
        }
        return; // Don't let it fall through to other handlers
      } else {
        // Normal typing - let the input handle it
        return;
      }
    }

    // Handle typing in text cells (when cell is selected but input not focused)
    const fieldName = getFieldNameForColumn(focusedCell.colIndex);
    const isTextField = fieldName && ['customerRim', 'customerName', 'ticketNumberAccount', 'amount', 'actionTakenComments'].includes(fieldName);
    
    // Enter key: Activate text field (focus input for editing)
    if (e.key === 'Enter' && isTextField) {
      e.preventDefault();
      console.log('[GRID KEYBOARD] Enter on text field - attempting to focus');
      console.log('Field:', fieldName, 'Row:', focusedCell.rowIndex, 'Col:', focusedCell.colIndex);
      const inputElement = textInputRefs.current[`${focusedCell.rowIndex}-${focusedCell.colIndex}`];
      console.log('Input element found?', !!inputElement);
      if (inputElement) {
        inputElement.focus();
        // Select all text for easy replacement (Excel behavior)
        if (inputElement.select) {
          inputElement.select();
        }
        console.log('[GRID KEYBOARD] Input focused successfully');
      } else {
        console.log('[GRID KEYBOARD] ❌ Input element NOT found in refs!');
      }
      return;
    }
    
    if (isTextField && !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Escape', 'Enter'].includes(e.key)) {
      // Allow typing in text fields - don't prevent default
      return;
    }

    const { rowIndex, colIndex } = focusedCell;
    const maxRows = Math.max(0, activeTasks.length - 1);
    const minDataCol = 1; // First EDITABLE column (Function) - skip Timer (col 0)
    const maxDataCol = 14; // Last data column (Inbox Date/Time)

    // Throttle arrow key navigation for smoother movement
    const now = Date.now();
    const isArrowKey = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key);
    if (isArrowKey) {
      const timeSinceLastMove = now - lastArrowKeyTime.current;
      if (timeSinceLastMove < ARROW_KEY_THROTTLE_MS) {
        // Too soon, ignore this key press
        e.preventDefault();
        return;
      }
      // Update last move time
      lastArrowKeyTime.current = now;
    }

    let newRowIndex = rowIndex;
    let newColIndex = colIndex;
    let shouldUpdate = false;

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        if (rowIndex > 0) {
          newRowIndex = rowIndex - 1;
        } else if (maxRows > 0) {
          // Wrap to last row
          newRowIndex = maxRows;
        }
        shouldUpdate = true;
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (rowIndex < maxRows) {
          newRowIndex = rowIndex + 1;
        } else {
          // Wrap to first row
          newRowIndex = 0;
        }
        shouldUpdate = true;
        break;
      case 'ArrowLeft':
        e.preventDefault();
        if (colIndex > minDataCol) {
          newColIndex = colIndex - 1;
        } else {
          // Wrap to last data column
          newColIndex = maxDataCol;
        }
        shouldUpdate = true;
        break;
      case 'ArrowRight':
        e.preventDefault();
        if (colIndex < maxDataCol) {
          newColIndex = colIndex + 1;
        } else {
          // Wrap to first editable column (skip Timer)
          newColIndex = minDataCol;
        }
        shouldUpdate = true;
        break;
      case 'Tab':
        e.preventDefault();
        if (e.shiftKey) {
          // Shift+Tab: Move left
          if (colIndex > minDataCol) {
            newColIndex = colIndex - 1;
            shouldUpdate = true;
          } else if (rowIndex > 0) {
            newRowIndex = rowIndex - 1;
            newColIndex = maxDataCol;
            shouldUpdate = true;
          }
        } else {
          // Tab: Move right
          if (colIndex < maxDataCol) {
            newColIndex = colIndex + 1;
            shouldUpdate = true;
          } else if (rowIndex < maxRows) {
            newRowIndex = rowIndex + 1;
            newColIndex = minDataCol; // Wrap to first editable column (skip Timer)
            shouldUpdate = true;
          }
        }
        break;
      case 'Enter':
        e.preventDefault();
        
        // Not editing - toggle dropdown or navigate
        const isDropdownCol = [1, 2, 3, 4, 5, 6, 11, 12].includes(colIndex); // Dropdown columns
        
        if (isDropdownCol && !dropdownJustClosedRef.current) {
          // Dropdown column - open it (enter edit mode)
          // Note: Closing is handled earlier in openDropdown check
          // Check flag to prevent immediate re-open after close
          handleDropdownOpen(rowIndex, colIndex);
        } else if (colIndex < maxDataCol) {
          // Non-dropdown cell: Move RIGHT to next column (Excel behavior)
          newColIndex = colIndex + 1;
          shouldUpdate = true;
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsKeyboardNavigating(false);
        // Remove focus from any active input
        document.activeElement?.blur();
        break;
      case 'c':
      case 'C':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          copyCell(rowIndex, colIndex);
        }
        break;
      case 'v':
      case 'V':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          pasteCell(rowIndex, colIndex);
        }
        break;
      case 'z':
      case 'Z':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (e.shiftKey) {
            // Ctrl+Shift+Z = Redo
            redoAction();
          } else {
            // Ctrl+Z = Undo
            undoAction();
          }
        }
        break;
      case 'y':
      case 'Y':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          // Ctrl+Y = Redo (alternative)
          redoAction();
        }
        break;
    }

    // Update focus position and scroll to cell
    if (shouldUpdate) {
      // Close any open dropdowns when navigating away with keyboard
      if (openDropdown) {
        handleDropdownClose();
      }
      
      setFocusedCell({ rowIndex: newRowIndex, colIndex: newColIndex });
      setIsKeyboardNavigating(true);
      
      // Shift+Arrow extends selection (like Excel)
      if (e.shiftKey && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        console.log('[GRID SELECTION] Shift+Arrow detected - extending selection');
        console.log('From:', selectionStart, 'To:', { rowIndex: newRowIndex, colIndex: newColIndex });
        // If no selection exists, start one from current cell
        if (!selectionStart) {
          setSelectionStart({ rowIndex, colIndex });
        }
        // Extend selection to new position
        setSelectionEnd({ rowIndex: newRowIndex, colIndex: newColIndex });
      } else {
        // Normal movement - clear selection
        console.log('[GRID SELECTION] Normal arrow - clearing selection');
        setSelectionStart({ rowIndex: newRowIndex, colIndex: newColIndex });
        setSelectionEnd({ rowIndex: newRowIndex, colIndex: newColIndex });
      }
      
      // Immediate scroll (no setTimeout for smoother navigation)
      requestAnimationFrame(() => {
        scrollToCell(newRowIndex, newColIndex);
      });
    }
  };

  // Scroll to keep focused cell visible
  const scrollToCell = (rowIndex, colIndex) => {
    const cellElement = document.querySelector(`[data-row="${rowIndex}"][data-col="${colIndex}"]`);
    if (cellElement) {
      cellElement.scrollIntoView({
        behavior: 'auto', // Instant scroll for crisp navigation (was 'smooth')
        block: 'nearest',
        inline: 'nearest'
      });
    }
  };

  // Select a cell (single click) - just focuses without editing
  const selectCell = (rowIndex, colIndex, event) => {
    // Close any open dropdowns when clicking any cell
    if (openDropdown) {
      handleDropdownClose();
    }
    
    // Shift+Click extends selection
    if (event?.shiftKey && selectionStart) {
      setSelectionEnd({ rowIndex, colIndex });
      setFocusedCell({ rowIndex, colIndex });
      setIsKeyboardNavigating(true);
    } else {
      // Normal click - start new selection
      setSelectionStart({ rowIndex, colIndex });
      setSelectionEnd({ rowIndex, colIndex });
      setFocusedCell({ rowIndex, colIndex });
      setIsKeyboardNavigating(true);
    }
    
    // Auto-scroll to keep focused cell visible
    setTimeout(() => {
      scrollToCell(rowIndex, colIndex);
    }, 0);
  };

  // Focus a specific cell and enter edit mode (double click)
  const focusCell = (rowIndex, colIndex) => {
    // First, close any open dropdowns to prevent multiple edit modes
    if (openDropdown) {
      handleDropdownClose();
    }
    
    // Blur any currently focused text inputs
    Object.values(textInputRefs.current).forEach(inputRef => {
      if (inputRef && document.activeElement === inputRef) {
        inputRef.blur();
      }
    });
    
    setFocusedCell({ rowIndex, colIndex });
    setIsKeyboardNavigating(true);
    
    // Auto-scroll to keep focused cell visible
    setTimeout(() => {
      scrollToCell(rowIndex, colIndex);
    }, 0);
    
    // Auto-open dropdowns or focus text inputs based on field type
    const fieldName = getFieldNameForColumn(colIndex);
    if (fieldName) {
      // Check if this is a dropdown field
      const isDropdownField = ['function', 'reportFacilityType', 'territory', 'branch', 'region', 'reportFacilityStatus', 'currencyType', 'firstTimeSubmissionLoan'].includes(fieldName);
      const isTextField = ['customerRim', 'customerName', 'ticketNumberAccount', 'amount', 'inboxDateTime', 'actionTakenComments'].includes(fieldName);
      
      if (isDropdownField) {
        // Auto-open dropdown for choice fields
        setTimeout(() => {
          handleDropdownOpen(rowIndex, colIndex);
        }, 50); // Small delay to ensure cell is focused first
      } else if (isTextField) {
        // Focus the text input
        setTimeout(() => {
          const inputKey = `${rowIndex}-${colIndex}`;
          const inputRef = textInputRefs.current[inputKey];
          if (inputRef) {
            inputRef.focus();
            inputRef.select(); // Select all text for easy replacement
          }
        }, 50);
      }
    }
  };


  // Paste cell data (supports single cell or range)
  const pasteCell = async (rowIndex, colIndex) => {
    try {
      console.log('[DEBUG] PasteCell: Starting paste operation', { rowIndex, colIndex });
      
      // Get clipboard text
      const clipboardText = await navigator.clipboard.readText();
      console.log('[DEBUG] PasteCell: Clipboard text received', { 
        text: clipboardText, 
        length: clipboardText?.length,
        hasTabs: clipboardText?.includes('\t'),
        hasNewlines: clipboardText?.includes('\n')
      });
      
      if (!clipboardText) {
        addNotification('No data in clipboard', 'warning');
        return;
      }
      
      // Check if it's multi-cell data (contains tabs or newlines)
      const hasMultipleCells = clipboardText.includes('\t') || clipboardText.includes('\n');
      
      if (hasMultipleCells) {
        // Multi-cell paste
        
        const rows = clipboardText.split('\n').filter(row => row.trim());
        let cellsPasted = 0;
        const newTasks = [...activeTasks];
        
        rows.forEach((rowText, rOffset) => {
          const targetRow = rowIndex + rOffset;
          if (targetRow >= newTasks.length) return; // Skip if out of bounds
          
          const cells = rowText.split('\t');
          
          cells.forEach((cellValue, cOffset) => {
            const targetCol = colIndex + cOffset;
            const fieldName = getFieldNameForColumn(targetCol);
            
            if (fieldName && newTasks[targetRow] && newTasks[targetRow].formData) {
              // Validate the pasted value
              const validation = validateFieldValue(fieldName, cellValue);
              
              newTasks[targetRow] = {
                ...newTasks[targetRow],
                formData: {
                  ...newTasks[targetRow].formData,
                  [fieldName]: validation.processedValue
                }
              };
              cellsPasted++;
              
              // Log validation issues for debugging and track invalid cells
              if (!validation.isValid) {
                // Mark cell as invalid for visual feedback
                setInvalidCells(prev => new Set([...prev, `${targetRow}-${targetCol}`]));
              } else {
                // Remove from invalid cells if it becomes valid
                setInvalidCells(prev => {
                  const newSet = new Set(prev);
                  newSet.delete(`${targetRow}-${targetCol}`);
                  return newSet;
                });
              }
            }
          });
        });
        
        setActiveTasks(newTasks);
        
        // Clear selection after paste
        setSelectionStart(null);
        setSelectionEnd(null);
        
        // Add to history
        addToHistory({
          type: 'rangePaste',
          rowIndex: rowIndex,
          colIndex: colIndex,
          cellsPasted: cellsPasted,
          description: `Pasted ${cellsPasted} cells`
        });
        
        addNotification(`Pasted ${cellsPasted} cells`, 'success');
        
      } else {
        // Single cell paste
        
        if (rowIndex >= activeTasks.length) return;
        
        const task = activeTasks[rowIndex];
        if (!task || !task.formData) return;
        
        const fieldName = getFieldNameForColumn(colIndex);
        if (!fieldName) return;
        
        const currentValue = task.formData[fieldName] || '';
        
        // Validate the pasted value
        const validation = validateFieldValue(fieldName, clipboardText);
        
        if (!validation.isValid) {
          addNotification(`Invalid value for ${fieldName}: "${clipboardText}"`, 'error');
          // Mark cell as invalid for visual feedback
          setInvalidCells(prev => new Set([...prev, `${rowIndex}-${colIndex}`]));
        } else {
          // Remove from invalid cells if it becomes valid
          setInvalidCells(prev => {
            const newSet = new Set(prev);
            newSet.delete(`${rowIndex}-${colIndex}`);
            return newSet;
          });
        }
        
        // Use updateTaskByIndex to update the specific row
        updateTaskByIndex(rowIndex, { [fieldName]: validation.processedValue });
        
        // Clear selection after paste
        setSelectionStart(null);
        setSelectionEnd(null);
        
        // Add to history
        addToHistory({
          type: 'cellEdit',
          fieldName: fieldName,
          rowIndex: rowIndex,
          colIndex: colIndex,
          previousValue: currentValue,
          newValue: validation.processedValue,
          description: `Pasted "${validation.processedValue}" to ${fieldName}${!validation.isValid ? ' (invalid input)' : ''}`
        });
        
        addNotification(`Pasted: ${clipboardText || '(empty)'}`, 'success');
      }
      
    } catch (err) {
      console.error('Failed to paste from clipboard:', err);
      addNotification('Unable to paste from clipboard', 'error');
    }
  };

  // Get column index for field name (reverse lookup)
  const getColumnIndexForField = (fieldName) => {
    const fieldMap = {
      'function': 1,
      'reportFacilityType': 2, 
      'territory': 3,
      'branch': 4,
      'region': 5,
      'reportFacilityStatus': 6,
      'customerRim': 7,
      'customerName': 8,
      'ticketNumberAccount': 9,
      'amount': 10,
      'currencyType': 11,
      'firstTimeSubmissionLoan': 12,
      'actionTakenComments': 13,
      'inboxDateTime': 14
    };
    
    return fieldMap[fieldName] ?? -1;
  };

  // Convert display label back to value for paste operations
  const getValueFromDisplayLabel = (fieldName, displayLabel) => {
    if (!displayLabel) return '';
    
    // Handle choice fields that need label-to-value conversion
    switch (fieldName) {
      case 'function':
        const functionChoice = functionChoices.find(f => f.label === displayLabel);
        return functionChoice ? functionChoice.value : null;
      
      case 'reportFacilityType':
        const reportChoice = reportFacilityTypeChoices.find(f => f.label === displayLabel);
        return reportChoice ? reportChoice.value : null;
      
      case 'territory':
        const territoryChoice = territoryChoices.find(f => f.label === displayLabel);
        return territoryChoice ? territoryChoice.value : null;
      
      case 'branch':
        const branchChoice = branchChoices.find(f => f.label === displayLabel);
        return branchChoice ? branchChoice.value : null;
      
      case 'region':
        const regionChoice = regionChoices.find(f => f.label === displayLabel);
        return regionChoice ? regionChoice.value : null;
      
      case 'currencyType':
        const currencyChoice = currencyTypeChoices.find(f => f.label === displayLabel);
        return currencyChoice ? currencyChoice.value : null;
      
      case 'firstTimeSubmissionLoan':
        const firstTimeChoice = firstTimeSubmissionLoanChoices.find(f => f.label === displayLabel);
        return firstTimeChoice ? firstTimeChoice.value : null;
      
      default:
        // For non-choice fields, return the value as-is
        return displayLabel;
    }
  };

  // Validate field value
  const validateFieldValue = (fieldName, value) => {
    if (!value) return { isValid: true, processedValue: '' };
    
    // For choice fields, check if it's a valid option
    const isChoiceField = ['function', 'reportFacilityType', 'territory', 'branch', 'region', 'currencyType', 'firstTimeSubmissionLoan'].includes(fieldName);
    
    if (isChoiceField) {
      // Try to convert label to value
      const convertedValue = getValueFromDisplayLabel(fieldName, value);
      if (convertedValue !== null) {
        return { isValid: true, processedValue: convertedValue };
      }
      
      // If conversion failed, try case-insensitive matching
      const lowerValue = value.toLowerCase();
      let foundMatch = null;
      
      switch (fieldName) {
        case 'function':
          foundMatch = functionChoices.find(f => f.label.toLowerCase() === lowerValue);
          break;
        case 'reportFacilityType':
          foundMatch = reportFacilityTypeChoices.find(f => f.label.toLowerCase() === lowerValue);
          break;
        case 'territory':
          foundMatch = territoryChoices.find(f => f.label.toLowerCase() === lowerValue);
          break;
        case 'branch':
          foundMatch = branchChoices.find(f => f.label.toLowerCase() === lowerValue);
          break;
        case 'region':
          foundMatch = regionChoices.find(f => f.label.toLowerCase() === lowerValue);
          break;
        case 'currencyType':
          foundMatch = currencyTypeChoices.find(f => f.label.toLowerCase() === lowerValue);
          break;
        case 'firstTimeSubmissionLoan':
          foundMatch = firstTimeSubmissionLoanChoices.find(f => f.label.toLowerCase() === lowerValue);
          break;
      }
      
      if (foundMatch) {
        return { isValid: true, processedValue: foundMatch.value };
      }
      
      // If still no match found, accept the value as-is for paste operations
      // This allows users to paste values that might not be in the current choice list
      return { isValid: true, processedValue: value };
    }
    
    // For text fields, validate based on field type
    if (fieldName === 'customerRim') {
      // RIM should only contain digits and be max 10 characters
      const cleanValue = value.replace(/[^\d]/g, '');
      if (cleanValue.length > 10) {
        return { isValid: false, processedValue: cleanValue.substring(0, 10) };
      }
      return { isValid: true, processedValue: cleanValue };
    }
    
    if (fieldName === 'amount') {
      // Amount should be a valid number
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        return { isValid: false, processedValue: 'N/A' };
      }
      return { isValid: true, processedValue: String(numValue) };
    }
    
    // For other text fields, just return as-is
    return { isValid: true, processedValue: value };
  };

  // Track cell edit for history
  const trackCellEdit = (fieldName, previousValue, newValue, rowIndex, colIndex) => {
    if (previousValue !== newValue) {
      addToHistory({
        type: 'cellEdit',
        fieldName: fieldName,
        rowIndex: rowIndex,
        colIndex: colIndex,
        previousValue: previousValue,
        newValue: newValue,
        description: `Edited ${fieldName} from "${previousValue}" to "${newValue}"`
      });
    }
  };

  // Get cell styling based on focus and selection state
  const getCellClassName = (rowIndex, colIndex, baseClass = '') => {
    const isFocused = isKeyboardNavigating && 
                     focusedCell.rowIndex === rowIndex && 
                     focusedCell.colIndex === colIndex;
    
    const isSelected = isCellInSelection(rowIndex, colIndex);
    const isInvalid = invalidCells.has(`${rowIndex}-${colIndex}`);
    
    let classes = baseClass;
    if (isSelected) classes += ' selected';
    if (isFocused) classes += ' excel-grid-focused';
    if (isInvalid) classes += ' excel-grid-invalid';
    
    return classes;
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  if (isLoading) {
    return (
      <PageWrapper title="Staff Workspace" subtitle="Loading..." maxWidth={false}>
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-500">Loading your workspace...</div>
        </div>
      </PageWrapper>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Full Width Header with Navigation */}
      <div className="bg-white border-b border-gray-200 w-full">
        <div className="w-full px-4 py-2">
          <div className="flex items-center justify-between">
            {/* Left: Title + User Info */}
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">
                Staff Workspace
              </h1>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>{currentUser?.fullName || currentUser?.name || 'Staff Member'}</span>
                {lastSaveTime && (
                  <span className="text-xs text-gray-500">
                    (Saved {new Date(lastSaveTime).toLocaleTimeString()})
                  </span>
                )}
              </div>
            </div>
            
            {/* Center: Date Info */}
            <div className="flex-1 flex justify-center">
              <div className="bg-gray-50 border border-gray-200 rounded-md px-3 py-1 flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700">
                  Date: {new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
            
            {/* Right: Main Navigation Tabs + Reset Columns (Grid only) */}
            <div className="flex items-center space-x-4">
              {/* Reset Columns Button - Only show on Grid tab */}
              {activeMainTab === 'grid' && (
                <button
                  onClick={resetColumnsToDefault}
                  className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              )}
              
              <div className="flex space-x-6">
                {mainTabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveMainTab(tab.id)}
                    className={`
                      py-1 px-3 border-b-2 font-medium text-sm transition-colors
                      ${activeMainTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="w-full px-4 py-3">

        {activeMainTab === 'grid' && (
          <div className="space-y-3">
            {/* Grid Header with Timer Controls and Buttons */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-900">
                    {realTimeReferenceId}
                  </span>
                  {activeTaskId && (
                    <span className="text-sm font-mono text-green-600 bg-green-100 px-2 py-1 rounded">
                      {formatTimer(timerSeconds)}
                    </span>
                  )}
                </div>
                
                <div className="flex justify-center flex-1">
                  <Button
                    variant="compact"
                    color="purple"
                    onClick={handleShowAddTaskConfirm}
                  >
                    + New Task
                  </Button>
                </div>
                
                <div className="flex items-center space-x-2">
                  {/* Favorite Toggle Button */}
                  <button
                    onClick={() => {
                      if (!activeTaskId) return;
                      const updatedTasks = activeTasks.map(task => {
                        if (task.id === activeTaskId) {
                          const newFavorite = task.isFavorite === 'YES' ? 'NO' : 'YES';
                          return { ...task, isFavorite: newFavorite };
                        }
                        return task;
                      });
                      setActiveTasks(updatedTasks);
                    }}
                    disabled={!activeTaskId}
                    className="p-1.5 hover:bg-gray-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg 
                      className="w-5 h-5" 
                      fill={activeTasks.find(t => t.id === activeTaskId)?.isFavorite === 'YES' ? "currentColor" : "none"} 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                      style={{ color: activeTasks.find(t => t.id === activeTaskId)?.isFavorite === 'YES' ? '#fbbf24' : '#9ca3af' }}
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" 
                      />
                    </svg>
                  </button>
                  
                  {/* Always show buttons, but disable when no active task */}
                  {activeTasks.find(t => t.id === activeTaskId)?.status === 'active' ? (
                    <Button
                      variant="compact"
                      color="orange"
                      onClick={handlePauseTask}
                      disabled={!activeTaskId}
                    >
                      Pause
                    </Button>
                  ) : (
                    <Button
                      variant="compact"
                      color="green"
                      onClick={handleResumeTask}
                      disabled={!activeTaskId}
                    >
                      Resume
                    </Button>
                  )}
                  <Button
                    variant="compact"
                    color="blue"
                    onClick={handleShowCompleteTaskConfirm}
                    disabled={!activeTaskId}
                  >
                    Complete
                  </Button>
                  <Button
                    variant="compact"
                    color="red"
                    onClick={() => activeTaskId && handleShowDeleteTaskConfirm(activeTaskId)}
                    disabled={!activeTaskId}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>

             {/* Excel-Style Grid Table - Responsive Width */}
            <GridProvider
              rows={activeTasks}
              columnConfig={DEFAULT_COLUMN_CONFIG}
              focusedCell={focusedCell}
              onFocusedCellChange={(newFocusedCell) => {
                setFocusedCell(newFocusedCell);
                setIsKeyboardNavigating(true);
              }}
              onCellChange={(rowIndex, colIndex, newValue) => {
                console.log('[GridProvider] Cell changed:', { rowIndex, colIndex, newValue });
                // Cell changes are handled by individual field onChange handlers
              }}
              onCellFocus={(rowIndex, colIndex) => {
                console.log('[GridProvider] Cell focused:', { rowIndex, colIndex });
              }}
              defaultFocusedCell={{ rowIndex: 0, colIndex: 1 }}
            >
               <div 
                 ref={tableContainerRef}
                 className="bg-white border border-gray-300 overflow-visible"
               >
                 <div className="overflow-x-auto overflow-y-visible">
                   <table 
                     className="border-collapse w-full" 
                     style={{ 
                       tableLayout: 'fixed',
                       width: '100%'
                     }}
                   >
                  <thead className="bg-gray-100">
                    <tr>
                      {renderResizableHeader(0, "text-center")}
                      {renderResizableHeader(1, "text-center")}
                      {renderResizableHeader(2, "text-center")}
                      {renderResizableHeader(3, "text-center")}
                      {renderResizableHeader(4, "text-center")}
                      {renderResizableHeader(5, "text-center")}
                      {renderResizableHeader(6, "text-center")}
                      {renderResizableHeader(7, "text-center")}
                      {renderResizableHeader(8, "text-center")}
                      {renderResizableHeader(9, "text-center")}
                      {renderResizableHeader(10, "text-center")}
                      {renderResizableHeader(11, "text-center")}
                      {renderResizableHeader(12, "text-center")}
                      {renderResizableHeader(13, "text-center")}
                      {renderResizableHeader(14, "text-center")}
                    </tr>
                  </thead>
                  <tbody>
                    {activeTasks.map((task, index) => {
                      const functionName = task.formData?.function 
                        ? functionChoices.find(f => f.value === task.formData.function)?.label || 'Unknown'
                        : 'Unassigned';
                      
                      const reportTypeName = task.formData?.reportFacilityType
                        ? reportFacilityTypeChoices.find(f => f.value === task.formData.reportFacilityType)?.label || 'Unknown'
                        : 'Unknown';

                      const isActive = task.id === activeTaskId;
                      const status = task.status === 'active' ? 'Running' : 
                                   task.status === 'paused' ? 'Paused' : 'Not Started';

                      return (
                        <tr 
                          key={task.id} 
                          className={`
                            ${task.status === 'active' && isActive
                              ? 'bg-green-50 border-l-4 border-l-green-500 shadow-sm' 
                              : task.status === 'paused'
                              ? 'bg-orange-50 border-l-4 border-l-orange-500 shadow-sm'
                              : index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                            }
                            hover:bg-blue-50 cursor-pointer transition-all duration-200 relative
                          `}
                          style={{ height: `${getRowHeight(index)}px` }}
                          onClick={() => handleSwitchTask(task.id)}
                        >
                          {/* Timer */}
                          <GridCell
                            rowIndex={index}
                            colIndex={0}
                            width={getColumnWidth(0)}
                            variant="timer"
                            isActive={isActive}
                            resizeHandle={true}
                            onResizeMouseDown={handleRowMouseDown}
                          >
                            <div 
                              className={`w-full h-full px-2 py-1 text-sm text-center font-mono flex items-center justify-center cursor-pointer ${
                              task.status === 'active' && isActive 
                                ? 'bg-green-100 text-green-800 font-bold' 
                                : task.status === 'paused'
                                ? 'bg-orange-100 text-orange-800 font-medium'
                                : task.accumulatedSeconds > 0
                                ? 'bg-gray-100 text-gray-700 font-medium'
                                : 'bg-gray-50 text-gray-500'
                            }`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSwitchTask(task.id);
                              }}
                            >
                              {task.status === 'active' && isActive ? (
                                <span className="text-green-800 font-bold">
                                  {formatTableTimer(timerSeconds)}
                                </span>
                              ) : task.status === 'paused' ? (
                                <span className="text-orange-800 font-medium">
                                  {isActive ? formatTableTimer(timerSeconds) : `${Math.round(task.accumulatedSeconds / 60)}m`}
                                </span>
                              ) : task.accumulatedSeconds > 0 ? (
                                `${Math.round(task.accumulatedSeconds / 60)}m`
                              ) : (
                                '0m'
                              )}
                            </div>
                          </GridCell>
                          
                          {/* Function */}
                          <GridCell
                            rowIndex={index}
                            colIndex={1}
                            variant="dropdown"
                            isActive={isActive}
                          >
                            <SearchableDropdown
                              options={functionChoices}
                              value={task.formData?.function || ''}
                              onChange={(value) => updateTaskByIndex(index, { function: value })}
                              placeholder="Select function"
                              fieldName="function"
                              variant="excel"
                              forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 1}
                              forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 1)}
                              onOpen={() => handleDropdownOpen(index, 1)}
                              onClose={handleDropdownClose}
                            />
                          </GridCell>
                          
                          {/* Report Type */}
                          <GridCell
                            rowIndex={index}
                            colIndex={2}
                            variant="dropdown"
                            isActive={isActive}
                          >
                            <DynamicRelationshipField
                              fieldName="sk_reportfacilitytype"
                              parentValue={task.formData?.function}
                              entity={config.tables.staffEntry}
                              value={task.formData?.reportFacilityType || ''}
                              onChange={(value) => updateTaskByIndex(index, { reportFacilityType: value })}
                              placeholder="Select report type"
                              options={reportFacilityTypeChoices}
                              variant="excel"
                              forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 2}
                              forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 2)}
                              onOpen={() => handleDropdownOpen(index, 2)}
                              onClose={handleDropdownClose}
                            />
                          </GridCell>
                          
                          {/* Territory */}
                          <GridCell
                            rowIndex={index}
                            colIndex={3}
                            variant="dropdown"
                            isActive={isActive}
                          >
                            <DynamicRelationshipField
                              fieldName="sk_territory"
                              parentValue={null}
                              entity={config.tables.staffEntry}
                              value={task.formData?.territory || ''}
                              onChange={(value) => updateTaskByIndex(index, { territory: value })}
                              placeholder="Select territory"
                              options={territoryChoices}
                              variant="excel"
                              forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 3}
                              forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 3)}
                              onOpen={() => handleDropdownOpen(index, 3)}
                              onClose={handleDropdownClose}
                            />
                            {renderResizeHandle(3)}
                          </GridCell>
                          
                          {/* Branch */}
                          <GridCell
                            rowIndex={index}
                            colIndex={4}
                            variant="dropdown"
                            isActive={isActive}
                          >
                            <DynamicRelationshipField
                              fieldName="sk_branch"
                              parentValue={task.formData?.territory}
                              entity={config.tables.staffEntry}
                              value={task.formData?.branch || ''}
                              onChange={(value) => updateTaskByIndex(index, { branch: value })}
                              placeholder="Select Branch"
                              options={branchChoices}
                              variant="excel"
                              forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 4}
                              forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 4)}
                              onOpen={() => handleDropdownOpen(index, 4)}
                              onClose={handleDropdownClose}
                            />
                          </GridCell>
                          
                          {/* Region */}
                          <GridCell
                            rowIndex={index}
                            colIndex={5}
                            variant="dropdown"
                            isActive={isActive}
                          >
                            <DynamicRelationshipField
                              fieldName="sk_region"
                              parentValue={task.formData?.branch}
                              entity={config.tables.staffEntry}
                              value={task.formData?.region || ''}
                              onChange={(value) => updateTaskByIndex(index, { region: value })}
                              placeholder="Select Region"
                              options={regionChoices}
                              variant="excel"
                              forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 5}
                              forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 5)}
                              onOpen={() => handleDropdownOpen(index, 5)}
                              onClose={handleDropdownClose}
                            />
                          </GridCell>
                          
                          {/* Status */}
                          <GridCell
                            rowIndex={index}
                            colIndex={6}
                            variant="dropdown"
                            isActive={isActive}
                          >
                            <DynamicRelationshipField
                              fieldName="sk_reportfacilitystatus"
                              parentValue={null}
                              entity={config.tables.staffEntry}
                              value={task.formData?.reportFacilityStatus || ''}
                              onChange={(value) => updateTaskByIndex(index, { reportFacilityStatus: value })}
                              placeholder="Select status"
                              options={statusChoices}
                              variant="excel"
                              forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 6}
                              forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 6)}
                              onOpen={() => handleDropdownOpen(index, 6)}
                              onClose={handleDropdownClose}
                            />
                          </GridCell>
                          
                          {/* RIM # */}
                          <GridCell
                            rowIndex={index}
                            colIndex={7}
                            variant="text"
                            isActive={isActive}
                          >
                            <input
                              ref={(el) => textInputRefs.current[`${index}-7`] = el}
                              type="text"
                              value={task.formData?.customerRim || ''}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^\d]/g, '');
                              if (value.length <= 10) {
                                updateTaskByIndex(index, { customerRim: value });
                              }
                            }}
                            onFocus={() => {
                                // Close any open dropdowns when text input gets focus
                                if (openDropdown) {
                                  handleDropdownClose();
                                }
                                // Update selection state for copy functionality
                                setSelectionStart({ rowIndex: index, colIndex: 7 });
                                setSelectionEnd({ rowIndex: index, colIndex: 7 });
                              }}
                              placeholder="RIM #"
                              maxLength={10}
                              className="excel-cell-input text-center"
                            />
                          </GridCell>
                          
                          {/* Customer Name */}
                          <GridCell
                            rowIndex={index}
                            colIndex={8}
                            variant="text"
                            isActive={isActive}
                          >
                            <input
                              ref={(el) => textInputRefs.current[`${index}-8`] = el}
                            type="text"
                            value={task.formData?.customerName || ''}
                            onChange={(e) => updateTaskByIndex(index, { customerName: e.target.value })}
                            onFocus={() => {
                                // Close any open dropdowns when text input gets focus
                                if (openDropdown) {
                                  handleDropdownClose();
                                }
                                // Update selection state for copy functionality
                                setSelectionStart({ rowIndex: index, colIndex: 8 });
                                setSelectionEnd({ rowIndex: index, colIndex: 8 });
                              }}
                              placeholder="Enter customer name"
                              className="excel-cell-input text-center"
                            />
                          </GridCell>
                          
                          {/* Ticket Number */}
                          <GridCell
                            rowIndex={index}
                            colIndex={9}
                            variant="text"
                            isActive={isActive}
                          >
                            <input
                              ref={(el) => textInputRefs.current[`${index}-9`] = el}
                            type="text"
                            value={task.formData?.ticketNumberAccount || ''}
                            onChange={(e) => updateTaskByIndex(index, { ticketNumberAccount: e.target.value })}
                            onFocus={() => {
                                // Close any open dropdowns when text input gets focus
                                if (openDropdown) {
                                  handleDropdownClose();
                                }
                                // Update selection state for copy functionality
                                setSelectionStart({ rowIndex: index, colIndex: 9 });
                                setSelectionEnd({ rowIndex: index, colIndex: 9 });
                              }}
                              placeholder="Enter ticket #"
                              className="excel-cell-input text-center"
                            />
                          </GridCell>
                          
                          {/* Amount */}
                          <GridCell
                            rowIndex={index}
                            colIndex={10}
                            variant="text"
                            isActive={isActive}
                          >
                            <input
                              ref={(el) => textInputRefs.current[`${index}-10`] = el}
                            type="text"
                            value={task.formData?.amount || ''}
                            onChange={(e) => updateTaskByIndex(index, { amount: e.target.value })}
                            onFocus={() => {
                                // Close any open dropdowns when text input gets focus
                                if (openDropdown) {
                                  handleDropdownClose();
                                }
                                // Update selection state for copy functionality
                                setSelectionStart({ rowIndex: index, colIndex: 10 });
                                setSelectionEnd({ rowIndex: index, colIndex: 10 });
                              }}
                              placeholder="0.00"
                              className="excel-cell-input text-right"
                            />
                          </GridCell>
                          
                          {/* Currency Type */}
                          <GridCell
                            rowIndex={index}
                            colIndex={11}
                            variant="dropdown"
                            isActive={isActive}
                          >
                            <DynamicRelationshipField
                              fieldName={config.fields.staffEntry.currencyType.logicalName}
                              parentValue=""
                              entity={config.tables.staffEntry}
                              value={task.formData?.currencyType || ''}
                              onChange={(value) => updateTaskByIndex(index, { currencyType: value })}
                              placeholder="Select currency"
                              options={currencyTypeChoices}
                              variant="excel"
                              forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 11}
                              forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 11)}
                              onOpen={() => handleDropdownOpen(index, 11)}
                              onClose={handleDropdownClose}
                            />
                          </GridCell>
                          
                          {/* First Time Submission */}
                          <GridCell
                            rowIndex={index}
                            colIndex={12}
                            variant="dropdown"
                            isActive={isActive}
                          >
                            <DynamicRelationshipField
                              fieldName={config.fields.staffEntry.firstTimeSubmissionLoan.logicalName}
                              parentValue=""
                              entity={config.tables.staffEntry}
                              value={task.formData?.firstTimeSubmissionLoan || ''}
                              onChange={(value) => updateTaskByIndex(index, { firstTimeSubmissionLoan: value })}
                              placeholder="Select"
                              options={firstTimeSubmissionChoices}
                              variant="excel"
                              forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 12}
                              forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 12)}
                              onOpen={() => handleDropdownOpen(index, 12)}
                              onClose={handleDropdownClose}
                            />
                          </GridCell>
                          
                          {/* Action Comments */}
                          <GridCell
                            rowIndex={index}
                            colIndex={13}
                            variant="textarea"
                            isActive={isActive}
                          >
                            <textarea
                              ref={(el) => textInputRefs.current[`${index}-13`] = el}
                            value={task.formData?.actionTakenComments || ''}
                            onChange={(e) => updateTaskByIndex(index, { actionTakenComments: e.target.value })}
                             onFocus={() => {
                                // Close any open dropdowns when text input gets focus
                                if (openDropdown) {
                                  handleDropdownClose();
                                }
                                // Update selection state for copy functionality
                                setSelectionStart({ rowIndex: index, colIndex: 13 });
                                setSelectionEnd({ rowIndex: index, colIndex: 13 });
                              }}
                              rows={1}
                              className="excel-cell-textarea text-center"
                              placeholder="Enter comments..."
                              onInput={(e) => {
                                e.target.style.height = 'auto';
                                e.target.style.height = '32px';
                              }}
                            />
                          </GridCell>
                          
                          {/* Inbox Date/Time */}
                          <GridCell
                            rowIndex={index}
                            colIndex={14}
                            variant="text"
                            isActive={isActive}
                          >
                            <div 
                              className="relative w-full h-full cursor-pointer flex items-center justify-center"
                              onClick={(e) => {
                                // Trigger the hidden datetime picker
                                const input = e.currentTarget.querySelector('input[type="datetime-local"]');
                                if (input) {
                                  try {
                                    if (input.showPicker) {
                                      input.showPicker();
                                    } else {
                                      input.focus();
                                      input.click();
                                    }
                                  } catch (err) {
                                    input.focus();
                                  }
                                }
                              }}
                            >
                              {/* Compact Visual Display */}
                              {task.formData?.inboxDateTime ? (
                                <div className="flex flex-col items-center justify-center text-xs leading-tight space-y-0.5">
                                  {/* Top row: Year + Time */}
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-gray-800">
                                      {new Date(task.formData.inboxDateTime).getFullYear()}
                                    </span>
                                    <span className="text-gray-700 font-medium tabular-nums">
                                      {new Date(task.formData.inboxDateTime).toLocaleTimeString('en-US', { 
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: false
                                      })}
                                    </span>
                                  </div>
                                  {/* Bottom row: Month + Calendar Icon + Day */}
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-blue-600 font-semibold uppercase">
                                      {new Date(task.formData.inboxDateTime).toLocaleDateString('en-US', { month: 'short' })}
                                    </span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <span className="text-gray-800 font-semibold tabular-nums">
                                      {String(new Date(task.formData.inboxDateTime).getDate()).padStart(2, '0')}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-center justify-center text-gray-400">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                </div>
                              )}
                              
                              {/* Hidden datetime-local input for native picker */}
                              <input
                                ref={(el) => textInputRefs.current[`${index}-14`] = el}
                                type="datetime-local"
                                value={task.formData?.inboxDateTime || ''}
                                onChange={(e) => updateTaskByIndex(index, { inboxDateTime: e.target.value })}
                                onFocus={() => {
                                  if (openDropdown) {
                                    handleDropdownClose();
                                  }
                                  // Update selection state for copy functionality
                                  setSelectionStart({ rowIndex: index, colIndex: 14 });
                                  setSelectionEnd({ rowIndex: index, colIndex: 14 });
                                }}
                                className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
                                tabIndex={-1}
                              />
                            </div>
                          </GridCell>
                          
                        </tr>
                      );
                    })}
                    
                    
                    {/* Empty state */}
                    {activeTasks.length === 0 && (
                      <tr>
                        <td colSpan="17" className="px-2 py-4 text-center text-gray-500 border-b border-gray-300">
                          No active tasks. Click "+ New Task" above to create a new task.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </GridProvider>
          </div>
        )}

        {activeMainTab === 'performance' && (
          <Card>
            <div className="p-8 text-center text-gray-500">
              Performance tab - Coming soon
            </div>
          </Card>
        )}

        {activeMainTab === 'schedule' && (
          <Card>
            <div className="p-8 text-center text-gray-500">
              Schedule tab - Coming soon
            </div>
          </Card>
        )}

        {activeMainTab === 'settings' && (
          <Card>
            <div className="p-8 text-center text-gray-500">
              Settings tab - Coming soon
            </div>
          </Card>
        )}
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        isOpen={showAddTaskConfirm}
        onClose={() => setShowAddTaskConfirm(false)}
        onConfirm={handleConfirmAddTask}
        title="Create New Task"
        message="Are you sure you want to create a new task? This will start a new timer and create a new entry."
        variant="primary"
        confirmText="Create Task"
        cancelText="Cancel"
      />

      <ConfirmModal
        isOpen={showCompleteTaskConfirm}
        onClose={() => setShowCompleteTaskConfirm(false)}
        onConfirm={handleConfirmCompleteTask}
        title="Complete Task"
        message="Are you sure you want to complete this task? This will save the entry to the database and remove it from active tasks. This action cannot be undone."
        variant="success"
        confirmText="Complete Task"
        cancelText="Cancel"
        loading={isSaving}
      />

      <ConfirmModal
        isOpen={showDeleteTaskConfirm}
        onClose={() => setShowDeleteTaskConfirm(false)}
        onConfirm={handleConfirmDeleteTask}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone and all progress will be lost."
        variant="danger"
        confirmText="Delete Task"
        cancelText="Cancel"
      />
    </div>
  );
};

export default StaffPage;
