# GridCell Context Architecture

## 🎯 Purpose

The GridCell context system centralizes all grid-level state and logic, making cells work in harmony without prop drilling. This creates a true Excel-like grid experience where all cells communicate through a shared context.

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────┐
│         GridProvider (Context)          │
│  ┌────────────────────────────────┐    │
│  │  Focus State                    │    │
│  │  Selection State                │    │
│  │  Dropdown State                 │    │
│  │  Edit Mode State                │    │
│  │  Column/Row Sizing              │    │
│  │  Keyboard Navigation            │    │
│  └────────────────────────────────┘    │
└─────────────────────────────────────────┘
              ↓↓↓ provides context to ↓↓↓
┌─────────────────────────────────────────┐
│           <table> Grid                  │
│  ┌──────────────────────────────┐      │
│  │  <GridCell> <GridCell>       │      │
│  │  <GridCell> <GridCell>       │      │
│  │  <GridCell> <GridCell>       │      │
│  └──────────────────────────────┘      │
└─────────────────────────────────────────┘
```

**Key Benefits:**
- ✅ Single source of truth for grid state
- ✅ No prop drilling (cells get state from context)
- ✅ Automatic coordination (only one dropdown open at a time)
- ✅ Performance optimized (only affected cells re-render)
- ✅ Easy to extend (add new features to context)
- ✅ Testable (mock context for unit tests)

---

## 📦 Core Components

### 1. GridProvider (Context Provider)

Wraps your grid table and provides shared state/actions to all child components.

```jsx
<GridProvider
  rows={activeTasks}
  columnConfig={DEFAULT_COLUMN_CONFIG}
  onCellChange={handleCellChange}
  onCellFocus={handleCellFocus}
  defaultFocusedCell={{ rowIndex: 0, colIndex: 0 }}
>
  <table>
    {/* Your grid rows and cells */}
  </table>
</GridProvider>
```

**Props:**
- `rows` - Array of data rows
- `columnConfig` - Column configuration object
- `onCellChange` - Callback when cell data changes
- `onCellFocus` - Callback when cell gains focus
- `defaultFocusedCell` - Initial focused cell

### 2. useGridContext() Hook

Access grid context from any child component.

```jsx
import { useGridContext } from '@/components';

const MyGridComponent = () => {
  const {
    focusedCell,
    selectCell,
    openDropdown,
    handleDropdownOpen,
    navigateDown,
    // ... more actions
  } = useGridContext();

  // Use context state and actions
};
```

### 3. GridCell Component

Grid cell component that automatically integrates with GridContext.

```jsx
<GridCell
  rowIndex={index}
  colIndex={0}
  variant="text"
  isActive={activeTaskId === task.id}
>
  {/* Cell content */}
</GridCell>
```

**Props:**
- `rowIndex` - Row index (required)
- `colIndex` - Column index (required)
- `variant` - Cell type: `'default'`, `'timer'`, `'dropdown'`, `'text'`, `'textarea'`
- `isActive` - Whether this cell's row is active
- `children` - Cell content

**Features:**
- Automatically handles focus from context
- Automatically handles selection state
- Automatically handles click/double-click/keyboard events
- Falls back to standalone mode if used outside GridProvider

---

## 🎛️ State Management

### Focus Management

```jsx
const { 
  focusedCell,           // { rowIndex, colIndex }
  selectCell,            // (rowIndex, colIndex) => void
  isKeyboardNavigating   // boolean
} = useGridContext();

// Select a cell
selectCell(2, 5);

// Check if cell is focused
const isFocused = focusedCell.rowIndex === 2 && focusedCell.colIndex === 5;
```

### Dropdown Management

```jsx
const {
  openDropdown,          // { rowIndex, colIndex } | null
  handleDropdownOpen,    // (rowIndex, colIndex) => void
  handleDropdownClose,   // () => void
  isDropdownOpen         // (rowIndex, colIndex) => boolean
} = useGridContext();

// Open a dropdown (closes any other open dropdown)
handleDropdownOpen(2, 3);

// Check if specific dropdown is open
if (isDropdownOpen(2, 3)) {
  // This dropdown is open
}

// Close all dropdowns
handleDropdownClose();
```

### Edit Mode Management

```jsx
const {
  editingCell,           // { rowIndex, colIndex } | null
  enterEditMode,         // (rowIndex, colIndex) => void
  exitEditMode,          // () => void
  isEditing,             // (rowIndex, colIndex) => boolean
  registerTextInput      // (rowIndex, colIndex, ref) => void
} = useGridContext();

// Enter edit mode for a cell
enterEditMode(2, 8);

// Register a text input for programmatic focus
const inputRef = useRef();
useEffect(() => {
  registerTextInput(rowIndex, colIndex, inputRef.current);
}, []);

// Exit edit mode
exitEditMode();
```

### Selection Management (Range Selection)

```jsx
const {
  selectionStart,        // { rowIndex, colIndex } | null
  selectionEnd,          // { rowIndex, colIndex } | null
  isSelecting,           // boolean
  startSelection,        // (rowIndex, colIndex) => void
  updateSelection,       // (rowIndex, colIndex) => void
  endSelection,          // () => void
  clearSelection,        // () => void
  isCellSelected         // (rowIndex, colIndex) => boolean
} = useGridContext();

