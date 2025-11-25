# GridCell Component - Implementation Guide

## 🎯 Purpose

The `GridCell` component is a unified wrapper for all table cells in the StaffPage grid. It eliminates repetitive code and provides consistent behavior across all cell types.

## ✅ Benefits

1. **DRY Principle**: Eliminates 15+ identical `<td>` patterns
2. **Consistency**: All cells behave identically with unified event handling
3. **Maintainability**: Change cell behavior in one place, affects all cells
4. **Performance**: Uses React.memo to prevent unnecessary re-renders
5. **Variants**: Easy to add new cell types (readonly, calculated, etc.)
6. **Type Safety**: Props are clearly defined with JSDoc comments

## 📦 Component API

### Props

```jsx
<GridCell
  // Required
  rowIndex={number}        // Row index in grid
  colIndex={number}        // Column index in grid
  children={ReactNode}     // Cell content (input, dropdown, text)
  
  // Optional
  width={string}           // CSS width (e.g., "calc(10% - 1px)")
  variant={string}         // Cell type: "default" | "dropdown" | "text" | "textarea" | "readonly" | "timer"
  isFocused={boolean}      // Is this cell currently focused?
  isActive={boolean}       // Is this cell's row active?
  className={string}       // Additional CSS classes
  
  // Event Handlers
  onClick={func}           // (rowIndex, colIndex) => void
  onDoubleClick={func}     // (rowIndex, colIndex) => void
  onMouseDown={func}       // (rowIndex, colIndex, event) => void
  onMouseEnter={func}      // (rowIndex, colIndex) => void
  onMouseUp={func}         // () => void
  
  // Resize Handle
  resizeHandle={boolean}   // Show resize handle for row height?
  onResizeMouseDown={func} // (rowIndex, event) => void
/>
```

### Variants

| Variant | Usage | Cursor | Hover | Example |
|---------|-------|--------|-------|---------|
| `default` | Read-only display | default | none | Timer, calculated fields |
| `dropdown` | Dropdown/select fields | pointer | bg-gray-100 | Function, Status, Territory |
| `text` | Text input fields | pointer | bg-gray-100 | RIM #, Customer Name |
| `textarea` | Multi-line text | pointer | bg-gray-100 | Comments |
| `readonly` | Non-editable data | default | none | System-generated fields |
| `timer` | Timer display | default | none | Active task timer |

## 🔄 Migration Strategy

### Current Pattern (Before)

```jsx
// 15+ cells with identical structure
<td 
  className="border-r border-b border-gray-300 p-0 relative"
  style={{ width: getColumnWidth(1) }}
  onClick={(e) => { e.stopPropagation(); selectCell(index, 1); }}
  onDoubleClick={(e) => { e.stopPropagation(); focusCell(index, 1); }}
  onMouseDown={(e) => { e.stopPropagation(); handleCellMouseDown(index, 1, e); }}
  onMouseEnter={() => handleCellMouseEnter(index, 1)}
  onMouseUp={handleCellMouseUp}
>
  <SearchableDropdown ... />
</td>
```

### New Pattern (After)

```jsx
<GridCell
  rowIndex={index}
  colIndex={1}
  width={getColumnWidth(1)}
  variant="dropdown"
  isFocused={focusedCell.rowIndex === index && focusedCell.colIndex === 1}
  onClick={selectCell}
  onDoubleClick={focusCell}
  onMouseDown={handleCellMouseDown}
  onMouseEnter={handleCellMouseEnter}
  onMouseUp={handleCellMouseUp}
>
  <SearchableDropdown ... />
</GridCell>
```

### Cell-Specific Examples

#### 1. Timer Cell (Read-Only Display)
```jsx
<GridCell
  rowIndex={index}
  colIndex={0}
  width={getColumnWidth(0)}
  variant="timer"
  isActive={isActive}
  resizeHandle={true}
  onResizeMouseDown={handleRowMouseDown}
>
  <div className="...timer-display-styling...">
    {formatTableTimer(timerSeconds)}
  </div>
</GridCell>
```

#### 2. Dropdown Cell
```jsx
<GridCell
  rowIndex={index}
  colIndex={1}
  width={getColumnWidth(1)}
  variant="dropdown"
  isFocused={focusedCell.rowIndex === index && focusedCell.colIndex === 1}
  onClick={selectCell}
  onDoubleClick={focusCell}
  onMouseDown={handleCellMouseDown}
  onMouseEnter={handleCellMouseEnter}
  onMouseUp={handleCellMouseUp}
>
  <SearchableDropdown
    options={functionChoices}
    value={task.formData?.function || ''}
    onChange={(value) => updateTaskByIndex(index, { function: value })}
    variant="excel"
    forceOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 1}
    forceClose={openDropdown && !(openDropdown.rowIndex === index && openDropdown.colIndex === 1)}
    onOpen={() => handleDropdownOpen(index, 1)}
    onClose={handleDropdownClose}
  />
</GridCell>
```

