# Config Editor CMS - Learned Patterns

**Purpose:** Document patterns learned while building the Config Editor so they're applied consistently across all tabs.

**Date:** 2025-10-13  
**Status:** Living Document - Update as new patterns emerge

---

## 🎯 Core Lessons Learned

### 1. **Publisher Prefix Pattern**

**✅ DO:**
```jsx
// Show prefix as separate gray badge
<div className="flex items-center gap-1">
  <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
    {config.prefix}
  </span>
  <input
    type="text"
    value={(value || '').replace(new RegExp(`^${config.prefix}`), '')}
    onChange={(e) => {
      const suffix = e.target.value;
      const newValue = `${config.prefix}${suffix}`;
      updateField(path, newValue);
    }}
    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg..."
  />
</div>
```

**❌ DON'T:**
```jsx
// Show full value in input (not editable prefix/suffix split)
<input value={value} onChange={...} />

// Use wrong config property
{config.PREFIX}  // ❌ Wrong - it's lowercase!
{config.prefix}  // ✅ Correct

// Add borders/extra padding to badge
className="... px-3 py-2 rounded-lg border border-gray-300"  // ❌ Looks like input
className="... px-2 py-1 rounded"  // ✅ Looks like badge
```

**Key Points:**
- Use `config.prefix` (lowercase), NOT `config.PREFIX`
- Badge styling: `text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded`
- Gap between badge and input: `gap-1` (tight spacing)
- Strip prefix when displaying: `.replace(new RegExp(`^${config.prefix}`), '')`
- Add prefix when saving: `${config.prefix}${suffix}`

---

### 2. **React Key Prop for Form Remounting**

**✅ DO:**
```jsx
<ConfigForm
  key={selectedTableForFields}  // ← Forces remount on change
  initialData={data}
  ...
>
```

**❌ DON'T:**
```jsx
<ConfigForm
  initialData={data}  // ← Won't update when data changes
  ...
>
```

**Why:** `ConfigForm` uses `useState(initialData)` which only runs once on mount. Changing `initialData` prop doesn't trigger re-initialization. Adding `key` forces React to unmount and remount, loading fresh data.

**When to Use:**
- Dropdown changes that should reload form data
- Switching between different entities/tables
- Any time `initialData` changes but form doesn't update

---

### 3. **2-Dropdown Pattern for Large Lists**

**✅ DO: Use 2 dropdowns for 20+ items**
```
Select Table: [staffEntry ▼]     ← Category/Parent selector
Select Field: [customerName ▼]   ← Item selector
[Edit one item at a time]         ← Focused editing
```

**❌ DON'T: Show all items expanded**
```
[Expand all 31 items with edit forms]  ← Overwhelming, slow
```

**Benefits:**
- Clean, focused UI
- Fast navigation
- No scrolling through 50+ fields
- Field counter: "Editing 1 of 31"

**When to Use:**
- Any config section with 10+ items
- Nested data structures (table → fields)
- Complex objects with many properties

---

### 4. **Config Import Pattern for Full Definitions**

**✅ DO:**
```javascript
// Import raw field definitions (full objects)
import staffEntryFields from '../../configs/schema/fields/staffEntry.js';

const [editedConfig] = useState(() => ({
  fields: {
    staffEntry: staffEntryFields,  // Full field objects
    auditTrail: auditTrailFields,
    staffManagement: staffManagementFields
  }
}));
```

**❌ DON'T:**
```javascript
// Use config.fields (only has logical names as strings)
const [editedConfig] = useState(() => ({
  fields: config.fields  // ❌ Only contains: { customerName: "sk_customername" }
}));
```

**Why:** 
- `config.fields` is processed by `getFieldLogicalNames()` which extracts only the `logicalName` property
- You need the FULL field object: `{ logicalName, displayName, type, required, ... }`
- Always import the raw schema files for editing

---

### 5. **Change Tracking Logic**