// Start selection on mouse down
startSelection(2, 3);

// Update selection on mouse move
updateSelection(5, 7);

// End selection on mouse up
endSelection();

// Check if cell is in selection
if (isCellSelected(4, 5)) {
  // Cell is selected
}
```

### Column/Row Sizing

```jsx
const {
  containerWidth,        // number (px)
  columnRatios,          // { [colIndex]: ratio }
  getColumnWidth,        // (colIndex) => string (CSS calc)
  setColumnRatio,        // (colIndex, newRatio) => void
  rowHeights,            // { [rowIndex]: height }
  getRowHeight,          // (rowIndex) => number
  setRowHeight,          // (rowIndex, newHeight) => void
  resetColumnRatios      // () => void
} = useGridContext();

// Get column width
const width = getColumnWidth(3); // "calc(8% - 1px)"

// Resize a column
setColumnRatio(3, 12); // New ratio: 12%

// Reset all columns to default
resetColumnRatios();
```

### Keyboard Navigation

```jsx
const {
  navigateUp,            // () => boolean
  navigateDown,          // () => boolean
  navigateLeft,          // () => boolean
  navigateRight,         // () => boolean
  navigateToCell         // (rowIndex, colIndex) => boolean
} = useGridContext();

// Navigate with arrow keys
const handleKeyDown = (e) => {
  switch (e.key) {
    case 'ArrowUp':
      e.preventDefault();
      navigateUp();
      break;
    case 'ArrowDown':
      e.preventDefault();
      navigateDown();
      break;
    case 'ArrowLeft':
      e.preventDefault();
      navigateLeft();
      break;
    case 'ArrowRight':
      e.preventDefault();
      navigateRight();
      break;
  }
};

// Navigate to specific cell
navigateToCell(5, 3);
```

---

## 🔄 Migration Guide

### Before (Prop Drilling):

```jsx
const StaffPage = () => {
  const [focusedCell, setFocusedCell] = useState({ rowIndex: 0, colIndex: 0 });
  const [openDropdown, setOpenDropdown] = useState(null);
  // ... 20 more state variables

  return (
    <table>
      {activeTasks.map((task, index) => (
        <tr key={task.id}>
          <td
            onClick={() => setFocusedCell({ rowIndex: index, colIndex: 0 })}
            onDoubleClick={() => handleEdit(index, 0)}
            // ... 10 more event handlers
          >
            <SearchableDropdown
              isOpen={openDropdown?.rowIndex === index && openDropdown?.colIndex === 0}
              onOpen={() => setOpenDropdown({ rowIndex: index, colIndex: 0 })}
              onClose={() => setOpenDropdown(null)}
              // ... 10 more props
            />
          </td>
        </tr>
      ))}
    </table>
  );
};
```

### After (Context):

```jsx
const StaffPage = () => {
  const [activeTasks, setActiveTasks] = useState([]);

  return (
    <GridProvider
      rows={activeTasks}
      columnConfig={DEFAULT_COLUMN_CONFIG}
    >
      <table>
        {activeTasks.map((task, index) => (
          <tr key={task.id}>
            <GridCell
              rowIndex={index}
              colIndex={0}
              variant="dropdown"
            >
              <SearchableDropdown
                // No state props needed - uses context internally
                options={functionOptions}
                value={task.function}
              />
            </GridCell>
          </tr>
        ))}
      </table>
    </GridProvider>
  );
};
```

**Benefits of Migration:**
- 🎯 80% less prop drilling
- 🚀 Easier to add new cells/features
- 🐛 Fewer bugs (single source of truth)
- 📖 More readable code
- ⚡ Better performance (context subscribers)

---

## 🎨 Styling

GridCell uses CSS modules with variant-specific styles:

```css
/* GridCell.module.css */

.gridCell {
  border-right: 1px solid var(--color-gray-300);
  border-bottom: 1px solid var(--color-gray-300);
  padding: 0;
  position: relative;
}

.focused {
  box-shadow: inset 0 0 0 2px var(--color-blue-500);
  z-index: 1;
}

.selected {
  background-color: var(--color-blue-100);
}

.active {
  background-color: var(--color-blue-50);
}

.dropdown:hover {
  background-color: var(--color-gray-100);
  cursor: pointer;
}
```

**CSS Classes Applied:**
- `.gridCell` - Always applied
- `.variant` - Based on `variant` prop (`timer`, `dropdown`, `text`, `textarea`)
- `.focused` - When cell is keyboard focused
- `.selected` - When cell is in range selection
- `.active` - When cell's row is active

---

## 🔍 Advanced Usage

### Custom Cell Component with Context

```jsx
import { useGridContext } from '@/components';