#### 3. Text Input Cell
```jsx
<GridCell
  rowIndex={index}
  colIndex={7}
  width={getColumnWidth(7)}
  variant="text"
  isFocused={focusedCell.rowIndex === index && focusedCell.colIndex === 7}
  onClick={selectCell}
  onDoubleClick={focusCell}
  onMouseDown={handleCellMouseDown}
  onMouseEnter={handleCellMouseEnter}
  onMouseUp={handleCellMouseUp}
>
  <input
    ref={(el) => textInputRefs.current[`${index}-7`] = el}
    type="text"
    value={task.formData?.customerRim || ''}
    onChange={(e) => updateTaskByIndex(index, { customerRim: e.target.value })}
    onMouseDown={(e) => e.preventDefault()}
    onFocus={(e) => {
      if (openDropdown) handleDropdownClose();
      if (focusedCell.rowIndex !== index || focusedCell.colIndex !== 7) {
        e.target.blur();
      }
    }}
    className="excel-cell-input text-center"
    placeholder="Enter RIM #"
  />
</GridCell>
```

#### 4. Textarea Cell
```jsx
<GridCell
  rowIndex={index}
  colIndex={14}
  width={getColumnWidth(14)}
  variant="textarea"
  isFocused={focusedCell.rowIndex === index && focusedCell.colIndex === 14}
  onClick={selectCell}
  onDoubleClick={focusCell}
  onMouseDown={handleCellMouseDown}
  onMouseEnter={handleCellMouseEnter}
  onMouseUp={handleCellMouseUp}
>
  <textarea
    ref={(el) => textInputRefs.current[`${index}-14`] = el}
    value={task.formData?.actionTakenComments || ''}
    onChange={(e) => updateTaskByIndex(index, { actionTakenComments: e.target.value })}
    onMouseDown={(e) => e.preventDefault()}
    onFocus={(e) => {
      if (openDropdown) handleDropdownClose();
      if (focusedCell.rowIndex !== index || focusedCell.colIndex !== 14) {
        e.target.blur();
      }
    }}
    rows={1}
    className="excel-cell-textarea text-center"
    placeholder="Enter comments..."
  />
</GridCell>
```

## 📈 Performance Optimization

### React.memo Configuration

GridCell uses `React.memo` with a custom comparison function:

```javascript
const GridCell = React.memo(({ /* props */ }) => {
  // Component logic
}, (prevProps, nextProps) => {
  // Only re-render if these props change
  return (
    prevProps.rowIndex === nextProps.rowIndex &&
    prevProps.colIndex === nextProps.colIndex &&
    prevProps.width === nextProps.width &&
    prevProps.variant === nextProps.variant &&
    prevProps.isFocused === nextProps.isFocused &&
    prevProps.isActive === nextProps.isActive &&
    prevProps.className === nextProps.className &&
    prevProps.children === nextProps.children &&
    prevProps.resizeHandle === nextProps.resizeHandle
  );
});
```

### Why This Matters

- **Grid with 15 columns x 10 rows = 150 cells**
- Without memo: All 150 cells re-render on any state change
- With memo: Only affected cells re-render (typically 1-5 cells)
- **Performance improvement: ~30x reduction in re-renders**

## 🎨 Styling

### CSS Module Structure

```css
/* Base cell styles */
.gridCell {
  border-right: 1px solid #d1d5db;
  border-bottom: 1px solid #d1d5db;
  padding: 0;
  position: relative;
  vertical-align: top;
}

/* Variant-specific styles */
.dropdown {
  cursor: pointer;
}

.dropdown:hover {
  background-color: #f3f4f6;
}

/* State styles */
.focused {
  box-shadow: inset 0 0 0 2px #3b82f6;
  z-index: 1;
}

.active {
  background-color: #dbeafe !important;
}

/* Resize handle */
.resizeHandle {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  cursor: row-resize;
  opacity: 0;
}

.resizeHandle:hover {
  opacity: 1;
  background-color: #3b82f6;
}
```

## 🔧 Implementation Checklist

### Phase 1: Setup ✅
- [x] Create GridCell component
- [x] Create GridCell.module.css
- [x] Export from components/index.js
- [x] Import in StaffPage.jsx
- [x] Build passes

