/**
 * @file AdvancedDataGrid.jsx - Excel-like data grid for bulk entry
 * @purpose Provide fast bulk data entry with Excel-like features
 * 
 * @features
 * - Inline editing with Tab/Enter navigation
 * - Copy/paste from Excel
 * - Keyboard shortcuts
 * - Bulk validation
 * - Auto-save rows
 * 
 * @component AdvancedDataGrid
 */

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../index.js';
import styles from './AdvancedDataGrid.module.css';

/**
 * AdvancedDataGrid - Excel-like grid for bulk data entry
 * 
 * @param {Object} props
 * @param {Array} props.columns - Column definitions
 * @param {Array} props.data - Initial data
 * @param {Function} props.onSave - Save handler for rows
 * @param {Function} props.onDelete - Delete handler for row
 * @param {Object} props.choiceFields - Choice field options
 * @returns {JSX.Element}
 */
const AdvancedDataGrid = ({
  columns = [],
  data = [],
  onSave,
  onDelete,
  choiceFields = {},
  staffData = []
}) => {
  const [rows, setRows] = useState(data.length > 0 ? data : [createEmptyRow()]);
  const [editingCell, setEditingCell] = useState(null);
  const [selectedCell, setSelectedCell] = useState(null);
  const [savedRows, setSavedRows] = useState([]);
  const gridRef = useRef(null);

  // Create empty row template
  function createEmptyRow() {
    const emptyRow = {
      id: `new-${Date.now()}-${Math.random()}`,
      isNew: true,
      isSaved: false
    };
    columns.forEach(col => {
      emptyRow[col.field] = '';
    });
    return emptyRow;
  }

  // Handle cell click
  const handleCellClick = (rowIndex, colIndex) => {
    setSelectedCell({ row: rowIndex, col: colIndex });
    setEditingCell({ row: rowIndex, col: colIndex });
  };

  // Handle cell value change
  const handleCellChange = (rowIndex, field, value) => {
    const newRows = [...rows];
    newRows[rowIndex] = {
      ...newRows[rowIndex],
      [field]: value,
      isModified: true
    };
    setRows(newRows);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e, rowIndex, colIndex) => {
    const column = columns[colIndex];

    // Tab: Move to next cell
    if (e.key === 'Tab') {
      e.preventDefault();
      const nextCol = e.shiftKey ? colIndex - 1 : colIndex + 1;
      
      if (nextCol >= 0 && nextCol < columns.length) {
        setSelectedCell({ row: rowIndex, col: nextCol });
        setEditingCell({ row: rowIndex, col: nextCol });
      } else if (!e.shiftKey && nextCol >= columns.length) {
        // Move to next row, first column
        const nextRow = rowIndex + 1;
        if (nextRow >= rows.length) {
          // Add new row at end
          addNewRow();
        }
        setSelectedCell({ row: nextRow, col: 0 });
        setEditingCell({ row: nextRow, col: 0 });
      }
    }

    // Enter: Move down or submit
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextRow = rowIndex + 1;
      
      if (nextRow >= rows.length) {
        // Add new row at end
        addNewRow();
      }
      
      setSelectedCell({ row: nextRow, col: colIndex });
      setEditingCell({ row: nextRow, col: colIndex });
    }

    // Escape: Cancel editing
    if (e.key === 'Escape') {
      setEditingCell(null);
    }

    // Arrow keys: Navigate
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      let newRow = rowIndex;
      let newCol = colIndex;

      switch (e.key) {
        case 'ArrowUp':
          newRow = Math.max(0, rowIndex - 1);
          break;
        case 'ArrowDown':
          newRow = Math.min(rows.length - 1, rowIndex + 1);
          break;
        case 'ArrowLeft':
          newCol = Math.max(0, colIndex - 1);
          break;
        case 'ArrowRight':
          newCol = Math.min(columns.length - 1, colIndex + 1);
          break;
      }

      setSelectedCell({ row: newRow, col: newCol });
      setEditingCell({ row: newRow, col: newCol });
    }
  };

  // Handle paste from clipboard (Excel)
  const handlePaste = async (e) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    const pastedRows = pastedText.split('\n').map(row => row.split('\t'));

    if (!selectedCell) return;

    const newRows = [...rows];
    let currentRow = selectedCell.row;

    pastedRows.forEach((pastedRow, idx) => {
      if (currentRow + idx >= newRows.length) {
        newRows.push(createEmptyRow());
      }

      pastedRow.forEach((cell, colIdx) => {
        if (selectedCell.col + colIdx < columns.length) {
          const column = columns[selectedCell.col + colIdx];
          newRows[currentRow + idx][column.field] = cell.trim();
          newRows[currentRow + idx].isModified = true;
        }
      });
    });

    setRows(newRows);
  };

  // Add new empty row
  const addNewRow = () => {
    setRows([...rows, createEmptyRow()]);
  };

  // Save row
  const handleSaveRow = async (rowIndex) => {
    const row = rows[rowIndex];
    if (!row.isModified && !row.isNew) return;

    try {
      await onSave(row);
      const newRows = [...rows];
      newRows[rowIndex] = {
        ...row,
        isSaved: true,
        isNew: false,
        isModified: false
      };
      setRows(newRows);
      setSavedRows([...savedRows, rowIndex]);
      
      // Add new empty row at end if this was the last row
      if (rowIndex === rows.length - 1) {
        addNewRow();
      }
    } catch (error) {
      console.error('Error saving row:', error);
      alert(`Error saving row: ${error.message}`);
    }
  };

  // Delete row
  const handleDeleteRow = async (rowIndex) => {
    const row = rows[rowIndex];
    
    if (row.isNew || !row.id || row.id.startsWith('new-')) {
      // Just remove from UI
      const newRows = rows.filter((_, idx) => idx !== rowIndex);
      setRows(newRows.length > 0 ? newRows : [createEmptyRow()]);
    } else {
      // Delete from backend
      if (window.confirm('Delete this entry?')) {
        try {
          await onDelete(row.id);
          const newRows = rows.filter((_, idx) => idx !== rowIndex);
          setRows(newRows.length > 0 ? newRows : [createEmptyRow()]);
        } catch (error) {
          console.error('Error deleting row:', error);
          alert(`Error deleting row: ${error.message}`);
        }
      }
    }
  };

  // Render cell based on column type
  const renderCell = (row, column, rowIndex, colIndex) => {
    const isEditing = editingCell?.row === rowIndex && editingCell?.col === colIndex;
    const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
    const value = row[column.field] || '';

    const cellClasses = `${styles.cell} ${isSelected ? styles.selected : ''} ${row.isSaved ? styles.saved : ''} ${row.isModified ? styles.modified : ''}`;

    if (!isEditing) {
      // Display mode
      let displayValue = value;
      
      // Format display value based on type
      if (column.type === 'choice' && choiceFields[column.field]) {
        const option = choiceFields[column.field].find(opt => opt.value === value);
        displayValue = option ? option.label : value;
      } else if (column.type === 'lookup' && column.field === 'staffName' && staffData) {
        const staff = staffData.find(s => s.sk_name === value);
        displayValue = staff ? staff.sk_name : value;
      }

      return (
        <td
          key={colIndex}
          className={cellClasses}
          onClick={() => handleCellClick(rowIndex, colIndex)}
          onDoubleClick={() => setEditingCell({ row: rowIndex, col: colIndex })}
        >
          {displayValue}
        </td>
      );
    }

    // Edit mode
    if (column.type === 'choice' && choiceFields[column.field]) {
      return (
        <td key={colIndex} className={cellClasses}>
          <select
            value={value}
            onChange={(e) => handleCellChange(rowIndex, column.field, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
            onBlur={() => setEditingCell(null)}
            autoFocus
            className={styles.input}
          >
            <option value="">Select...</option>
            {choiceFields[column.field].map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </td>
      );
    } else if (column.type === 'lookup' && column.field === 'staffName' && staffData) {
      return (
        <td key={colIndex} className={cellClasses}>
          <select
            value={value}
            onChange={(e) => handleCellChange(rowIndex, column.field, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
            onBlur={() => setEditingCell(null)}
            autoFocus
            className={styles.input}
          >
            <option value="">Select staff...</option>
            {staffData.map(staff => (
              <option key={staff.sk_name} value={staff.sk_name}>{staff.sk_name}</option>
            ))}
          </select>
        </td>
      );
    } else if (column.type === 'date') {
      return (
        <td key={colIndex} className={cellClasses}>
          <input
            type="date"
            value={value}
            onChange={(e) => handleCellChange(rowIndex, column.field, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
            onBlur={() => setEditingCell(null)}
            autoFocus
            className={styles.input}
          />
        </td>
      );
    } else if (column.type === 'number') {
      return (
        <td key={colIndex} className={cellClasses}>
          <input
            type="number"
            value={value}
            onChange={(e) => handleCellChange(rowIndex, column.field, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
            onBlur={() => setEditingCell(null)}
            autoFocus
            className={styles.input}
          />
        </td>
      );
    } else {
      // Text input
      return (
        <td key={colIndex} className={cellClasses}>
          <input
            type="text"
            value={value}
            onChange={(e) => handleCellChange(rowIndex, column.field, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
            onBlur={() => setEditingCell(null)}
            onPaste={handlePaste}
            autoFocus
            className={styles.input}
          />
        </td>
      );
    }
  };

  return (
    <div className={styles.gridContainer}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <Button
            onClick={addNewRow}
            variant="secondary"
            size="sm"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Row
          </Button>
          
          <Button
            onClick={async () => {
              // Save all modified rows
              for (let i = 0; i < rows.length; i++) {
                if (rows[i].isModified || rows[i].isNew) {
                  await handleSaveRow(i);
                }
              }
            }}
            variant="primary"
            size="sm"
            disabled={!rows.some(r => r.isModified || r.isNew)}
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            Save All
          </Button>
        </div>
        
        <span className={styles.helpText}>
          Use Tab/Enter to navigate • Paste from Excel • Double-click to edit
        </span>
      </div>

      {/* Grid Table */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.header}>#</th>
              {columns.map((col, idx) => (
                <th key={idx} className={styles.header}>
                  {col.label}
                  {col.required && <span className="text-red-500 ml-1">*</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={row.id || rowIndex} className={styles.row}>
                <td className={styles.indexCell}>{rowIndex + 1}</td>
                {columns.map((col, colIndex) => renderCell(row, col, rowIndex, colIndex))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdvancedDataGrid;