**Current Implementation:**
```javascript
const changes = useMemo(() => {
  const changeList = [];
  
  // Deep diff original vs edited
  const findChanges = (original, edited, path, configType) => {
    // Handle primitives
    if (typeof edited !== 'object' || edited === null) {
      if (original !== edited) {
        changeList.push({
          type: 'modify',
          file: getConfigFile(configType),
          section: path,
          before: original,
          after: edited,
          description: `Changed ${path} from "${original}" to "${edited}"`,
          instructions: `In ${getConfigFile(configType)}, change ${path}...`,
          context: `Config type: ${configType}`
        });
      }
      return;
    }
    
    // Handle objects/arrays
    Object.keys(edited).forEach(key => {
      const newPath = path ? `${path}.${key}` : key;
      findChanges(original[key], edited[key], newPath, configType);
    });
    
    // Check for deletions
    Object.keys(original).forEach(key => {
      if (!(key in edited)) {
        changeList.push({ type: 'delete', ... });
      }
    });
  };
  
  // Compare each config section
  Object.keys(editedConfig).forEach(configType => {
    findChanges(originalConfig[configType], editedConfig[configType], '', configType);
  });
  
  return changeList;
}, [originalConfig, editedConfig]);
```

**Key Points:**
- Use `useMemo` to avoid recalculating on every render
- Deep diff compares original vs edited
- Track adds, modifies, deletes
- Build dot-notation paths: `staffEntry.name.logicalName`
- Generate human-readable descriptions AND AI instructions

---

### 6. **File Path Mapping**

**✅ DO:**
```javascript
const getConfigFile = (configType) => {
  const fileMap = {
    tables: 'configs/schema/tables.js',
    fields: 'configs/schema/fields/*.js',      // Use wildcard for multiple files
    choices: 'configs/schema/choiceFieldOptions.js',
    relationships: 'configs/schema/relationships.js',
    branding: 'configs/visual/branding.js',
    features: 'configs/business/features.js'
  };
  return fileMap[configType] || 'configs/index.js';
};
```

**Why:**
- AI needs to know which file to edit
- `fields` has 3 files (staffEntry, auditTrail, staffManagement)
- Use wildcard `*.js` when multiple files exist
- Fallback to `configs/index.js` for unknown types

---

### 7. **Empty State Pattern**

**✅ DO:**
```jsx
{fieldKeys.length === 0 ? (
  <div className="text-center py-12">
    <div className="text-gray-400 mb-4">
      <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor">
        {/* Icon */}
      </svg>
    </div>
    <h3 className="text-lg font-medium text-gray-900 mb-2">No fields defined</h3>
    <p className="text-sm text-gray-500 mb-4">
      This table doesn't have any fields yet. Add your first field to get started.
    </p>
    <button
      type="button"
      onClick={() => setShowAddForm(true)}
      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
    >
      <svg className="w-4 h-4">...</svg>
      Add First Field
    </button>
  </div>
) : (
  // Show data
)}
```

**Key Elements:**
- Large icon (16x16)
- Clear heading
- Helpful description
- Prominent CTA button
- Centered layout with padding

---

### 8. **Add New Item Pattern**

**✅ DO: Inline form (not popup)**
```jsx
{showAddFieldForm ? (
  <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
    <h4 className="text-md font-semibold mb-3">Add New Field</h4>
    <input
      type="text"
      value={newFieldKey}
      onChange={(e) => setNewFieldKey(e.target.value)}
      autoFocus
    />
    <div className="flex gap-2">
      <button onClick={handleAdd}>Add Field</button>
      <button onClick={handleCancel}>Cancel</button>
    </div>
  </div>
) : (
  <button onClick={() => setShowAddFieldForm(true)}>
    + Add New Field
  </button>
)}
```

**❌ DON'T:**
```javascript
const newKey = prompt("Enter field key:");  // ❌ Intrusive, bad UX
```

**Key Points:**
- Use inline form, not browser `prompt()`
- Blue background (`bg-blue-50`) to distinguish from regular content
- `autoFocus` on input
- Add + Cancel buttons
- Clear heading

---

### 9. **Auto-Generation for New Items**