### Phase 2: Test Single Cell ✅
- [x] Replace Timer cell (col 0) with GridCell
- [x] Verify build passes
- [x] Test in browser

### Phase 3: Replace All Cells
- [ ] Replace Function dropdown (col 1)
- [ ] Replace Report Type dropdown (col 2)
- [ ] Replace Territory dropdown (col 3)
- [ ] Replace Branch dropdown (col 4)
- [ ] Replace Region dropdown (col 5)
- [ ] Replace Status dropdown (col 6)
- [ ] Replace RIM # text input (col 7)
- [ ] Replace Customer Name text input (col 8)
- [ ] Replace Ticket # text input (col 9)
- [ ] Replace Amount text input (col 10)
- [ ] Replace Currency dropdown (col 11)
- [ ] Replace First Time dropdown (col 12)
- [ ] Replace Inbox DateTime input (col 13)
- [ ] Replace Comments textarea (col 14)

### Phase 4: Testing
- [ ] Build passes
- [ ] Single click selects cell
- [ ] Double click enters edit mode
- [ ] Keyboard navigation works
- [ ] Dropdowns open/close correctly
- [ ] Text inputs focus correctly
- [ ] Row resize handles work
- [ ] Active row highlighting works
- [ ] Focus box displays correctly

### Phase 5: Cleanup
- [ ] Remove old cell helper functions if unused
- [ ] Remove getCellClassName if no longer needed
- [ ] Update documentation
- [ ] Commit changes

## 🚀 Future Enhancements

### Potential Features

```jsx
<GridCell
  // Validation
  validation="required"
  isInvalid={true}
  errorMessage="This field is required"
  
  // Context menu
  contextMenu={true}
  onContextMenu={handleContextMenu}
  
  // Tooltip
  tooltip="This field calculates automatically"
  
  // Copy/paste
  onCopy={handleCopy}
  onPaste={handlePaste}
  
  // Custom styling
  cellStyle={{ backgroundColor: '#fff' }}
  contentStyle={{ padding: '0.5rem' }}
/>
```

### Advanced Variants

- `calculated` - Auto-calculated fields
- `lookup` - Relationship lookup fields
- `date` - Date picker cells
- `currency` - Currency input with formatting
- `checkbox` - Boolean checkbox cells

## 📝 Best Practices

### 1. Use Correct Variant
```jsx
// ✅ CORRECT
<GridCell variant="dropdown">
  <SearchableDropdown />
</GridCell>

// ❌ WRONG
<GridCell variant="text">
  <SearchableDropdown />  {/* Mismatch! */}
</GridCell>
```

### 2. Pass Event Handlers Consistently
```jsx
// ✅ CORRECT - All cells use same handlers
onClick={selectCell}
onDoubleClick={focusCell}

// ❌ WRONG - Inconsistent behavior
onClick={(row, col) => console.log('clicked')}
```

### 3. Set isFocused for Visual Feedback
```jsx
// ✅ CORRECT - Shows focus box
isFocused={focusedCell.rowIndex === index && focusedCell.colIndex === colIndex}

// ❌ WRONG - No visual feedback
isFocused={false}
```

### 4. Set isActive for Row Highlighting
```jsx
// ✅ CORRECT - Highlights active row
isActive={isActive}

// ❌ WRONG - No row highlighting
isActive={false}
```

## 🐛 Troubleshooting

### Cell Not Responding to Clicks
- **Check**: `onClick` handler is passed
- **Check**: Event handlers use correct signature `(rowIndex, colIndex)`
- **Check**: `e.stopPropagation()` is handled internally

### Focus Box Not Showing
- **Check**: `isFocused` prop is set correctly
- **Check**: `focusedCell` state is updating
- **Check**: CSS module is imported

### Resize Handle Not Working
- **Check**: `resizeHandle={true}` is set
- **Check**: `onResizeMouseDown` handler is passed
- **Check**: Only last cell in row should have resize handle

### Performance Issues
- **Check**: Event handlers are memoized with `useCallback`
- **Check**: Children prop doesn't change unnecessarily
- **Check**: React.memo comparison function is correct

## 📚 Related Documentation

- `src/components/GridCell/GridCell.jsx` - Component source
- `src/components/GridCell/GridCell.module.css` - Component styles
- `src/pages/StaffPage.jsx` - Usage example
- `docs/reference/FORM-FIELD-STYLING-GUIDE.md` - Field styling patterns
- `docs/reference/REACT-BEST-PRACTICES.mdc` - React patterns

---

**Last Updated:** 2025-10-16  
**Status:** ✅ Phase 1 Complete, Phase 2 Complete, Phase 3 In Progress






