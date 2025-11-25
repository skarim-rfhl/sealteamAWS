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
import { PageWrapper, Button, Card, FormSection, FormGrid, DateInput, SmartTimeInput, Input, ConfirmModal, GridTable } from '../components';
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
  const [focusedCell, setFocusedCell] = useState({ rowIndex: 0, colIndex: 0 });
  const [isKeyboardNavigating, setIsKeyboardNavigating] = useState(false);
  
  // Cell range selection state
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectionEnd, setSelectionEnd] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  
  // Copy/paste state
  const [copiedData, setCopiedData] = useState(null);
  
  // Undo/redo state
  const [actionHistory, setActionHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [maxHistorySize] = useState(20);
  
  // Single dropdown open state
  const [openDropdown, setOpenDropdown] = useState(null); // { rowIndex, colIndex }
  
  // Single row selection state (for easy row focusing)
  const [focusedRowIndex, setFocusedRowIndex] = useState(0); // Index of focused row
  
  // Centralized column configuration
  const DEFAULT_COLUMN_CONFIG = {
    0: { label: "Select", width: 30, minWidth: 30, maxWidth: 30 }, // Row selection column (static size)
    1: { label: "Function", width: 120, minWidth: 30, maxWidth: 300 },
    2: { label: "Report Type", width: 140, minWidth: 30, maxWidth: 300 },
    3: { label: "Territory", width: 100, minWidth: 30, maxWidth: 300 },
    4: { label: "Branch", width: 100, minWidth: 30, maxWidth: 300 },
    5: { label: "Region", width: 100, minWidth: 30, maxWidth: 300 },
    6: { label: "Status", width: 80, minWidth: 30, maxWidth: 300 },
    7: { label: "RIM #", width: 80, minWidth: 20, maxWidth: 300 }, // Text input - lower min width
    8: { label: "Customer Name", width: 150, minWidth: 20, maxWidth: 300 }, // Text input - lower min width
    9: { label: "Ticket #", width: 120, minWidth: 20, maxWidth: 300 }, // Text input - lower min width
    10: { label: "Amount", width: 100, minWidth: 20, maxWidth: 300 }, // Text input - lower min width
    11: { label: "Currency", width: 100, minWidth: 30, maxWidth: 300 },
    12: { label: "First Time", width: 120, minWidth: 30, maxWidth: 300 },
    13: { label: "Inbox Date/Time", width: 140, minWidth: 30, maxWidth: 300 },
    14: { label: "Comments", width: 200, minWidth: 30, maxWidth: 300 },
    15: { label: "Timer", width: 60, minWidth: 30, maxWidth: 300 }
  };
  
  // Column widths state - derived from config
  const [columnWidths, setColumnWidths] = useState(() => {
    const widths = {};
    Object.keys(DEFAULT_COLUMN_CONFIG).forEach(key => {
      widths[key] = DEFAULT_COLUMN_CONFIG[key].width;
    });
    return widths;
  });

  // Invalid cells state for visual feedback
  const [invalidCells, setInvalidCells] = useState(new Set());

  // Row heights state - default to 32px (2rem)
  const [rowHeights, setRowHeights] = useState(() => {
    const heights = {};
    // Initialize with default height for existing rows
    return heights;
  });

  // Default row height
  const DEFAULT_ROW_HEIGHT = 32; // 2rem in pixels

  // Confirmation modal states
  const [showAddTaskConfirm, setShowAddTaskConfirm] = useState(false);
  const [showCompleteTaskConfirm, setShowCompleteTaskConfirm] = useState(false);
  const [showDeleteTaskConfirm, setShowDeleteTaskConfirm] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Refs for text inputs to allow direct focusing
  const textInputRefs = useRef({});
  
  // Handle dropdown open/close to ensure only one is open at a time
  const handleDropdownOpen = (rowIndex, colIndex) => {
    console.log(`[DEBUG] Opening dropdown at row ${rowIndex}, col ${colIndex}`);
    setOpenDropdown({ rowIndex, colIndex });
  };
  
  const handleDropdownClose = () => {
    console.log(`[DEBUG] Closing dropdown`);
    setOpenDropdown(null);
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
  
  // Load column widths from localStorage
  const loadColumnWidths = () => {
    try {
      const saved = localStorage.getItem('staffPage_columnWidths');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge with default config to ensure all columns exist
        const defaultWidths = {};
        Object.keys(DEFAULT_COLUMN_CONFIG).forEach(key => {
          defaultWidths[key] = DEFAULT_COLUMN_CONFIG[key].width;
        });
        setColumnWidths({ ...defaultWidths, ...parsed });
      }
    } catch (e) {
      console.warn('Failed to load column widths:', e);
    }
  };

  // Handle viewport resize to maintain column ratios
  useEffect(() => {
    if (activeMainTab !== 'grid') return;

    let timeoutId;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        const container = document.querySelector('.overflow-x-auto');
        if (container) {
          const containerWidth = container.clientWidth;
          const currentTableWidth = getTotalTableWidth();
          
          // Only resize if there's a significant difference (avoid tiny adjustments)
          if (Math.abs(containerWidth - currentTableWidth) > 50) {
            resizeColumnsToFitContainer(containerWidth);
          }
        }
      }, 150); // Debounce resize events
    };

    window.addEventListener('resize', handleResize);
    
    // Also trigger on initial load
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeoutId);
    };
  }, [activeMainTab, columnWidths]);
  
  // Save column widths to localStorage
  const saveColumnWidths = (newWidths) => {
    try {
      localStorage.setItem('staffPage_columnWidths', JSON.stringify(newWidths));
    } catch (e) {
      console.warn('Failed to save column widths:', e);
    }
  };
  
  // Handle column resize
  const handleColumnResize = (colIndex, newWidth) => {
    const config = DEFAULT_COLUMN_CONFIG[colIndex];
    if (!config) return;
    
    const clampedWidth = Math.max(config.minWidth, Math.min(config.maxWidth, newWidth));
    const newWidths = { ...columnWidths, [colIndex]: clampedWidth };
    setColumnWidths(newWidths);
    saveColumnWidths(newWidths);
  };
  
  // Render row selection header
  const renderSelectionHeader = () => {
    return (
      <th 
        className="px-1 py-2 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-b border-gray-300"
        style={{ width: '30px' }}
      >
        &nbsp;
      </th>
    );
  };

  // Render resizable column header
  const renderResizableHeader = (colIndex, alignment = 'text-left', isLast = false) => {
    const config = DEFAULT_COLUMN_CONFIG[colIndex];
    if (!config) return null;
    
    const percentages = getColumnWidthPercentages();
    
    return (
      <th 
        className={`px-2 py-2 ${alignment} text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-b border-gray-300 relative`}
        style={{ width: percentages[colIndex] }}
      >
        {config.label}
        {!isLast && (
          <div
            className="absolute top-0 right-0 w-1 h-full bg-transparent hover:bg-blue-500 cursor-col-resize opacity-0 hover:opacity-100 transition-opacity"
            onMouseDown={(e) => handleHeaderMouseDown(e, colIndex)}
            title={`Drag to resize column (${config.minWidth}-${config.maxWidth}px)`}
          />
        )}
      </th>
    );
  };
  
  // Calculate total table width based on column widths
  const getTotalTableWidth = () => {
    return Object.values(columnWidths).reduce((total, width) => total + width, 0);
  };

  // Calculate column ratios based on current widths
  const getColumnRatios = () => {
    const totalWidth = getTotalTableWidth();
    const ratios = {};
    Object.keys(columnWidths).forEach(key => {
      ratios[key] = columnWidths[key] / totalWidth;
    });
    return ratios;
  };

  // Resize columns to fit container width while maintaining ratios
  const resizeColumnsToFitContainer = (containerWidth) => {
    const ratios = getColumnRatios();
    const newWidths = {};
    
    Object.keys(ratios).forEach(key => {
      const newWidth = Math.max(DEFAULT_COLUMN_CONFIG[key].minWidth, containerWidth * ratios[key]);
      newWidths[key] = newWidth;
    });
    
    setColumnWidths(newWidths);
    saveColumnWidths(newWidths);
  };

  // Convert column widths to percentages for responsive behavior
  const getColumnWidthPercentages = () => {
    const totalWidth = getTotalTableWidth();
    const percentages = {};
    Object.keys(columnWidths).forEach(key => {
      percentages[key] = `${(columnWidths[key] / totalWidth) * 100}%`;
    });
    return percentages;
  };

  // Helper to get percentage width for a specific column
  const getColumnWidth = (colIndex) => {
    const totalWidth = getTotalTableWidth();
    return `${(columnWidths[colIndex] / totalWidth) * 100}%`;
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
      
      setRowHeights(prev => ({
        ...prev,
        [rowIndex]: newHeight
      }));
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };
  
  // Render table cell with dynamic width
  const renderTableCell = (index, colIndex, children, additionalClasses = "") => {
    const percentages = getColumnWidthPercentages();
    
    return (
      <td 
        className={getCellClassName(index, colIndex, `border-r border-b border-gray-300 p-0 ${additionalClasses}`)}
        data-row={index}
        data-col={colIndex}
        style={{ width: percentages[colIndex] }}
        onClick={(e) => { e.stopPropagation(); focusCell(index, colIndex); }}
        onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, colIndex, e); }}
        onMouseEnter={() => handleCellMouseEnter(index, colIndex)}
        onMouseUp={handleCellMouseUp}
      >
        {children}
      </td>
    );
  };
  
  // Handle header mouse down for column resizing
  const handleHeaderMouseDown = (e, colIndex) => {
    e.preventDefault();
    e.stopPropagation();
    
    const startX = e.clientX;
    const startWidth = columnWidths[colIndex];
    
    const handleMouseMove = (e) => {
      const newWidth = startWidth + (e.clientX - startX);
      handleColumnResize(colIndex, newWidth);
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

  // Load active tasks from Dataverse on mount
  useEffect(() => {
    loadActiveTasks();
  }, [currentUser]);

  // Load active tasks from localStorage first, then Dataverse
  const loadActiveTasks = async () => {
    try {
      setIsLoading(true);

      if (!currentUser || !staffData) {
        console.log('[StaffPage] No current user or staff data');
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
              console.log('[StaffPage] Loaded tasks from localStorage (saved', hoursSinceSave.toFixed(1), 'hours ago)');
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
            console.log('[StaffPage] Current staff member not found in staff data');
            return null;
          }

          // Parse sk_tasks field
          const tasksJson = currentStaff.sk_tasks || currentStaff.tasks;
          
          if (tasksJson) {
            const tasksData = JSON.parse(tasksJson);
            const tasks = tasksData.activeTasks || [];
            console.log('[StaffPage] Loaded tasks from Dataverse');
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
        console.log('[StaffPage] Setting loaded tasks:', tasks);
        setActiveTasks(tasks);
        
        // Set first active task as current, or first task if none active
        const activeTask = tasks.find(t => t.status === 'active');
        if (activeTask) {
          console.log('[StaffPage] Setting active task:', activeTask.id, 'with formData:', activeTask.formData);
          setActiveTaskId(activeTask.id);
          // Calculate elapsed time since last active
          if (activeTask.lastActiveTime) {
            const elapsed = Math.floor((Date.now() - new Date(activeTask.lastActiveTime).getTime()) / 1000);
            setTimerSeconds(elapsed);
          }
        } else if (tasks.length > 0) {
          console.log('[StaffPage] Setting first task as active:', tasks[0].id, 'with formData:', tasks[0].formData);
          setActiveTaskId(tasks[0].id);
        }
      } else {
        console.log('[StaffPage] No active tasks found');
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

  // Save active tasks to Dataverse (debounced)
  const saveActiveTasks = useCallback(async (tasks) => {
    try {
      if (!currentUser || !staffData) {
        console.log('[StaffPage] Cannot save: No current user or staff data');
        return;
      }

      const currentStaff = staffData.find(staff => 
        staff.sk_name === currentUser.fullName || 
        staff.sk_name === currentUser.name ||
        staff.id === currentUser.id
      );

      if (!currentStaff) {
        console.log('[StaffPage] Cannot save: Current staff member not found');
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

      console.log('[StaffPage] Saving tasks for staff GUID:', staffId, 'Staff name:', currentStaff.sk_name);
      console.log('[StaffPage] Using field name:', tasksFieldLogicalName);
      console.log('[StaffPage] Table name:', staffTableLogicalName);

      await Xrm.WebApi.updateRecord(staffTableLogicalName, staffId, {
        [tasksFieldLogicalName]: tasksJson
      });

      console.log('[StaffPage] Tasks saved to Dataverse');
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
      console.log('[StaffPage] Auto-saved tasks to localStorage');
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
    console.log('[StaffPage] Generating reference ID');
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
    console.log('[StaffPage] Generated reference ID:', refId);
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
        console.log('[DEBUG] Calculated working minutes:', finalMinutes, 'from seconds:', finalAccumulatedSeconds);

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

      // Debug: Log the entry data being posted
      console.log('[DEBUG] Posting entry data:', entryData);
      console.log('[DEBUG] OfficerWorkingMinutes field name:', config.fields.staffEntry.officerWorkingMinutes);
      console.log('[DEBUG] Working minutes value being posted:', entryData.officerWorkingMinutes);
      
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

  // Debug logging
  useEffect(() => {
    console.log('[StaffPage] Debug info:');
    console.log('- functionChoices:', functionChoices);
    console.log('- statusChoices:', statusChoices);
    console.log('- activeTasks:', activeTasks);
    console.log('- activeTaskId:', activeTaskId);
    console.log('- activeTask:', activeTask);
    console.log('- formData:', formData);
  }, [functionChoices, statusChoices, activeTasks, activeTaskId, activeTask, formData]);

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
      console.log('[DEBUG] Grid state saved to localStorage');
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
          console.log('[DEBUG] Loading grid state from localStorage');
          setActiveTasks(gridState.activeTasks);
          setFocusedCell(gridState.focusedCell || { rowIndex: 0, colIndex: 0 });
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
      console.log('[DEBUG] Undoing action:', action);
      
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
      console.log('[DEBUG] Redoing action:', nextAction);
      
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

  // Handle mouse down on cell (start selection)
  const handleCellMouseDown = (rowIndex, colIndex, event) => {
    // Only start selection on left mouse button
    if (event.button !== 0) return;
    
    setSelectionStart({ rowIndex, colIndex });
    setSelectionEnd({ rowIndex, colIndex });
    setIsSelecting(true);
    setFocusedCell({ rowIndex, colIndex });
    setIsKeyboardNavigating(true);
  };

  // Handle mouse enter on cell (extend selection)
  const handleCellMouseEnter = (rowIndex, colIndex) => {
    if (isSelecting) {
      setSelectionEnd({ rowIndex, colIndex });
    }
  };

  // Handle mouse up (end selection)
  const handleCellMouseUp = () => {
    setIsSelecting(false);
  };

  // Add global mouse up listener to end selection
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsSelecting(false);
    };
    
    if (isSelecting) {
      document.addEventListener('mouseup', handleGlobalMouseUp);
      return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
    }
  }, [isSelecting]);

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

  // ============================================================================
  // GRID KEYBOARD NAVIGATION
  // ============================================================================

  // Load centralized grid state when switching to grid tab
  useEffect(() => {
    if (activeMainTab === 'grid') {
      // Try to load centralized state first
      const stateLoaded = loadGridState();
      
      // Load column widths
      loadColumnWidths();
      
      if (!stateLoaded) {
        // Fallback to old focus position system
        const savedFocus = localStorage.getItem('staffPage_focusedCell');
        if (savedFocus) {
          try {
            const { rowIndex, colIndex } = JSON.parse(savedFocus);
            setFocusedCell({ rowIndex: Math.max(0, rowIndex), colIndex: Math.max(0, colIndex) });
            setIsKeyboardNavigating(true);
            
            setTimeout(() => {
              scrollToCell(Math.max(0, rowIndex), Math.max(0, colIndex));
            }, 100);
          } catch (e) {
            console.warn('Failed to parse saved focus position:', e);
          }
        } else {
          // No saved position, focus top-left and scroll to it
          setFocusedCell({ rowIndex: 0, colIndex: 0 });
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
      // Only handle Escape to close dropdown
      if (e.key === 'Escape') {
        e.preventDefault();
        handleDropdownClose();
      }
      return;
    }

    // Handle typing in text cells
    const fieldName = getFieldNameForColumn(focusedCell.colIndex);
    const isTextField = ['customerRim', 'customerName', 'ticketNumberAccount', 'amount'].includes(fieldName);
    
    if (isTextField && !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Escape', 'Enter'].includes(e.key)) {
      // Allow typing in text fields - don't prevent default
      return;
    }

    const { rowIndex, colIndex } = focusedCell;
    const maxRows = Math.max(0, activeTasks.length - 1);
    const minDataCol = 1; // First data column (Function)
    const maxDataCol = 14; // Last data column (Comments) - exclude selection (0) and timer (15)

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
          // Wrap to first data column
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
            newColIndex = minDataCol;
            shouldUpdate = true;
          }
        }
        break;
      case 'Enter':
        e.preventDefault();
        // Focus the input in the current cell
        const cellInput = document.querySelector(`[data-row="${rowIndex}"][data-col="${colIndex}"] input, [data-row="${rowIndex}"][data-col="${colIndex}"] button`);
        if (cellInput) {
          cellInput.focus();
          if (cellInput.click) cellInput.click();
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
      setFocusedCell({ rowIndex: newRowIndex, colIndex: newColIndex });
      setIsKeyboardNavigating(true);
      
      // Auto-scroll to keep focused cell visible
      setTimeout(() => {
        scrollToCell(newRowIndex, newColIndex);
      }, 0);
    }
  };

  // Scroll to keep focused cell visible
  const scrollToCell = (rowIndex, colIndex) => {
    const cellElement = document.querySelector(`[data-row="${rowIndex}"][data-col="${colIndex}"]`);
    if (cellElement) {
      cellElement.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest'
      });
    }
  };

  // Focus a specific cell
  const focusCell = (rowIndex, colIndex) => {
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
      const isTextField = ['customerRim', 'customerName', 'ticketNumberAccount', 'amount'].includes(fieldName);
      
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

  // Copy cell data (supports single cell or range)
  const copyCell = (rowIndex, colIndex) => {
    console.log('[DEBUG] copyCell called - selectionStart:', selectionStart, 'selectionEnd:', selectionEnd);
    
    // Check if we have a selection range
    const bounds = getSelectionBounds();
    console.log('[DEBUG] Selection bounds:', bounds);
    
    if (bounds && (bounds.maxRow !== bounds.minRow || bounds.maxCol !== bounds.minCol)) {
      // Multi-cell copy
      console.log(`[DEBUG] Copying range: rows ${bounds.minRow}-${bounds.maxRow}, cols ${bounds.minCol}-${bounds.maxCol}`);
      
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
      console.log(`[DEBUG] Copying single cell at row ${rowIndex}, col ${colIndex}`);
      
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
  };

  // Paste cell data (supports single cell or range)
  const pasteCell = async (rowIndex, colIndex) => {
    console.log(`[DEBUG] Pasting to cell at row ${rowIndex}, col ${colIndex}`);
    
    try {
      // Get clipboard text
      const clipboardText = await navigator.clipboard.readText();
      console.log(`[DEBUG] Clipboard text: "${clipboardText}"`);
      
      if (!clipboardText) {
        addNotification('No data in clipboard', 'warning');
        return;
      }
      
      // Check if it's multi-cell data (contains tabs or newlines)
      const hasMultipleCells = clipboardText.includes('\t') || clipboardText.includes('\n');
      
      if (hasMultipleCells) {
        // Multi-cell paste
        console.log(`[DEBUG] Pasting multi-cell data`);
        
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
                console.log(`[DEBUG] Invalid paste value for ${fieldName}: "${cellValue}" -> "${validation.processedValue}"`);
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
        
        console.log(`[DEBUG] Cells pasted: ${cellsPasted}`);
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
        console.log(`[DEBUG] Pasting single cell`);
        
        if (rowIndex >= activeTasks.length) return;
        
        const task = activeTasks[rowIndex];
        if (!task || !task.formData) return;
        
        const fieldName = getFieldNameForColumn(colIndex);
        if (!fieldName) return;
        
        const currentValue = task.formData[fieldName] || '';
        
        // Validate the pasted value
        const validation = validateFieldValue(fieldName, clipboardText);
        console.log(`[DEBUG] Validation result:`, validation);
        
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

  // Get field name for column index
  const getFieldNameForColumn = (colIndex) => {
    const fieldMap = {
      1: 'function',           // Grid col 1 = Selection, col 2 = Function
      2: 'reportFacilityType', // Grid col 3 = Report Type
      3: 'territory',          // Grid col 4 = Territory
      4: 'branch',             // Grid col 5 = Branch
      5: 'region',             // Grid col 6 = Region
      6: 'reportFacilityStatus', // Grid col 7 = Status
      7: 'customerRim',        // Grid col 8 = RIM #
      8: 'customerName',       // Grid col 9 = Customer Name
      9: 'ticketNumberAccount', // Grid col 10 = Ticket #
      10: 'amount',            // Grid col 11 = Amount
      11: 'currencyType',      // Grid col 12 = Currency
      12: 'firstTimeSubmissionLoan', // Grid col 13 = First Time
      13: 'inboxDateTime',     // Grid col 14 = Inbox Date/Time
      14: 'actionTakenComments' // Grid col 15 = Comments
    };
    
    return fieldMap[colIndex] || null;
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
      'inboxDateTime': 13,
      'actionTakenComments': 14
    };
    
    return fieldMap[fieldName] ?? -1;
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
      
      // If conversion failed, it's invalid
      return { isValid: false, processedValue: 'N/A' };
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
    if (isSelected) classes += ' excel-grid-selected';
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
      {/* Compact Header with Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-2">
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
            
            
            {/* Right: Main Navigation Tabs */}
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

      {/* Tab Content */}
      <div className="w-full px-4 py-3">

        {activeMainTab === 'grid' && (
          <div className="space-y-3">
            {/* Grid Header with Timer Controls */}
            {activeTaskId && (
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-500">Active Task:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {(() => {
                        const activeTask = activeTasks.find(t => t.id === activeTaskId);
                        if (!activeTask) return 'None';
                        const functionName = activeTask.formData?.function 
                          ? functionChoices.find(f => f.value === activeTask.formData.function)?.label || 'Unknown'
                          : 'New Task';
                        const reportTypeName = activeTask.formData?.reportFacilityType
                          ? reportFacilityTypeChoices.find(f => f.value === activeTask.formData.reportFacilityType)?.label || 'Unknown'
                          : 'New Task';
                        return `${functionName} - ${reportTypeName}`;
                      })()}
                    </span>
                    <span className="text-sm font-mono text-green-600 bg-green-100 px-2 py-1 rounded">
                      {formatTimer(timerSeconds)}
                    </span>
                  </div>
                  
                  {/* Staff Name, Date & Reference ID - Centered */}
                  <div className="flex-1 flex justify-center">
                    <div className="bg-gray-50 border border-gray-200 rounded-md px-3 py-1 flex items-center space-x-4">
                      <span className="text-sm font-medium text-gray-700">
                        Staff: {currentUser?.fullName || currentUser?.name || 'Staff Member'}
                      </span>
                      <span className="text-sm font-medium text-gray-700">
                        Date: {new Date().toLocaleDateString()}
                      </span>
                      <span className="text-sm font-medium text-gray-700">
                        Reference ID: <code className="text-blue-800 font-mono">{realTimeReferenceId}</code>
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {activeTasks.find(t => t.id === activeTaskId)?.status === 'active' ? (
                      <Button
                        variant="compact"
                        color="orange"
                        onClick={handlePauseTask}
                      >
                        Pause
                      </Button>
                    ) : (
                      <Button
                        variant="compact"
                        color="green"
                        onClick={handleResumeTask}
                      >
                        Resume
                      </Button>
                    )}
                    <Button
                      variant="compact"
                      color="blue"
                      onClick={handleShowCompleteTaskConfirm}
                    >
                      Complete
                    </Button>
                    <Button
                      variant="compact"
                      color="red"
                      onClick={() => handleShowDeleteTaskConfirm(activeTaskId)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Excel-Style Grid Table - Full Width */
            <GridTable
              // Data props
              activeTasks={activeTasks}
              activeTaskId={activeTaskId}
              focusedRowIndex={focusedRowIndex}
              
              // State props
              openDropdown={openDropdown}
              invalidCells={invalidCells}
              
              // Choice field props
              functionChoices={functionChoices}
              reportFacilityTypeChoices={reportFacilityTypeChoices}
              territoryChoices={territoryChoices}
              branchChoices={branchChoices}
              regionChoices={regionChoices}
              statusChoices={statusChoices}
              currencyTypeChoices={currencyTypeChoices}
              firstTimeSubmissionChoices={firstTimeSubmissionChoices}
              
              // Handler props
              handleSwitchTask={handleSwitchTask}
              selectRow={selectRow}
              updateTaskByIndex={updateTaskByIndex}
              handleDropdownOpen={handleDropdownOpen}
              handleDropdownClose={handleDropdownClose}
              handleCellMouseDown={handleCellMouseDown}
              handleCellMouseEnter={handleCellMouseEnter}
              handleCellMouseUp={handleCellMouseUp}
              focusCell={focusCell}
              handleShowAddTaskConfirm={handleShowAddTaskConfirm}
              getRowHeight={getRowHeight}
              getColumnWidth={getColumnWidth}
              getCellClassName={getCellClassName}
              renderSelectionHeader={renderSelectionHeader}
              renderResizableHeader={renderResizableHeader}
              renderTableCell={renderTableCell}
              isSelecting={isSelecting}
              
              // Additional props
              textInputRefs={textInputRefs}
              handleRowMouseDown={handleRowMouseDown}
            />
                          className={`
                            ${isActive ? 'bg-blue-50' : index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                            hover:bg-blue-100 cursor-pointer transition-colors relative
                          `}
                          style={{ height: `${getRowHeight(index)}px` }}
                          onClick={() => handleSwitchTask(task.id)}
                        >
                          {/* Row Selection Indicator */}
                          <td 
                            className="border-r border-b border-gray-300 p-1 text-center cursor-pointer hover:bg-blue-50 transition-colors"
                            style={{ width: '30px' }}
                            onClick={(e) => selectRow(index, e)}
                            title={`Click to focus row ${index + 1}`}
                          >
                            <div className={`w-4 h-4 mx-auto rounded-full border-2 transition-colors ${
                              focusedRowIndex === index 
                                ? 'bg-blue-600 border-blue-600' 
                                : 'border-gray-300 hover:border-blue-400'
                            }`}>
                              {focusedRowIndex === index && (
                                <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                              )}
                            </div>
                          </td>
                          
                          {/* Function */}
                          {renderTableCell(index, 1,
                            <SearchableDropdown
                              options={functionChoices}
                              value={task.formData?.function || ''}
                              onChange={(value) => updateTaskByIndex(index, { function: value })}
                              placeholder="Select function"
                              fieldName="function"
                              variant="excel"
                              onOpen={() => handleDropdownOpen(index, 1)}
                              onClose={handleDropdownClose}
                              forceClose={openDropdown && (openDropdown.rowIndex !== index || openDropdown.colIndex !== 1)}
                            />
                          )}
                          
                          {/* Report Type */}
                          {renderTableCell(index, 2,
                            <DynamicRelationshipField
                              fieldName={config.fields.staffEntry.reportFacilityType.logicalName}
                              parentValue={task.formData?.function}
                              entity={config.tables.staffEntry}
                              value={task.formData?.reportFacilityType || ''}
                              onChange={(value) => updateTaskByIndex(index, { reportFacilityType: value })}
                              placeholder="Select report type"
                              options={reportFacilityTypeChoices}
                              variant="excel"
                              onOpen={() => handleDropdownOpen(index, 14)}
                              onClose={handleDropdownClose}
                              forceClose={openDropdown && (openDropdown.rowIndex !== index || openDropdown.colIndex !== 14)}
                            />
                          )}
                          
                          {/* Territory */}
                          <td 
                            className={getCellClassName(index, 3, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={3}
                            style={{ width: getColumnWidth(3) }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 3); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 3, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 3)}
                            onMouseUp={handleCellMouseUp}
                          >
                            <DynamicRelationshipField
                              fieldName={config.fields.staffEntry.territory.logicalName}
                              parentValue=""
                              entity={config.tables.staffEntry}
                              value={task.formData?.territory || ''}
                              onChange={(value) => updateTaskByIndex(index, { territory: value })}
                              placeholder="Select territory"
                              options={territoryChoices}
                              variant="excel"
                              onOpen={() => handleDropdownOpen(index, 3)}
                              onClose={handleDropdownClose}
                              forceClose={openDropdown && (openDropdown.rowIndex !== index || openDropdown.colIndex !== 3)}
                            />
                          </td>
                          
                          {/* Branch */}
                          <td 
                            className={getCellClassName(index, 4, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={4}
                            style={{ width: getColumnWidth(4) }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 4); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 4, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 4)}
                            onMouseUp={handleCellMouseUp}
                          >
                            <DynamicRelationshipField
                              fieldName={config.fields.staffEntry.branch.logicalName}
                              parentValue={task.formData?.territory}
                              entity={config.tables.staffEntry}
                              value={task.formData?.branch || ''}
                              onChange={(value) => updateTaskByIndex(index, { branch: value })}
                              placeholder="Select Branch"
                              options={branchChoices}
                              variant="excel"
                              onOpen={() => handleDropdownOpen(index, 4)}
                              onClose={handleDropdownClose}
                              forceClose={openDropdown && (openDropdown.rowIndex !== index || openDropdown.colIndex !== 4)}
                            />
                          </td>
                          
                          {/* Region */}
                          <td 
                            className={getCellClassName(index, 5, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={5}
                            style={{ width: getColumnWidth(5) }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 5); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 5, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 5)}
                            onMouseUp={handleCellMouseUp}
                          >
                            <DynamicRelationshipField
                              fieldName={config.fields.staffEntry.region.logicalName}
                              parentValue={task.formData?.branch}
                              entity={config.tables.staffEntry}
                              value={task.formData?.region || ''}
                              onChange={(value) => updateTaskByIndex(index, { region: value })}
                              placeholder="Select Region"
                              options={regionChoices}
                              variant="excel"
                              onOpen={() => handleDropdownOpen(index, 5)}
                              onClose={handleDropdownClose}
                              forceClose={openDropdown && (openDropdown.rowIndex !== index || openDropdown.colIndex !== 5)}
                            />
                          </td>
                          
                          {/* Status */}
                          <td 
                            className={getCellClassName(index, 6, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={6}
                            style={{ width: getColumnWidth(6) }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 6); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 6, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 6)}
                            onMouseUp={handleCellMouseUp}
                          >
                            <DynamicRelationshipField
                              fieldName={config.fields.staffEntry.reportFacilityStatus.logicalName}
                              parentValue=""
                              entity={config.tables.staffEntry}
                              value={task.formData?.reportFacilityStatus || ''}
                              onChange={(value) => updateTaskByIndex(index, { reportFacilityStatus: value })}
                              placeholder="Select status"
                              options={statusChoices}
                              variant="excel"
                              onOpen={() => handleDropdownOpen(index, 6)}
                              onClose={handleDropdownClose}
                              forceClose={openDropdown && (openDropdown.rowIndex !== index || openDropdown.colIndex !== 6)}
                            />
                          </td>
                          
                          {/* RIM # */}
                          <td 
                            className={getCellClassName(index, 7, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={7}
                            style={{ width: getColumnWidth(7) }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 7); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 7, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 7)}
                            onMouseUp={handleCellMouseUp}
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
                              placeholder="RIM #"
                              maxLength={10}
                              className="excel-cell-input text-center"
                            />
                          </td>
                          
                          {/* Customer Name */}
                          <td 
                            className={getCellClassName(index, 8, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={8}
                            style={{ width: getColumnWidth(8) }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 8); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 8, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 8)}
                            onMouseUp={handleCellMouseUp}
                          >
                            <input
                              ref={(el) => textInputRefs.current[`${index}-8`] = el}
                              type="text"
                              value={task.formData?.customerName || ''}
                              onChange={(e) => updateTaskByIndex(index, { customerName: e.target.value })}
                              placeholder="Enter customer name"
                              className="excel-cell-input"
                            />
                          </td>
                          
                          {/* Ticket Number */}
                          <td 
                            className={getCellClassName(index, 9, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={9}
                            style={{ width: `${columnWidths[9]}px` }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 9); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 9, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 9)}
                            onMouseUp={handleCellMouseUp}
                          >
                            <input
                              ref={(el) => textInputRefs.current[`${index}-9`] = el}
                              type="text"
                              value={task.formData?.ticketNumberAccount || ''}
                              onChange={(e) => updateTaskByIndex(index, { ticketNumberAccount: e.target.value })}
                              placeholder="Enter ticket #"
                              className="excel-cell-input text-center"
                            />
                          </td>
                          
                          {/* Amount */}
                          <td 
                            className={getCellClassName(index, 10, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={10}
                            style={{ width: `${columnWidths[10]}px` }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 10); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 10, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 10)}
                            onMouseUp={handleCellMouseUp}
                          >
                            <input
                              ref={(el) => textInputRefs.current[`${index}-10`] = el}
                              type="text"
                              value={task.formData?.amount || ''}
                              onChange={(e) => updateTaskByIndex(index, { amount: e.target.value })}
                              placeholder="0.00"
                              className="excel-cell-input text-right"
                            />
                          </td>
                          
                          {/* Currency Type */}
                          <td 
                            className={getCellClassName(index, 11, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={11}
                            style={{ width: `${columnWidths[11]}px` }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 11); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 11, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 11)}
                            onMouseUp={handleCellMouseUp}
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
                              onOpen={() => handleDropdownOpen(index, 11)}
                              onClose={handleDropdownClose}
                              forceClose={openDropdown && (openDropdown.rowIndex !== index || openDropdown.colIndex !== 11)}
                            />
                          </td>
                          
                          {/* First Time Submission */}
                          <td 
                            className={getCellClassName(index, 12, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={12}
                            style={{ width: `${columnWidths[12]}px` }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 12); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 12, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 12)}
                            onMouseUp={handleCellMouseUp}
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
                              onOpen={() => handleDropdownOpen(index, 12)}
                              onClose={handleDropdownClose}
                              forceClose={openDropdown && (openDropdown.rowIndex !== index || openDropdown.colIndex !== 12)}
                            />
                          </td>
                          
                          {/* Inbox Date/Time */}
                          <td 
                            className={getCellClassName(index, 13, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={13}
                            style={{ width: `${columnWidths[13]}px` }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 13); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 13, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 13)}
                            onMouseUp={handleCellMouseUp}
                          >
                            <input
                              type="datetime-local"
                              value={task.formData?.inboxDateTime || ''}
                              onChange={(e) => updateTaskFormData({ inboxDateTime: e.target.value })}
                              className="excel-cell-input"
                            />
                          </td>
                          
                          {/* Action Comments */}
                          <td 
                            className={getCellClassName(index, 14, "border-r border-b border-gray-300 p-0")}
                            data-row={index}
                            data-col={14}
                            style={{ width: getColumnWidth(14) }}
                            onClick={(e) => { e.stopPropagation(); focusCell(index, 14); }}
                            onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 14, e); }}
                            onMouseEnter={() => handleCellMouseEnter(index, 14)}
                            onMouseUp={handleCellMouseUp}
                          >
                            <textarea
                              value={task.formData?.actionTakenComments || ''}
                              onChange={(e) => updateTaskFormData({ actionTakenComments: e.target.value })}
                              rows={1}
                              className="excel-cell-textarea"
                              placeholder="Enter comments..."
                              onInput={(e) => {
                                e.target.style.height = 'auto';
                                e.target.style.height = '32px';
                              }}
                            />
                          </td>
                          
                          {/* Timer */}
                          <td className="border-b border-gray-300 p-0" style={{ width: getColumnWidth(14) }}>
                            <div className="w-full h-8 px-2 py-1 text-sm text-center font-mono text-gray-700 flex items-center justify-center">
                              {task.status === 'active' && isActive ? (
                                <span className="text-green-600 font-medium">
                                  {formatTimer(timerSeconds)}
                                </span>
                              ) : task.accumulatedSeconds > 0 ? (
                                `${Math.round(task.accumulatedSeconds / 60)}m`
                              ) : (
                                '0m'
                              )}
                            </div>
                          </td>

                          {/* Row Resize Handle */}
                          <div
                            className="absolute bottom-0 left-0 right-0 h-1 bg-transparent hover:bg-blue-500 cursor-row-resize opacity-0 hover:opacity-100 transition-opacity"
                            onMouseDown={(e) => handleRowMouseDown(index, e)}
                            title="Drag to resize row height"
                          />
                        </tr>
                      );
                    })}
                    
                    {/* Add New Row */}
                    <tr className="hover:bg-blue-50 cursor-pointer border-b border-gray-300" onClick={handleShowAddTaskConfirm}>
                      <td colSpan="16" className="px-2 py-2 text-center text-gray-600 border-b border-gray-300">
                        <div className="flex items-center justify-center space-x-2 text-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          <span>Click to add new task</span>
                        </div>
                      </td>
                    </tr>
                    
                    {/* Empty state */}
                    {activeTasks.length === 0 && (
                      <tr>
                        <td colSpan="17" className="px-2 py-4 text-center text-gray-500 border-b border-gray-300">
                          No active tasks. Click the row above to create a new task.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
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