**✅ DO:**
```javascript
const fieldKey = newFieldKey.trim();
const logicalName = `${config.prefix}${fieldKey.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
const displayName = fieldKey.replace(/([A-Z])/g, ' $1').trim();

const newData = {
  ...data,
  [fieldKey]: {
    logicalName: logicalName,        // sk_customername
    displayName: displayName,        // Customer Name
    type: 'text'                     // Default type
  }
};
```

**Conversions:**
- `customerName` → `sk_customername` (camelCase to snake_case with prefix)
- `customerName` → `Customer Name` (camelCase to Title Case)
- Default to `text` type (user can change)

---

### 10. **Conditional Fields Pattern**

**✅ DO:**
```jsx
{fieldDef.type === 'lookup' && (
  <div>
    <label>Relationship Name</label>
    <input
      value={fieldDef.relationshipName || ''}
      onChange={(e) => updateField(`${fieldKey}.relationshipName`, e.target.value)}
    />
  </div>
)}

{fieldDef.type === 'choice' && (
  <div>
    <label>Choice Field Name</label>
    <input
      value={fieldDef.choiceFieldName || ''}
      onChange={(e) => updateField(`${fieldKey}.choiceFieldName`, e.target.value)}
    />
  </div>
)}
```

**Key Points:**
- Show/hide fields based on type
- Each field type has specific properties
- Lookup → needs `relationshipName`
- Choice → needs `choiceFieldName`
- Always provide default empty string: `|| ''`

---

## 📋 Pre-Implementation Checklist

**Before implementing a new config tab, verify:**

- [ ] Does it need publisher prefix badge? (tables, fields)
- [ ] Is there a large list (10+ items)? → Use 2-dropdown pattern
- [ ] Does it need raw imports? (fields, relationships)
- [ ] Add `key` prop for form remounting?
- [ ] Empty state with helpful CTA?
- [ ] Inline "Add New" form (not popup)?
- [ ] Auto-generate values for new items?
- [ ] Conditional fields based on type/category?
- [ ] File path mapping correct?
- [ ] Change tracking working?

---

## 11. **Array Editing Pattern** (New - from Choices Tab)

**✅ DO: Edit arrays of objects inline**
```jsx
{Array.isArray(data) && data.map((item, index) => (
  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
    <div className="flex-1 grid grid-cols-2 gap-3">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Value</label>
        <input
          type="number"
          value={item.value}
          onChange={(e) => {
            const newData = [...data];
            newData[index] = { ...item, value: parseInt(e.target.value) || 0 };
            updateField('', newData);
          }}
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Label</label>
        <input
          type="text"
          value={item.label}
          onChange={(e) => {
            const newData = [...data];
            newData[index] = { ...item, label: e.target.value };
            updateField('', newData);
          }}
        />
      </div>
    </div>
    <button
      onClick={() => {
        const newData = data.filter((_, i) => i !== index);
        updateField('', newData);
      }}
    >
      Remove
    </button>
  </div>
))}
```

**Key Points:**
- Map over array with index
- Use `key={index}` (safe since we're not reordering)
- Grid layout for multiple fields per item
- Immutable updates: `[...data]`, `{ ...item, field: newValue }`
- Filter to remove: `data.filter((_, i) => i !== index)`
- Always update entire array via `updateField('', newData)`

---

## 🔄 Applying to Remaining Tabs

### **Choices Tab**
- **Publisher prefix?** Maybe (if choice field names have prefix)
- **2-dropdown?** Possibly (if many choice fields)
- **Raw imports?** Yes (need full choice objects with values/labels)
- **Special considerations:** Choice values (number + label pairs)

### **Relationships Tab**
- **Publisher prefix?** No (relationship mappings are logical)
- **2-dropdown?** Maybe (if many relationships)
- **Raw imports?** Yes (already imported `relationshipMappings`)
- **Special considerations:** Parent → child field mappings

### **Branding Tab**
- **Publisher prefix?** No (colors, company info)
- **2-dropdown?** No (small list)
- **Raw imports?** No (simple key-value pairs)
- **Special considerations:** Color picker, live preview

### **Features Tab**
- **Publisher prefix?** No (boolean flags)
- **2-dropdown?** No (small list)
- **Raw imports?** No (simple booleans)
- **Special considerations:** Toggle switches, descriptions

---

## 🚀 Next Steps

1. Review Choices tab implementation
2. Apply learned patterns
3. Test thoroughly
4. Update this doc with new patterns
5. Repeat for remaining tabs

---

**Remember:** When in doubt, check Tables or Fields editor for the pattern!