const CustomDropdownCell = ({ rowIndex, colIndex, options, value }) => {
  const {
    isDropdownOpen,
    handleDropdownOpen,
    handleDropdownClose,
    selectCell
  } = useGridContext();

  const isOpen = isDropdownOpen(rowIndex, colIndex);

  return (
    <SearchableDropdown
      isOpen={isOpen}
      onOpen={() => {
        selectCell(rowIndex, colIndex);
        handleDropdownOpen(rowIndex, colIndex);
      }}
      onClose={handleDropdownClose}
      options={options}
      value={value}
    />
  );
};

// Usage
<GridCell rowIndex={0} colIndex={1} variant="dropdown">
  <CustomDropdownCell
    rowIndex={0}
    colIndex={1}
    options={functionOptions}
    value={task.function}
  />
</GridCell>
```

### Keyboard Navigation Handler

```jsx
const GridKeyboardHandler = () => {
  const {
    navigateUp,
    navigateDown,
    navigateLeft,
    navigateRight,
    enterEditMode,
    focusedCell
  } = useGridContext();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return; // Don't intercept when typing
      }

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          navigateUp();
          break;
        case 'ArrowDown':
          e.preventDefault();
          navigateDown();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          navigateLeft();
          break;
        case 'ArrowRight':
          e.preventDefault();
          navigateRight();
          break;
        case 'F2':
          e.preventDefault();
          enterEditMode(focusedCell.rowIndex, focusedCell.colIndex);
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [focusedCell, navigateUp, navigateDown, navigateLeft, navigateRight, enterEditMode]);

  return null;
};

// Usage
<GridProvider>
  <GridKeyboardHandler />
  <table>...</table>
</GridProvider>
```

---

## 📊 Performance Considerations

### Context Re-renders

**Problem:** Context updates cause all consumers to re-render.

**Solution:** GridContext uses multiple state slices and memoized selectors:

```jsx
// ✅ GOOD - Only cells affected by openDropdown re-render
const isOpen = useGridContext().isDropdownOpen(rowIndex, colIndex);

// ❌ BAD - All cells re-render when any state changes
const { focusedCell, openDropdown, editingCell } = useGridContext();
```

### Memoization

GridCell is memoized with `React.memo()` to prevent unnecessary re-renders:

```jsx
const GridCell = React.memo(({ rowIndex, colIndex, children }) => {
  // Only re-renders when props change or context slice changes
});
```

### Ref Usage

Text inputs use refs for programmatic focus instead of state:

```jsx
// ✅ GOOD - No re-render on focus
const inputRef = useRef();
useEffect(() => {
  registerTextInput(rowIndex, colIndex, inputRef.current);
}, []);

// ❌ BAD - Re-renders entire component
const [isFocused, setIsFocused] = useState(false);
```

---

## 🧪 Testing

### Mock Context for Unit Tests

```jsx
import { GridProvider } from '@/components';

const mockGridContext = {
  focusedCell: { rowIndex: 0, colIndex: 0 },
  selectCell: jest.fn(),
  openDropdown: null,
  handleDropdownOpen: jest.fn(),
  // ... other mocked values
};

test('GridCell focuses on click', () => {
  render(
    <GridProvider value={mockGridContext}>
      <GridCell rowIndex={0} colIndex={0}>Test</GridCell>
    </GridProvider>
  );

  const cell = screen.getByText('Test');
  fireEvent.click(cell);

  expect(mockGridContext.selectCell).toHaveBeenCalledWith(0, 0);
});
```

---

## 🚀 Future Enhancements

### Planned Features

1. **Copy/Paste**
   - Copy selected range to clipboard
   - Paste into grid from clipboard
   - Excel-style paste behavior

2. **Undo/Redo**
   - Track action history in context
   - Undo/redo with Ctrl+Z / Ctrl+Y
   - Batch actions for performance

3. **Cell Validation**
   - Validate cell data on change
   - Show error states in context
   - Prevent invalid data submission

4. **Multi-Selection**
   - Hold Ctrl/Cmd to select multiple ranges
   - Aggregate operations on selection
   - Copy/paste multiple ranges

5. **Virtual Scrolling**
   - Only render visible cells
   - Smooth scrolling for large datasets
   - Maintain focus/selection state

---

## 📚 Related Documentation

- `src/components/GridCell/GridContext.jsx` - Context implementation
- `src/components/GridCell/GridCell.jsx` - Cell component
- `src/components/GridCell/GridCell.module.css` - Cell styles
- `docs/reference/GRIDCELL-IMPLEMENTATION-GUIDE.md` - Implementation guide
- `src/pages/StaffPage.jsx` - Usage example

---

## 🎯 Summary

The GridCell context architecture provides:

✅ **Centralized State** - Single source of truth for grid behavior  
✅ **No Prop Drilling** - Context provides state to all cells  
✅ **Automatic Coordination** - Only one dropdown open, cells work together  
✅ **Performance** - Optimized re-renders, memoization, refs  
✅ **Extensibility** - Easy to add new features  
✅ **Testability** - Mock context for unit tests  
✅ **Developer Experience** - Clean, readable code  

**Result:** Excel-like grid experience with minimal boilerplate! 🎉




