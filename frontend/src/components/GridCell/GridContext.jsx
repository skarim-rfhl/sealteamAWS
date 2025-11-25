/**
 * @file GridContext.jsx - Centralized state management for Excel-style grid
 * @purpose Provide shared state and actions for all grid cells to work in harmony
 * 
 * @description
 * This context manages all grid-level state that needs to be shared across cells:
 * - Focus management (which cell is focused)
 * - Selection management (range selection, copy/paste)
 * - Dropdown management (only one dropdown open at a time)
 * - Column/row sizing (responsive widths, row heights)
 * - Keyboard navigation (arrow keys, tab, escape)
 * - Edit mode management (which cell is being edited)
 * 
 * **Architecture Benefits:**
 * - Single source of truth for grid state
 * - Cells communicate through context, not props drilling
 * - Easy to add new grid-level features
 * - Performance: only affected cells re-render
 * - Testable: mock context for unit tests
 * 
 * @example
 * // Wrap your grid table with GridProvider
 * <GridProvider
 *   rows={activeTasks}
 *   columnConfig={DEFAULT_COLUMN_CONFIG}
 *   onCellChange={handleCellChange}
 * >
 *   <table>
 *     {activeTasks.map((task, index) => (
 *       <tr key={task.id}>
 *         <GridCell rowIndex={index} colIndex={0}>...</GridCell>
 *         <GridCell rowIndex={index} colIndex={1}>...</GridCell>
 *       </tr>
 *     ))}
 *   </table>
 * </GridProvider>
 * 
 * // Inside GridCell or any child component
 * const { focusedCell, selectCell, openDropdown, handleDropdownOpen } = useGridContext();
 */

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

// Create the context
const GridContext = createContext(null);

/**
 * GridProvider Component
 * Wraps the grid table and provides shared state/actions to all cells
 */
export const GridProvider = ({
  children,
  rows = [],
  columnConfig = {},
  onCellChange,
  onCellFocus,
  onCellBlur,
  focusedCell: externalFocusedCell, // Allow controlled focusedCell from parent
  onFocusedCellChange, // Callback when focusedCell changes
  defaultFocusedCell = { rowIndex: 0, colIndex: 0 },
}) => {
  // ============================================================================
  // FOCUS MANAGEMENT
  // ============================================================================
  // Use external focusedCell if provided (controlled mode), otherwise internal state
  const [internalFocusedCell, setInternalFocusedCell] = useState(defaultFocusedCell);
  const focusedCell = externalFocusedCell || internalFocusedCell;
  const [isKeyboardNavigating, setIsKeyboardNavigating] = useState(false);
  
  const selectCell = useCallback((rowIndex, colIndex) => {
    const newFocusedCell = { rowIndex, colIndex };
    
    // Update internal state if not controlled
    if (!externalFocusedCell) {
      setInternalFocusedCell(newFocusedCell);
    }
    
    setIsKeyboardNavigating(true);
    
    // Close any open dropdowns when clicking a cell
    setOpenDropdown(null);
    
    // Notify parent (either through onFocusedCellChange or onCellFocus)
    if (onFocusedCellChange) {
      onFocusedCellChange(newFocusedCell);
    } else if (onCellFocus) {
      onCellFocus(rowIndex, colIndex);
    }
  }, [onCellFocus, onFocusedCellChange, externalFocusedCell]);

  // ============================================================================
  // DROPDOWN MANAGEMENT
  // ============================================================================
  const [openDropdown, setOpenDropdown] = useState(null); // { rowIndex, colIndex }
  
  const handleDropdownOpen = useCallback((rowIndex, colIndex) => {
    // Close any existing dropdown first (only one dropdown open at a time)
    setOpenDropdown({ rowIndex, colIndex });
  }, []);
  
  const handleDropdownClose = useCallback(() => {
    setOpenDropdown(null);
  }, []);
  
  // Check if a specific dropdown is open
  const isDropdownOpen = useCallback((rowIndex, colIndex) => {
    return openDropdown?.rowIndex === rowIndex && openDropdown?.colIndex === colIndex;
  }, [openDropdown]);

  // ============================================================================
  // EDIT MODE MANAGEMENT
  // ============================================================================
  const [editingCell, setEditingCell] = useState(null); // { rowIndex, colIndex }
  const textInputRefs = useRef({});
  
  const enterEditMode = useCallback((rowIndex, colIndex) => {
    // Close dropdowns
    setOpenDropdown(null);
    
    // Set editing cell
    setEditingCell({ rowIndex, colIndex });
    
    // Focus the input if it exists
    const inputKey = `${rowIndex}-${colIndex}`;
    const inputRef = textInputRefs.current[inputKey];
    if (inputRef) {
      setTimeout(() => {
        inputRef.focus();
        if (inputRef.select) inputRef.select();
      }, 50);
    }
  }, []);
  
  const exitEditMode = useCallback(() => {
    setEditingCell(null);
  }, []);
  
  const isEditing = useCallback((rowIndex, colIndex) => {
    return editingCell?.rowIndex === rowIndex && editingCell?.colIndex === colIndex;
  }, [editingCell]);
  
  const registerTextInput = useCallback((rowIndex, colIndex, ref) => {
    const key = `${rowIndex}-${colIndex}`;
    textInputRefs.current[key] = ref;
  }, []);

  // ============================================================================
  // SELECTION MANAGEMENT (Range Selection)
  // ============================================================================
  const [selectionStart, setSelectionStart] = useState(null);
  const [selectionEnd, setSelectionEnd] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  
  const startSelection = useCallback((rowIndex, colIndex) => {
    setSelectionStart({ rowIndex, colIndex });
    setSelectionEnd({ rowIndex, colIndex });
    setIsSelecting(true);
  }, []);
  
  const updateSelection = useCallback((rowIndex, colIndex) => {
    if (isSelecting) {
      setSelectionEnd({ rowIndex, colIndex });
    }
  }, [isSelecting]);
  
  const endSelection = useCallback(() => {
    setIsSelecting(false);
  }, []);
  
  const clearSelection = useCallback(() => {
    setSelectionStart(null);
    setSelectionEnd(null);
    setIsSelecting(false);
  }, []);
  
  const isCellSelected = useCallback((rowIndex, colIndex) => {
    if (!selectionStart || !selectionEnd) return false;
    
    const minRow = Math.min(selectionStart.rowIndex, selectionEnd.rowIndex);
    const maxRow = Math.max(selectionStart.rowIndex, selectionEnd.rowIndex);
    const minCol = Math.min(selectionStart.colIndex, selectionEnd.colIndex);
    const maxCol = Math.max(selectionStart.colIndex, selectionEnd.colIndex);
    
    return rowIndex >= minRow && rowIndex <= maxRow && 
           colIndex >= minCol && colIndex <= maxCol;
  }, [selectionStart, selectionEnd]);

  // ============================================================================
  // COLUMN/ROW SIZING
  // ============================================================================
  const [containerWidth, setContainerWidth] = useState(1200);
  const [columnRatios, setColumnRatios] = useState(() => {
    const ratios = {};
    Object.keys(columnConfig).forEach(key => {
      ratios[key] = columnConfig[key]?.ratio || 10;
    });
    return ratios;
  });
  
  const [rowHeights, setRowHeights] = useState(() => {
    const heights = {};
    rows.forEach((_, index) => {
      heights[index] = 80; // Default height
    });
    return heights;
  });
  
  const getColumnWidth = useCallback((colIndex) => {
    const ratio = columnRatios[colIndex] || 10;
    return `calc(${ratio}% - 1px)`;
  }, [columnRatios]);
  
  const setColumnRatio = useCallback((colIndex, newRatio) => {
    setColumnRatios(prev => ({
      ...prev,
      [colIndex]: newRatio
    }));
  }, []);
  
  const getRowHeight = useCallback((rowIndex) => {
    return rowHeights[rowIndex] || 80;
  }, [rowHeights]);
  
  const setRowHeight = useCallback((rowIndex, newHeight) => {
    setRowHeights(prev => ({
      ...prev,
      [rowIndex]: newHeight
    }));
  }, []);
  
  const resetColumnRatios = useCallback(() => {
    const ratios = {};
    Object.keys(columnConfig).forEach(key => {
      ratios[key] = columnConfig[key]?.ratio || 10;
    });
    setColumnRatios(ratios);
  }, [columnConfig]);

  // ============================================================================
  // KEYBOARD NAVIGATION
  // ============================================================================
  const navigateToCell = useCallback((rowIndex, colIndex) => {
    const totalRows = rows.length;
    const totalCols = Object.keys(columnConfig).length;
    
    // Bounds checking
    if (rowIndex < 0 || rowIndex >= totalRows) return false;
    if (colIndex < 0 || colIndex >= totalCols) return false;
    
    selectCell(rowIndex, colIndex);
    return true;
  }, [rows.length, columnConfig, selectCell]);
  
  const navigateUp = useCallback(() => {
    const { rowIndex, colIndex } = focusedCell;
    return navigateToCell(rowIndex - 1, colIndex);
  }, [focusedCell, navigateToCell]);
  
  const navigateDown = useCallback(() => {
    const { rowIndex, colIndex } = focusedCell;
    return navigateToCell(rowIndex + 1, colIndex);
  }, [focusedCell, navigateToCell]);
  
  const navigateLeft = useCallback(() => {
    const { rowIndex, colIndex } = focusedCell;
    return navigateToCell(rowIndex, colIndex - 1);
  }, [focusedCell, navigateToCell]);
  
  const navigateRight = useCallback(() => {
    const { rowIndex, colIndex } = focusedCell;
    return navigateToCell(rowIndex, colIndex + 1);
  }, [focusedCell, navigateToCell]);

  // ============================================================================
  // COPY/PASTE (Future Enhancement)
  // ============================================================================
  const [copiedData, setCopiedData] = useState(null);
  
  const copySelection = useCallback(() => {
    // Implementation for copying selected cells
    console.log('[GridContext] Copy selection:', { selectionStart, selectionEnd });
  }, [selectionStart, selectionEnd]);
  
  const pasteData = useCallback(() => {
    // Implementation for pasting copied data
    console.log('[GridContext] Paste data:', copiedData);
  }, [copiedData]);

  // ============================================================================
  // GLOBAL EVENT LISTENERS
  // ============================================================================
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      endSelection();
    };
    
    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [endSelection]);

  // ============================================================================
  // CONTEXT VALUE
  // ============================================================================
  const value = {
    // Focus
    focusedCell,
    isKeyboardNavigating,
    selectCell,
    setIsKeyboardNavigating,
    
    // Dropdowns
    openDropdown,
    handleDropdownOpen,
    handleDropdownClose,
    isDropdownOpen,
    
    // Edit Mode
    editingCell,
    enterEditMode,
    exitEditMode,
    isEditing,
    registerTextInput,
    
    // Selection
    selectionStart,
    selectionEnd,
    isSelecting,
    startSelection,
    updateSelection,
    endSelection,
    clearSelection,
    isCellSelected,
    
    // Sizing
    containerWidth,
    setContainerWidth,
    columnRatios,
    setColumnRatio,
    getColumnWidth,
    rowHeights,
    setRowHeight,
    getRowHeight,
    resetColumnRatios,
    
    // Navigation
    navigateUp,
    navigateDown,
    navigateLeft,
    navigateRight,
    navigateToCell,
    
    // Copy/Paste
    copiedData,
    copySelection,
    pasteData,
    
    // Grid Data
    rows,
    columnConfig,
    onCellChange,
  };

  return (
    <GridContext.Provider value={value}>
      {children}
    </GridContext.Provider>
  );
};

/**
 * useGridContext Hook
 * Access grid context from any child component
 */
export const useGridContext = () => {
  const context = useContext(GridContext);
  if (!context) {
    throw new Error('useGridContext must be used within GridProvider');
  }
  return context;
};

export default GridContext;





